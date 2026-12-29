// ==========================================================================
// Shared UI Utility Functions
// ==========================================================================

/**
 * Escapes HTML special characters to prevent XSS when inserting user text.
 */
export function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Shows a subtle floating toast notification in the bottom-right corner.
 */
export function showToast(message, type = "info") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3400);
}

/**
 * Displays an inline alert message inside a target element.
 */
export function showAlert(element, message, type = "error") {
  if (!element) return;
  element.textContent = message;
  element.className = `alert alert-${type}`;
  element.classList.remove("hidden");
}

/**
 * Hides an inline alert element.
 */
export function clearAlert(element) {
  if (!element) return;
  element.textContent = "";
  element.classList.add("hidden");
}

/**
 * Shows a validation error message directly under a form input.
 */
export function setFieldError(inputEl, message) {
  if (!inputEl) return;
  inputEl.classList.add("is-invalid");
  inputEl.setAttribute("aria-invalid", "true");
  const errorEl = document.getElementById(`${inputEl.id}-error`);
  if (errorEl) {
    errorEl.textContent = message;
  }
}

/**
 * Clears all validation error messages and invalid styles inside a form.
 */
export function clearFormErrors(form) {
  if (!form) return;
  form.querySelectorAll(".is-invalid").forEach((el) => {
    el.classList.remove("is-invalid");
    el.removeAttribute("aria-invalid");
  });
  form.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable date.
 */
export function formatDate(dateString) {
  if (!dateString) return "Not borrowed yet";
  const parts = dateString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateString;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

/**
 * Returns YYYY-MM-DD for a date offset by `daysFromToday`.
 */
export function getDateInputValue(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the first initial(s) of a student's name or email for the avatar chip.
 */
export function getInitials(nameOrEmail = "S") {
  const cleaned = nameOrEmail.trim();
  if (!cleaned) return "S";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

/**
 * Enables the responsive mobile hamburger menu toggle.
 */
export function initMobileNav() {
  const toggleBtn = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/**
 * Enables show/hide toggle buttons on password inputs.
 */
export function initPasswordToggles() {
  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-password");
      const input = document.getElementById(targetId);
      if (!input) return;
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
      btn.textContent = showing ? "Show" : "Hide";
    });
  });
}

/**
 * Renders a gentle reminder banner when Firebase placeholder config is still active.
 */
export function renderConfigBanner(isConfigured) {
  if (isConfigured) return;
  if (document.getElementById("firebase-config-banner")) return;

  const banner = document.createElement("div");
  banner.id = "firebase-config-banner";
  banner.className = "config-banner";
  banner.innerHTML = `
    <div class="container">
      <strong>Setup needed:</strong> Add your Firebase project keys to
      <code>js/firebase-config.js</code> to enable Email/Password login, signup, and protected pages.
    </div>
  `;
  document.body.prepend(banner);
}
