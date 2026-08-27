function switchTab(tab) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");

  if (tab === "login") {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
  } else {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    tabLogin.classList.remove("active");
    tabRegister.classList.add("active");
  }
}

// If already logged in, skip straight to the right dashboard
window.addEventListener("DOMContentLoaded", () => {
  const user = getUser();
  if (user && getToken()) {
    window.location.href = user.role === "admin" ? "admin.html" : "dashboard.html";
  }
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("loginMsg");
  msg.className = "msg";

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const data = await apiRequest("/auth/login", "POST", { email, password });
    saveSession(data.token, data.user);
    msg.className = "msg success";
    msg.textContent = "Login successful! Redirecting...";
    setTimeout(() => {
      window.location.href = data.user.role === "admin" ? "admin.html" : "dashboard.html";
    }, 600);
  } catch (err) {
    msg.className = "msg error";
    msg.textContent = err.message;
  }
});

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("registerMsg");
  msg.className = "msg";

  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const department = document.getElementById("regDept").value.trim();
  const password = document.getElementById("regPassword").value;
  const role = document.getElementById("regRole").value;

  try {
    await apiRequest("/auth/register", "POST", { name, email, password, role, department });
    msg.className = "msg success";
    msg.textContent = "Account created! Please log in.";
    document.getElementById("registerForm").reset();
    setTimeout(() => switchTab("login"), 900);
  } catch (err) {
    msg.className = "msg error";
    msg.textContent = err.message;
  }
});
