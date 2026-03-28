function buildQuery(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
}

export async function apiRequest(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export function createOrder(baseUrl, payload) {
  return apiRequest(baseUrl, "/order", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function fetchOrders(baseUrl, params = {}) {
  return apiRequest(baseUrl, `/orders${buildQuery(params)}`);
}

export function updateOrder(baseUrl, orderId, payload) {
  return apiRequest(baseUrl, `/order/${orderId}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}
