// ==========================================================================
// Add Book Page Logic (Protected)
// ==========================================================================

import { protectPage, setupNavbarAuth } from "./auth.js";
import { DEFAULT_COVER, addBook } from "./store.js";
import {
  clearAlert,
  clearFormErrors,
  initMobileNav,
  setFieldError,
  showAlert,
  showToast
} from "./ui.js";

const pageLoader = document.getElementById("page-loader");
const pageContent = document.getElementById("page-content");
const form = document.getElementById("add-book-form");
const alertBox = document.getElementById("add-book-alert");
const submitBtn = document.getElementById("submit-book-btn");

const titleInput = document.getElementById("title");
const subjectInput = document.getElementById("subject");
const yearInput = document.getElementById("year");
const availabilityInput = document.getElementById("availability");
const pickupInput = document.getElementById("pickup-location");

const tabUpload = document.getElementById("tab-upload");
const tabUrl = document.getElementById("tab-url");
const uploadPanel = document.getElementById("upload-panel");
const urlPanel = document.getElementById("url-panel");
const fileInput = document.getElementById("book-image-file");
const imageUrlInput = document.getElementById("book-image-url");
const fileNameLabel = document.getElementById("selected-file-name");

// Live preview elements
const previewImg = document.getElementById("preview-cover-img");
const previewTitle = document.getElementById("preview-title");
const previewSubject = document.getElementById("preview-subject");
const previewYear = document.getElementById("preview-year");
const previewBadge = document.getElementById("preview-badge");
const previewPickup = document.getElementById("preview-pickup");

let currentUser = null;
let imageMode = "upload"; // "upload" | "url"
let uploadedImageDataUrl = "";

initMobileNav();

(async () => {
  currentUser = await protectPage("login.html");
  if (!currentUser) return;

  setupNavbarAuth();
  pageLoader.classList.add("hidden");
  pageContent.classList.remove("hidden");
  updatePreview();
})();

function switchImageMode(mode) {
  imageMode = mode;
  tabUpload.classList.toggle("active", mode === "upload");
  tabUrl.classList.toggle("active", mode === "url");
  uploadPanel.classList.toggle("hidden", mode !== "upload");
  urlPanel.classList.toggle("hidden", mode !== "url");
  updatePreview();
}

tabUpload.addEventListener("click", () => switchImageMode("upload"));
tabUrl.addEventListener("click", () => switchImageMode("url"));

/**
 * Compresses an uploaded image file so it stores cleanly in localStorage.
 */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Selected file is not a valid image."));
      img.onload = () => {
        const maxWidth = 420;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setFieldError(fileInput, "Please select a valid image file (PNG, JPG, or WebP).");
    fileInput.value = "";
    uploadedImageDataUrl = "";
    fileNameLabel.textContent = "PNG, JPG, or WebP";
    updatePreview();
    return;
  }

  try {
    uploadedImageDataUrl = await compressImage(file);
    document.getElementById("book-image-file-error").textContent = "";
    fileNameLabel.textContent = `Selected: ${file.name}`;
    updatePreview();
  } catch (error) {
    setFieldError(fileInput, error.message);
    uploadedImageDataUrl = "";
    updatePreview();
  }
});

function getActiveImage() {
  if (imageMode === "upload") {
    return uploadedImageDataUrl || DEFAULT_COVER;
  }
  const url = imageUrlInput.value.trim();
  return url || DEFAULT_COVER;
}

function updatePreview() {
  previewTitle.textContent = titleInput.value.trim() || "Book Title";
  previewSubject.textContent = subjectInput.value.trim() || "Subject";
  previewYear.textContent = yearInput.value || "Academic Year";
  previewPickup.textContent = pickupInput.value.trim() || "Pickup location will appear here";

  const status = availabilityInput.value || "Available";
  previewBadge.textContent = status;
  previewBadge.className = `badge ${
    status === "Available" ? "badge-available" : "badge-borrowed"
  } book-badge-pos`;

  previewImg.src = getActiveImage();
}

previewImg.addEventListener("error", () => {
  previewImg.src = DEFAULT_COVER;
});

[titleInput, subjectInput, yearInput, availabilityInput, pickupInput, imageUrlInput].forEach(
  (input) => {
    input.addEventListener("input", updatePreview);
    input.addEventListener("change", updatePreview);
  }
);

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function validateForm() {
  clearFormErrors(form);
  let valid = true;

  if (!titleInput.value.trim()) {
    setFieldError(titleInput, "Please enter the book title.");
    valid = false;
  }

  if (!subjectInput.value.trim()) {
    setFieldError(subjectInput, "Please enter the subject.");
    valid = false;
  }

  if (!yearInput.value) {
    setFieldError(yearInput, "Please select the academic year.");
    valid = false;
  }

  if (!pickupInput.value.trim()) {
    setFieldError(pickupInput, "Please enter a pickup location.");
    valid = false;
  }

  if (imageMode === "url" && imageUrlInput.value.trim()) {
    if (!isValidHttpUrl(imageUrlInput.value.trim())) {
      setFieldError(imageUrlInput, "Please enter a valid http:// or https:// image URL.");
      valid = false;
    }
  }

  return valid;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAlert(alertBox);

  if (!currentUser) {
    window.location.href = "login.html?auth=required";
    return;
  }

  if (!validateForm()) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving Book...";

  try {
    const ownerName = currentUser.displayName || currentUser.email.split("@")[0];

    addBook({
      title: titleInput.value,
      subject: subjectInput.value,
      year: yearInput.value,
      availability: availabilityInput.value,
      pickupLocation: pickupInput.value,
      image: getActiveImage(),
      ownerId: currentUser.uid,
      ownerName
    });

    showToast("Book added to BookLoop!", "success");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 550);
  } catch (error) {
    console.error("Failed to save book:", error);
    showAlert(
      alertBox,
      "Could not save the book. Try using a smaller cover image or an image URL.",
      "error"
    );
    submitBtn.disabled = false;
    submitBtn.textContent = "Publish Book";
  }
});
