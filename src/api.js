const apiUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

// The backend also sets an httpOnly cookie, but browsers often block that
// cookie when the frontend and backend live on different domains (as on
// Render), so the token is kept here and sent as a Bearer header.
const TOKEN_KEY = "alignToken";

function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage unavailable; fall back to the session cookie.
  }
}

async function parseResponse(response) {
  const body = await response.text();
  if (!body) return null;

  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && data.message
        ? data.message
        : typeof data === "object" && data !== null && data.error
        ? data.error
        : "";

    throw new Error(message || "Something went wrong. Please try again.");
  }

  return data;
}
export async function getServerStatus() {
  try {
    return await apiRequest("/health");
  } catch {
    return apiRequest("/");
  }
}

export function getUser() {
  return apiRequest("/auth/me");
}

export async function login(email, password) {
  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data?.token);
  return data;
}

export async function register(account) {
  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(account),
  });
  setToken(data?.token);
  return data;
}

export async function logout() {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } finally {
    setToken(null);
  }
}

export function getDashboard() {
  return apiRequest("/dashboard");
}

export function getQuestions() {
  return apiRequest("/check-ins/questions");
}

export function getResponses() {
  return apiRequest("/check-ins/responses");
}

export function saveResponse(response) {
  return apiRequest("/check-ins/response", {
    method: "POST",
    body: JSON.stringify(response),
  });
}

export function updateResponse(responseId, response) {
  const path = responseId
    ? `/check-ins/response/${encodeURIComponent(responseId)}`
    : "/check-ins/response";

  return apiRequest(path, {
    method: "PUT",
    body: JSON.stringify(response),
  });
}

export function deleteResponse(responseId, response = {}) {
  const path = responseId
    ? `/check-ins/response/${encodeURIComponent(responseId)}`
    : "/check-ins/response";

  return apiRequest(path, {
    method: "DELETE",
    body: JSON.stringify(response),
  });
}

export function getSummary(weekIdentifier) {
  return apiRequest(`/check-ins/summary/${encodeURIComponent(weekIdentifier)}`);
}
