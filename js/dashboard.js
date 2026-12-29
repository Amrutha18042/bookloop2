// ==========================================================================
// Student Dashboard Logic (Protected)
// ==========================================================================

import { protectPage, setupNavbarAuth } from "./auth.js";
import { DEFAULT_COVER, deleteBook, getBooks, returnBook } from "./store.js";
import { escapeHtml, formatDate, initMobileNav, showToast } from "./ui.js";

const pageLoader = document.getElementById("page-loader");
const pageContent = document.getElementById("page-content");
const studentGreeting = document.getElementById("student-greeting");
const studentEmail = document.getElementById("student-email");

const uploadedCountEl = document.getElementById("stat-uploaded");
const borrowedCountEl = document.getElementById("stat-borrowed");
const availableCountEl = document.getElementById("stat-available");

const uploadedBody = document.getElementById("uploaded-books-body");
const uploadedTableWrap = document.getElementById("uploaded-table-wrap");
const uploadedEmpty = document.getElementById("uploaded-empty");

const borrowedBody = document.getElementById("borrowed-books-body");
const borrowedTableWrap = document.getElementById("borrowed-table-wrap");
const borrowedEmpty = document.getElementById("borrowed-empty");

let currentUser = null;

initMobileNav();

(async () => {
  currentUser = await protectPage("login.html");
  if (!currentUser) return;

  setupNavbarAuth();

  const name = currentUser.displayName || currentUser.email.split("@")[0];
  studentGreeting.textContent = `Welcome, ${name}`;
  studentEmail.textContent = currentUser.email;

  renderDashboard();

  pageLoader.classList.add("hidden");
  pageContent.classList.remove("hidden");
})();

function attachCoverFallbacks(container) {
  container.querySelectorAll(".table-thumb").forEach((img) => {
    img.addEventListener("error", () => {
      img.src = DEFAULT_COVER;
    }, { once: true });
  });
}

function renderDashboard() {
  const allBooks = getBooks();
  const uploadedBooks = allBooks.filter((b) => b.ownerId === currentUser.uid);
  const borrowedBooks = allBooks.filter((b) => b.borrowedById === currentUser.uid);
  const availableTotal = allBooks.filter((b) => b.availability === "Available").length;

  uploadedCountEl.textContent = uploadedBooks.length;
  borrowedCountEl.textContent = borrowedBooks.length;
  availableCountEl.textContent = availableTotal;

  // Render Uploaded Books section
  if (uploadedBooks.length === 0) {
    uploadedTableWrap.classList.add("hidden");
    uploadedEmpty.classList.remove("hidden");
  } else {
    uploadedEmpty.classList.add("hidden");
    uploadedTableWrap.classList.remove("hidden");
    uploadedBody.innerHTML = uploadedBooks
      .map((book) => {
        const isAvailable = book.availability === "Available";
        const badgeClass = isAvailable ? "badge-available" : "badge-borrowed";
        const returnLabel = book.returnDate ? formatDate(book.returnDate) : "Not borrowed yet";

        return `
          <tr>
            <td>
              <div class="table-book-cell">
                <img
                  src="${escapeHtml(book.image || DEFAULT_COVER)}"
                  alt="${escapeHtml(book.title)} cover"
                  class="table-thumb"
                />
                <div>
                  <span class="table-book-title">${escapeHtml(book.title)}</span>
                  <span class="table-book-meta">${escapeHtml(book.subject)} • ${escapeHtml(book.year)}</span>
                </div>
              </div>
            </td>
            <td><span class="badge ${badgeClass}">${escapeHtml(book.availability)}</span></td>
            <td>${escapeHtml(book.pickupLocation)}</td>
            <td>${escapeHtml(returnLabel)}</td>
            <td>
              <div class="table-actions">
                ${
                  !isAvailable
                    ? `<button class="btn btn-secondary btn-sm" data-return-id="${escapeHtml(book.id)}">Mark Returned</button>`
                    : ""
                }
                <button class="btn btn-danger-outline btn-sm" data-delete-id="${escapeHtml(book.id)}">Remove</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
    attachCoverFallbacks(uploadedBody);
  }

  // Render Borrowed Books section
  if (borrowedBooks.length === 0) {
    borrowedTableWrap.classList.add("hidden");
    borrowedEmpty.classList.remove("hidden");
  } else {
    borrowedEmpty.classList.add("hidden");
    borrowedTableWrap.classList.remove("hidden");
    borrowedBody.innerHTML = borrowedBooks
      .map(
        (book) => `
          <tr>
            <td>
              <div class="table-book-cell">
                <img
                  src="${escapeHtml(book.image || DEFAULT_COVER)}"
                  alt="${escapeHtml(book.title)} cover"
                  class="table-thumb"
                />
                <div>
                  <span class="table-book-title">${escapeHtml(book.title)}</span>
                  <span class="table-book-meta">${escapeHtml(book.subject)} • ${escapeHtml(book.year)}</span>
                </div>
              </div>
            </td>
            <td>${escapeHtml(book.pickupLocation)}</td>
            <td><strong>${escapeHtml(formatDate(book.returnDate))}</strong></td>
            <td>
              <button class="btn btn-secondary btn-sm" data-return-id="${escapeHtml(book.id)}">Return Book</button>
            </td>
          </tr>
        `
      )
      .join("");
    attachCoverFallbacks(borrowedBody);
  }
}

// Handle Return / Remove actions via event delegation
pageContent.addEventListener("click", (event) => {
  const returnBtn = event.target.closest("[data-return-id]");
  if (returnBtn) {
    const ok = returnBook(returnBtn.dataset.returnId);
    if (ok) {
      showToast("Book marked as returned and available again.", "success");
      renderDashboard();
    }
    return;
  }

  const deleteBtn = event.target.closest("[data-delete-id]");
  if (deleteBtn) {
    const confirmed = window.confirm("Remove this book from BookLoop?");
    if (!confirmed) return;

    const ok = deleteBook(deleteBtn.dataset.deleteId, currentUser.uid);
    if (ok) {
      showToast("Book removed.", "info");
      renderDashboard();
    }
  }
});
