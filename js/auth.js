// ==========================================================================
// Firebase Authentication Helpers
// ==========================================================================

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth, isFirebaseConfigured } from "./firebase-config.js";
import { getInitials, renderConfigBanner, showToast } from "./ui.js";

/**
 * Waits for Firebase Auth to resolve the current signed-in user once.
 */
export function waitForAuth() {
  if (!isFirebaseConfigured || !auth) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

/**
 * Protects private pages (Dashboard, Add Book).
 * Redirects guests to login.html and returns the signed-in user otherwise.
 */
export async function protectPage(redirectTo = "login.html") {
  renderConfigBanner(isFirebaseConfigured);

  if (!isFirebaseConfigured || !auth) {
    window.location.replace(`${redirectTo}?setup=required`);
    return null;
  }

  const user = await waitForAuth();
  if (!user) {
    window.location.replace(`${redirectTo}?auth=required`);
    return null;
  }
  return user;
}

/**
 * Signs out the current user and redirects to the login page.
 */
export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) {
    window.location.href = "login.html";
    return;
  }

  try {
    await signOut(auth);
    showToast("You have been logged out.", "success");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 350);
  } catch (error) {
    console.error("Logout failed:", error);
    showToast("Could not log out. Please try again.", "error");
  }
}

/**
 * Updates navigation bar controls based on whether a student is signed in.
 */
export function setupNavbarAuth(onUserChange) {
  renderConfigBanner(isFirebaseConfigured);

  const authOnlyEls = document.querySelectorAll("[data-auth-only]");
  const guestOnlyEls = document.querySelectorAll("[data-guest-only]");
  const userNameEl = document.getElementById("nav-user-name");
  const userAvatarEl = document.getElementById("nav-user-avatar");
  const logoutBtn = document.getElementById("logout-btn");

  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = "true";
    logoutBtn.addEventListener("click", logoutUser);
  }

  const applyState = (user) => {
    authOnlyEls.forEach((el) => el.classList.toggle("hidden", !user));
    guestOnlyEls.forEach((el) => el.classList.toggle("hidden", Boolean(user)));

    if (user) {
      const displayName = user.displayName || user.email.split("@")[0];
      if (userNameEl) userNameEl.textContent = displayName.split(" ")[0];
      if (userAvatarEl) userAvatarEl.textContent = getInitials(displayName);
    }

    if (typeof onUserChange === "function") {
      onUserChange(user);
    }
  };

  if (!isFirebaseConfigured || !auth) {
    applyState(null);
    return;
  }

  onAuthStateChanged(auth, applyState);
}

/**
 * Translates Firebase Auth error codes into friendly student-facing messages.
 */
export function getAuthErrorMessage(errorCode) {
  const messages = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-disabled": "This account has been disabled. Contact support.",
    "auth/user-not-found": "No account found with this email address.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Invalid email or password. Please check and try again.",
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/weak-password": "Password is too weak. Use at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "Network error. Please check your internet connection."
  };
  return messages[errorCode] || "Something went wrong during authentication. Please try again.";
}
