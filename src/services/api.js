const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

// Get authentication headers for protected API requests
export function getAuthHeaders() {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("You must log in to perform this action.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function getProducts() {
  const response = await fetch(`${API_BASE_URL}/api/products`);

  if (!response.ok) {
    throw new Error(`Could not load products (HTTP ${response.status})`);
  }

  const data = await response.json();
  return data.products;
}

// ADMIN: Get all products, including archived products
export async function getAdminProducts() {
  const response = await fetch(
    `${API_BASE_URL}/api/products/admin`,
    {
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to load admin products.");
  }

  return data.products;
}

export async function registerUser({ firstName, lastName, email, password }) {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ firstName, lastName, email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Registration failed");
  }

return {
  id: data.user.id,
  firstName: data.user.first_name,
  lastName: data.user.last_name,
  email: data.user.email,
};
}


export async function loginUser({ email, password }) {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Login failed");
  }

  return {
    id: data.user.id,
    firstName: data.user.first_name,
    lastName: data.user.last_name,
    email: data.user.email,
    role: data.user.role,
    token: data.token,
  };
}


// ADMIN: Retrieve all customer orders
export async function getAdminOrders() {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to retrieve orders.");
  }

  return data.orders;
}


// ADMIN: Retrieve one order
export async function getAdminOrder(orderId) {
  const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
    headers: getAuthHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to retrieve order.");
  }

  return data.order;
}


// ADMIN: Update order status
export async function updateOrderStatus(orderId, status) {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/${orderId}/status`,
    {
      method: "PATCH",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to update order status.");
  }

  return data.order;
}


// ADMIN: Update payment status
export async function updatePaymentStatus(orderId, payment_status) {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/${orderId}/payment-status`,
    {
      method: "PATCH",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ payment_status }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to update payment status.");
  }

  return data.order;
}



// ADMIN: Create a new product
export async function createProduct(productDetails) {
  const formData = new FormData();

  formData.append("name", productDetails.name);
  formData.append("description", productDetails.description);
  formData.append("price", productDetails.price);
  formData.append("currency", productDetails.currency);
  formData.append("stock_quantity", productDetails.stock_quantity);
  formData.append("image", productDetails.image);

  const response = await fetch(`${API_BASE_URL}/api/products`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to create product.");
  }

  return data.product;
}


// ADMIN: Update an existing product
export async function updateProduct(productId, productDetails) {
  const formData = new FormData();

  formData.append("name", productDetails.name);
  formData.append("description", productDetails.description);
  formData.append("price", productDetails.price);
  formData.append("currency", productDetails.currency);
  formData.append("stock_quantity", productDetails.stock_quantity);

  // Only attach an image if the administrator selected a new one
  if (productDetails.image) {
    formData.append("image", productDetails.image);
  }

  const response = await fetch(
    `${API_BASE_URL}/api/products/${productId}`,
    {
      method: "PUT",
      headers: getAuthHeaders(),
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to update product.");
  }

  return data.product;
}


// ADMIN: Delete an existing product
export async function deleteProduct(productId) {
  const response = await fetch(
    `${API_BASE_URL}/api/products/${productId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to delete product.");
  }

  return data;
}


// ADMIN: Archive an existing product
export async function archiveProduct(productId) {
  const response = await fetch(
    `${API_BASE_URL}/api/products/${productId}/archive`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to archive product.");
  }

  return data.product;
}

// ADMIN: Restore an archived product
export async function restoreProduct(productId) {
  const response = await fetch(
    `${API_BASE_URL}/api/products/${productId}/restore`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Unable to restore product.");
  }

  return data.product;
}