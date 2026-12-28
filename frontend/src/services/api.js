const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}/api${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Something went wrong while contacting SHNOOR API.");
  }

  return payload;
}

export function checkApiHealth() {
  return apiRequest("/health");
}
