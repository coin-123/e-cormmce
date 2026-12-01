
const express = require("express");
const multer = require("multer");
const { Readable } = require("stream");

const cloudinary = require("./cloudinary.cjs");
const pool = require("./db.cjs");
const { authenticateToken, requireAdmin } = require("./auth.cjs");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

router.post(
  "/",
  authenticateToken,
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    let uploadedImage;

    try {
      const {
        name,
        description = "",
        price,
        currency = "NGN",
        stock_quantity = "0",
      } = req.body;

      const productPrice = Number(price);
      const stock = Number(stock_quantity);

      if (
        !name?.trim() ||
        price === undefined ||
        !Number.isFinite(productPrice) ||
        productPrice < 0 ||
        !Number.isInteger(stock) ||
        stock < 0 ||
        !/^[A-Za-z]{3}$/.test(currency)
      ) {
        return res.status(400).json({
          error: "Please provide valid product details.",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          error: "Please select a product image.",
        });
      }

      uploadedImage = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "ecommerce-products" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        Readable.from(req.file.buffer).pipe(stream);
      });

      const result = await pool.query(
        `INSERT INTO products
          (name, description, price_cents, currency, image_url,
           cloudinary_public_id, stock_quantity)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, name, description, price_cents, currency,
                   image_url, cloudinary_public_id, stock_quantity`,
        [
          name.trim(),
          description.trim(),
          Math.round(productPrice * 100),
          currency.toUpperCase(),
          uploadedImage.secure_url,
          uploadedImage.public_id,
          stock,
        ]
      );

      return res.status(201).json({
        message: "Product created successfully.",
        product: result.rows[0],
      });
    } catch (error) {
      if (uploadedImage?.public_id) {
        try {
          await cloudinary.uploader.destroy(uploadedImage.public_id);
        } catch (cleanupError) {
          console.error("Cloudinary cleanup failed:", cleanupError.message);
        }
      }

      console.error("Product creation failed:", error.message);

      return res.status(500).json({
        error: "Unable to create product.",
      });
    }
  }
);


router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    let uploadedImage;

    try {
      const { id } = req.params;

      if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
          error: "Invalid product ID.",
        });
      }

      const {
        name,
        description = "",
        price,
        currency = "NGN",
        stock_quantity,
      } = req.body;

      const productPrice = Number(price);
      const stock = Number(stock_quantity);

      if (
        typeof name !== "string" ||
        !name.trim() ||
        price === undefined ||
        !Number.isFinite(productPrice) ||
        productPrice < 0 ||
        !Number.isInteger(stock) ||
        stock < 0 ||
        typeof currency !== "string" ||
        !/^[A-Za-z]{3}$/.test(currency)
      ) {
        return res.status(400).json({
          error: "Please provide valid product details.",
        });
      }

      const existing = await pool.query(
        "SELECT id, cloudinary_public_id FROM products WHERE id = $1",
        [id]
      );

      if (existing.rows.length === 0) {
        return res.status(404).json({
          error: "Product not found.",
        });
      }

      const oldPublicId = existing.rows[0].cloudinary_public_id;

      if (req.file) {
        uploadedImage = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "ecommerce-products" },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );

          Readable.from(req.file.buffer).pipe(stream);
        });
      }

      const result = await pool.query(
        `UPDATE products
         SET name = $1,
             description = $2,
             price_cents = $3,
             currency = $4,
             stock_quantity = $5,
             image_url = COALESCE($6, image_url),
             cloudinary_public_id = COALESCE($7, cloudinary_public_id),
             updated_at = NOW()
         WHERE id = $8
         RETURNING id, name, description, price_cents, currency,
                   image_url, cloudinary_public_id, stock_quantity`,
        [
          name.trim(),
          description.trim(),
          Math.round(productPrice * 100),
          currency.toUpperCase(),
          stock,
          uploadedImage?.secure_url || null,
          uploadedImage?.public_id || null,
          id,
        ]
      );

      if (uploadedImage && oldPublicId) {
        try {
          await cloudinary.uploader.destroy(oldPublicId);
        } catch (cleanupError) {
          console.error("Old image cleanup failed:", cleanupError.message);
        }
      }

      return res.status(200).json({
        message: "Product updated successfully.",
        product: result.rows[0],
      });
    } catch (error) {
      if (uploadedImage?.public_id) {
        try {
          await cloudinary.uploader.destroy(uploadedImage.public_id);
        } catch (cleanupError) {
          console.error("New image cleanup failed:", cleanupError.message);
        }
      }

      console.error("Product update failed:", error.message);

      return res.status(500).json({
        error: "Unable to update product.",
      });
    }
  }
);


// DELETE: Remove a product
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate product ID
    if (!/^\d+$/.test(id) || Number(id) <= 0) {
      return res.status(400).json({
        error: "Invalid product ID.",
      });
    }

    // Check whether the product exists
    const existing = await pool.query(
      "SELECT id, cloudinary_public_id FROM products WHERE id = $1",
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        error: "Product not found.",
      });
    }

    const publicId = existing.rows[0].cloudinary_public_id;

    // Delete the product from PostgreSQL
    await pool.query(
      "DELETE FROM products WHERE id = $1",
      [id]
    );

    // Delete its image from Cloudinary
    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (imageError) {
        console.error("Cloudinary image deletion failed:", imageError.message);
      }
    }

    return res.status(200).json({
      message: "Product deleted successfully.",
    });
  } catch (error) {
    // A product may be referenced by an existing order.
    if (error.code === "23503") {
      return res.status(409).json({
        error: "This product is linked to existing records and cannot be deleted.",
      });
    }

    console.error("Product deletion failed:", error.message);

    return res.status(500).json({
      error: "Unable to delete product.",
    });
  }
});


// ARCHIVE: Hide a product without deleting its order history
router.patch(
  "/:id/archive",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
          error: "Invalid product ID.",
        });
      }

      const result = await pool.query(
        `UPDATE products
         SET is_active = FALSE,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, name, is_active`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: "Product not found.",
        });
      }

      return res.status(200).json({
        message: "Product archived successfully.",
        product: result.rows[0],
      });
    } catch (error) {
      console.error("Product archive failed:", error.message);

      return res.status(500).json({
        error: "Unable to archive product.",
      });
    }
  }
);

// RESTORE: Make an archived product available again
router.patch(
  "/:id/restore",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!/^\d+$/.test(id) || Number(id) <= 0) {
        return res.status(400).json({
          error: "Invalid product ID.",
        });
      }

      const result = await pool.query(
        `UPDATE products
         SET is_active = TRUE,
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, name, is_active`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          error: "Product not found.",
        });
      }

      return res.status(200).json({
        message: "Product restored successfully.",
        product: result.rows[0],
      });
    } catch (error) {
      console.error("Product restore failed:", error.message);

      return res.status(500).json({
        error: "Unable to restore product.",
      });
    }
  }
);

// ADMIN: Get all products, including archived products
router.get("/admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        description,
        price_cents,
        currency,
        image_url,
        stock_quantity,
        is_active,
        created_at,
        updated_at
      FROM products
      ORDER BY id DESC
    `);

    return res.status(200).json({
      products: result.rows,
    });
  } catch (error) {
    console.error("Admin products fetch failed:", error.message);

    return res.status(500).json({
      error: "Unable to fetch products.",
    });
  }
});

module.exports = router;
