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
