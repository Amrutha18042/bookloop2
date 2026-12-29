// ==========================================================================
// Signup Page Logic
// ==========================================================================

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile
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

const form = document.getElementById("signup-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const alertBox = document.getElementById("signup-alert");
const submitBtn = document.getElementById("signup-btn");

renderConfigBanner(isFirebaseConfigured);
initPasswordToggles();

if (!isFirebaseConfigured) {
  showAlert(
    alertBox,
    "Firebase is not configured yet. Update js/firebase-config.js with your project keys to enable student signup.",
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

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!name) {
    setFieldError(nameInput, "Please enter your full name.");
    valid = false;
  } else if (name.length < 2) {
    setFieldError(nameInput, "Name must be at least 2 characters.");
    valid = false;
  }

  if (!email) {
    setFieldError(emailInput, "Please enter your email address.");
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(emailInput, "Please enter a valid email address.");
    valid = false;
  }

  if (!password) {
    setFieldError(passwordInput, "Please create a password.");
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
      "Please add your Firebase project credentials in js/firebase-config.js before signing up.",
      "warning"
    );
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account...";

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      emailInput.value.trim(),
      passwordInput.value
    );

    // Save the student's display name on their Firebase user profile.
    await updateProfile(credential.user, {
      displayName: nameInput.value.trim()
    });

    window.location.href = "dashboard.html";
  } catch (error) {
    console.error("Signup error:", error);
    showAlert(alertBox, getAuthErrorMessage(error.code), "error");
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Account";
  }
});
