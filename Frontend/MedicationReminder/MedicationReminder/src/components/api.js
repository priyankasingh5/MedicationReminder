// src/api.js
const API_BASE = "http://localhost:8085";

async function api(path, options = {}) {
  const {
    method = "GET",
    headers = {},
    body,
  } = options;

  const res = await fetch(API_BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }

  // 204 No Content case
  if (res.status === 204) return null;

  return res.json();
}

export { api, API_BASE };
