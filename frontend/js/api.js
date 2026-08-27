// Change this if your backend runs on a different URL/port
const API_BASE = "https://backend-5mg7.vercel.app/api";

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

function logout() {
  clearSession();
  window.location.href = "index.html";
}

// Wrapper around fetch() that attaches the JWT token automatically
async function apiRequest(path, method = "GET", body = null) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong.");
  }
  return data;
}

// Redirect helpers used at the top of dashboard/admin pages
function requireLogin() {
  if (!getToken()) window.location.href = "index.html";
}

function requireAdmin() {
  const user = getUser();
  if (!getToken() || !user || user.role !== "admin") {
    window.location.href = "index.html";
  }
}
