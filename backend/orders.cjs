
const express = require("express");
const pool = require("./db.cjs");
const { authenticateToken, requireAdmin } = require("./auth.cjs");

const router = express.Router();

router.post("/", authenticateToken, async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    const {
      items,
      customer_name,
      phone,
      delivery_address,
      city,
      state,
      country,
    } = req.body;

    // Validate customer delivery details
    const deliveryFields = [
      customer_name,
      phone,
      delivery_address,
      city,
      state,
      country,
    ];

    if (
      !deliveryFields.every(
        (field) => typeof field === "string" && field.trim()
      )
    ) {
      return res.status(400).json({
        error: "Please provide all delivery details.",
      });
    }

    // Validate order items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: "Your order must contain at least one product.",
      });
    }

    // Start database transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // Prepare order items
    const orderItems = [];
    let subtotalCents = 0;
    let orderCurrency = null;

    // Check every product
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        const error = new Error("Invalid product ID or quantity.");
        error.statusCode = 400;
        throw error;
      }

      // Retrieve product from database
      const productResult = await client.query(
        `SELECT id, name, image_url, price_cents,
                currency, stock_quantity
         FROM products
         WHERE id = $1 AND is_active = TRUE
         FOR UPDATE`,
        [productId]
      );

      if (productResult.rows.length === 0) {
        const error = new Error(`Product ${productId} was not found.`);
        error.statusCode = 404;
        throw error;
      }

      const product = productResult.rows[0];

      // Ensure all products use the same currency
      if (orderCurrency === null) {
        orderCurrency = product.currency;
      } else if (orderCurrency !== product.currency) {
        const error = new Error(
          "All products in an order must use the same currency."
        );
        error.statusCode = 400;
        throw error;
      }

      // Check available stock
      if (product.stock_quantity < quantity) {
        const error = new Error(
          `Not enough stock for ${product.name}.`
        );
        error.statusCode = 409;
        throw error;
      }

      // Calculate product total using database price
      const lineTotal = product.price_cents * quantity;

      if (
        !Number.isSafeInteger(lineTotal) ||
        !Number.isSafeInteger(subtotalCents + lineTotal) ||
        subtotalCents + lineTotal > 2147483647
      ) {
        const error = new Error("Order total is too large.");
        error.statusCode = 400;
        throw error;
      }

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        product_image_url: product.image_url,
        quantity,
        unit_price_cents: product.price_cents,
        line_total_cents: lineTotal,
      });

      subtotalCents += lineTotal;
    }

    // Save the main order information
    const orderResult = await client.query(
      `INSERT INTO orders (
        user_id,
        customer_name,
        phone,
        delivery_address,
        city,
        state,
        country,
        currency,
        subtotal_cents,
        shipping_fee_cents,
        total_cents
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id, user_id, status, payment_status,
                currency, subtotal_cents, shipping_fee_cents,
                total_cents, created_at`,
      [
        req.user.id,
        customer_name.trim(),
        phone.trim(),
        delivery_address.trim(),
        city.trim(),
        state.trim(),
        country.trim(),
        orderCurrency,
        subtotalCents,
        0,
        subtotalCents,
      ]
    );

    // Save products and reduce their stock
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          product_image_url,
          quantity,
          unit_price_cents,
          line_total_cents
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          orderResult.rows[0].id,
          item.product_id,
          item.product_name,
          item.product_image_url,
          item.quantity,
          item.unit_price_cents,
          item.line_total_cents,
        ]
      );

      const stockResult = await client.query(
        `UPDATE products
         SET stock_quantity = stock_quantity - $1,
             updated_at = NOW()
         WHERE id = $2 AND stock_quantity >= $1
         RETURNING id`,
        [item.quantity, item.product_id]
      );

      if (stockResult.rows.length === 0) {
        const error = new Error(
          `Not enough stock for ${item.product_name}.`
        );
        error.statusCode = 409;
        throw error;
      }
    }

    // Confirm and save the entire order
    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      message: "Order placed successfully.",
      order: orderResult.rows[0],
      items: orderItems,
    });

  } catch (error) {
    console.error("Order creation failed:", error.message);

    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Order rollback failed:", rollbackError.message);
      }
    }

    return res.status(error.statusCode || 500).json({
      error: error.statusCode
        ? error.message
        : "Unable to create order.",
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

router.get("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        o.id,
        o.user_id,
        u.first_name,
        u.last_name,
        u.email,
        o.customer_name,
        o.phone,
        o.delivery_address,
        o.city,
        o.state,
        o.country,
        o.status,
        o.payment_status,
        o.currency,
        o.subtotal_cents,
        o.shipping_fee_cents,
        o.total_cents,
        o.created_at,
        o.updated_at,

        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', oi.id,
                'product_id', oi.product_id,
                'product_name', oi.product_name,
                'product_image_url', oi.product_image_url,
                'quantity', oi.quantity,
                'unit_price_cents', oi.unit_price_cents,
                'line_total_cents', oi.line_total_cents
              )
            )
            FROM order_items oi
            WHERE oi.order_id = o.id
          ),
          '[]'::json
        ) AS items

      FROM orders o
      JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
    `);

    return res.status(200).json({
      count: result.rows.length,
      orders: result.rows,
    });

  } catch (error) {
    console.error("Failed to fetch orders:", error.message);

    return res.status(500).json({
      error: "Unable to fetch orders.",
    });
  }
});


// ADMIN: Get a single order by ID
router.get("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    // Validate order ID
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        error: "Invalid order ID.",
      });
    }

    // Retrieve order and customer details
    const result = await pool.query(
      `SELECT
        o.id,
        o.user_id,
        u.first_name,
        u.last_name,
        u.email,
        o.customer_name,
        o.phone,
        o.delivery_address,
        o.city,
        o.state,
        o.country,
        o.status,
        o.payment_status,
        o.currency,
        o.subtotal_cents,
        o.shipping_fee_cents,
        o.total_cents,
        o.created_at,
        o.updated_at,

        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', oi.id,
                'product_id', oi.product_id,
                'product_name', oi.product_name,
                'product_image_url', oi.product_image_url,
                'quantity', oi.quantity,
                'unit_price_cents', oi.unit_price_cents,
                'line_total_cents', oi.line_total_cents
              )
            )
            FROM order_items oi
            WHERE oi.order_id = o.id
          ),
          '[]'::json
        ) AS items

      FROM orders o
      JOIN users u ON u.id = o.user_id
      WHERE o.id = $1`,
      [orderId]
    );

    // Check whether order exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found.",
      });
    }

    return res.status(200).json({
      order: result.rows[0],
    });

  } catch (error) {
    console.error("Failed to fetch order:", error.message);

    return res.status(500).json({
      error: "Unable to fetch order.",
    });
  }
});


// ADMIN: Update order status
router.patch("/:id/status", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    // Validate order ID
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        error: "Invalid order ID.",
      });
    }

    // Allowed order statuses
    const allowedStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    // Validate status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid order status.",
        allowedStatuses,
      });
    }

    // Update order in database
    const result = await pool.query(
      `UPDATE orders
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING id, status, updated_at`,
      [status, orderId]
    );

    // Check whether order exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found.",
      });
    }

    return res.status(200).json({
      message: "Order status updated successfully.",
      order: result.rows[0],
    });

  } catch (error) {
    console.error("Failed to update order status:", error.message);

    return res.status(500).json({
      error: "Unable to update order status.",
    });
  }
});


// ADMIN: Update payment status
router.patch("/:id/payment-status", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { payment_status } = req.body;

    // Validate order ID
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        error: "Invalid order ID.",
      });
    }

    // Allowed payment statuses
    const allowedPaymentStatuses = [
      "unpaid",
      "pending",
      "paid",
      "failed",
      "refunded",
    ];

    // Validate payment status
    if (!allowedPaymentStatuses.includes(payment_status)) {
      return res.status(400).json({
        error: "Invalid payment status.",
        allowedPaymentStatuses,
      });
    }

    // Update payment status in database
    const result = await pool.query(
      `UPDATE orders
       SET payment_status = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING id, payment_status, updated_at`,
      [payment_status, orderId]
    );

    // Check whether order exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found.",
      });
    }

    return res.status(200).json({
      message: "Payment status updated successfully.",
      order: result.rows[0],
    });

  } catch (error) {
    console.error("Failed to update payment status:", error.message);

    return res.status(500).json({
      error: "Unable to update payment status.",
    });
  }
});


module.exports = router;
