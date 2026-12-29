// ==========================================================================
// Login Page Logic
// ==========================================================================

import {
  onAuthStateChanged,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth, isFirebaseConfigured } from "./firebase-config.js";
import { getAuthErrorMessage } from "./auth.js";
import {
  clearAlert,
  clearFormErrors,
  initPasswordToggles,
  renderConfigBanner,
  setFieldError,
  showAlert
} from "./ui.js";

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const alertBox = document.getElementById("login-alert");
const submitBtn = document.getElementById("login-btn");

renderConfigBanner(isFirebaseConfigured);
initPasswordToggles();

// Show contextual notice when redirected from a protected page.
const params = new URLSearchParams(window.location.search);
if (params.get("auth") === "required") {
  showAlert(alertBox, "Please log in to access your dashboard or add books.", "info");
} else if (params.get("setup") === "required" || !isFirebaseConfigured) {
  showAlert(
    alertBox,
    "Firebase is not configured yet. Update js/firebase-config.js with your project keys to enable login.",
    "warning"
  );
}

// Redirect already signed-in students directly to their dashboard.
if (isFirebaseConfigured && auth) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      window.location.replace("dashboard.html");
    }
  });
}

function validateForm() {
  clearFormErrors(form);
  let valid = true;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email) {
    setFieldError(emailInput, "Please enter your email address.");
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(emailInput, "Please enter a valid email address.");
    valid = false;
  }

  if (!password) {
    setFieldError(passwordInput, "Please enter your password.");
    valid = false;
  } else if (password.length < 6) {
    setFieldError(passwordInput, "Password must be at least 6 characters.");
    valid = false;
  }

  return valid;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAlert(alertBox);

  if (!validateForm()) return;

  if (!isFirebaseConfigured || !auth) {
    showAlert(
      alertBox,
      "Please add your Firebase project credentials in js/firebase-config.js before logging in.",
      "warning"
    );
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in...";

  try {
    await signInWithEmailAndPassword(
      auth,
      emailInput.value.trim(),
      passwordInput.value
    );
    window.location.href = "dashboard.html";
  } catch (error) {
    console.error("Login error:", error);
    showAlert(alertBox, getAuthErrorMessage(error.code), "error");
    submitBtn.disabled = false;
    submitBtn.textContent = "Log In";
  }
});
