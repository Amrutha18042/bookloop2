// ==========================================================================
// Home Page Logic (Browse, Filter & Borrow Books)
// ==========================================================================

import { setupNavbarAuth } from "./auth.js";
import {
  DEFAULT_COVER,
  borrowBook,
  getBooks,
  getSubjects
} from "./store.js";
import {
  clearAlert,
  escapeHtml,
  formatDate,
  getDateInputValue,
  initMobileNav,
  setFieldError,
  showAlert,
  showToast
} from "./ui.js";

const booksGrid = document.getElementById("books-grid");
const emptyState = document.getElementById("books-empty");
const searchInput = document.getElementById("search-input");
const subjectFilter = document.getElementById("subject-filter");
const yearFilter = document.getElementById("year-filter");
const availableOnlyCheckbox = document.getElementById("available-only");
const resultsCount = document.getElementById("results-count");

const statTotal = document.getElementById("hero-total-books");
const statAvailable = document.getElementById("hero-available-books");
const statSubjects = document.getElementById("hero-subject-count");

// Borrow Modal elements
const borrowModal = document.getElementById("borrow-modal");
const borrowForm = document.getElementById("borrow-form");
const borrowCloseBtn = document.getElementById("borrow-modal-close");
const borrowCancelBtn = document.getElementById("borrow-cancel-btn");
const borrowBookIdInput = document.getElementById("borrow-book-id");
const borrowBookTitle = document.getElementById("borrow-book-title");
const borrowBookMeta = document.getElementById("borrow-book-meta");
const borrowBookPickup = document.getElementById("borrow-book-pickup");
const borrowBookCover = document.getElementById("borrow-book-cover");
const returnDateInput = document.getElementById("borrow-return-date");
const borrowAlert = document.getElementById("borrow-alert");

let currentUser = null;
let allBooks = [];

initMobileNav();
setupNavbarAuth((user) => {
  currentUser = user;
  renderBooks();
});

function updateHeroStats(books) {
  const availableCount = books.filter((b) => b.availability === "Available").length;
  const subjectsCount = getSubjects(books).length;

  if (statTotal) statTotal.textContent = books.length;
  if (statAvailable) statAvailable.textContent = availableCount;
  if (statSubjects) statSubjects.textContent = subjectsCount;
}

function populateSubjectFilter(books) {
  const selectedValue = subjectFilter.value;
  const subjects = getSubjects(books);
  subjectFilter.innerHTML = `<option value="">All Subjects</option>`;

  subjects.forEach((subject) => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    if (subject === selectedValue) option.selected = true;
    subjectFilter.appendChild(option);
  });
}

function getFilteredBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedSubject = subjectFilter.value;
  const selectedYear = yearFilter.value;
  const onlyAvailable = availableOnlyCheckbox.checked;

  return allBooks.filter((book) => {
    const matchesQuery =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.subject.toLowerCase().includes(query) ||
      book.pickupLocation.toLowerCase().includes(query);

    const matchesSubject = !selectedSubject || book.subject === selectedSubject;
    const matchesYear = !selectedYear || book.year === selectedYear;
    const matchesAvailability = !onlyAvailable || book.availability === "Available";

    return matchesQuery && matchesSubject && matchesYear && matchesAvailability;
  });
}

function createBookCard(book) {
  const isAvailable = book.availability === "Available";
  const badgeClass = isAvailable ? "badge-available" : "badge-borrowed";
  const isOwnBook = currentUser && book.ownerId === currentUser.uid;
  const isBorrowedByMe = currentUser && book.borrowedById === currentUser.uid;

  let actionMarkup = "";
  if (isAvailable) {
    if (isOwnBook) {
      actionMarkup = `<button class="btn btn-outline btn-block btn-sm" disabled>Uploaded by You</button>`;
    } else {
      actionMarkup = `<button class="btn btn-accent btn-block btn-sm" data-borrow-id="${escapeHtml(book.id)}">Borrow Book</button>`;
    }
  } else if (isBorrowedByMe) {
    actionMarkup = `<a href="dashboard.html" class="btn btn-secondary btn-block btn-sm">Borrowed • View Dashboard</a>`;
  } else {
    actionMarkup = `<button class="btn btn-outline btn-block btn-sm" disabled>Currently Borrowed</button>`;
  }

  return `
    <article class="book-card">
      <div class="book-cover-wrap">
        <img
          src="${escapeHtml(book.image || DEFAULT_COVER)}"
          alt="${escapeHtml(book.title)} cover"
          class="book-cover"
          loading="lazy"
        />
        <span class="badge ${badgeClass} book-badge-pos">${escapeHtml(book.availability)}</span>
      </div>
      <div class="book-body">
        <div class="book-meta-top">
          <span class="subject-tag">${escapeHtml(book.subject)}</span>
          <span class="year-tag">${escapeHtml(book.year)}</span>
        </div>
        <h3 class="book-title">${escapeHtml(book.title)}</h3>
        <div class="book-details">
          <div class="book-detail-row">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>${escapeHtml(book.pickupLocation)}</span>
          </div>
          ${
            !isAvailable && book.returnDate
              ? `<div class="book-detail-row">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  <span>Return due: ${escapeHtml(formatDate(book.returnDate))}</span>
                </div>`
              : `<div class="book-detail-row">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span>Listed by ${escapeHtml(book.ownerName || "Student")}</span>
                </div>`
          }
        </div>
        <div class="book-footer">
          ${actionMarkup}
        </div>
      </div>
    </article>
  `;
}

function renderBooks() {
  allBooks = getBooks();
  updateHeroStats(allBooks);
  populateSubjectFilter(allBooks);

  const filtered = getFilteredBooks();
  if (resultsCount) {
    resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "book" : "books"} shown`;
  }

  if (filtered.length === 0) {
    booksGrid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  booksGrid.innerHTML = filtered.map(createBookCard).join("");

  // Fallback cover if an external image URL fails to load.
  booksGrid.querySelectorAll(".book-cover").forEach((img) => {
    img.addEventListener("error", () => {
      img.src = DEFAULT_COVER;
    }, { once: true });
  });
}

function openBorrowModal(bookId) {
  if (!currentUser) {
    showToast("Please log in to borrow a book.", "info");
    setTimeout(() => {
      window.location.href = "login.html?auth=required";
    }, 550);
    return;
  }

  const book = allBooks.find((item) => item.id === bookId);
  if (!book || book.availability !== "Available") {
    showToast("This book is no longer available.", "error");
    renderBooks();
    return;
  }

  clearAlert(borrowAlert);
  returnDateInput.classList.remove("is-invalid");
  const errorEl = document.getElementById("borrow-return-date-error");
  if (errorEl) errorEl.textContent = "";

  borrowBookIdInput.value = book.id;
  borrowBookTitle.textContent = book.title;
  borrowBookMeta.textContent = `${book.subject} • ${book.year}`;
  borrowBookPickup.textContent = `Pickup: ${book.pickupLocation}`;
  borrowBookCover.src = book.image || DEFAULT_COVER;
  borrowBookCover.onerror = () => {
    borrowBookCover.src = DEFAULT_COVER;
  };

  // Default to a 14-day borrowing window.
  returnDateInput.min = getDateInputValue(1);
  returnDateInput.value = getDateInputValue(14);

  borrowModal.classList.remove("hidden");
  returnDateInput.focus();
}

function closeBorrowModal() {
  borrowModal.classList.add("hidden");
}

// Event Listeners
booksGrid.addEventListener("click", (event) => {
  const borrowBtn = event.target.closest("[data-borrow-id]");
  if (!borrowBtn) return;
  openBorrowModal(borrowBtn.dataset.borrowId);
});

searchInput.addEventListener("input", renderBooks);
subjectFilter.addEventListener("change", renderBooks);
yearFilter.addEventListener("change", renderBooks);
availableOnlyCheckbox.addEventListener("change", renderBooks);

borrowCloseBtn.addEventListener("click", closeBorrowModal);
borrowCancelBtn.addEventListener("click", closeBorrowModal);

borrowModal.addEventListener("click", (event) => {
  if (event.target === borrowModal) closeBorrowModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !borrowModal.classList.contains("hidden")) {
    closeBorrowModal();
  }
});

borrowForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAlert(borrowAlert);
  returnDateInput.classList.remove("is-invalid");
  document.getElementById("borrow-return-date-error").textContent = "";

  if (!currentUser) {
    window.location.href = "login.html?auth=required";
    return;
  }

  const returnDate = returnDateInput.value;
  const minDate = getDateInputValue(1);

  if (!returnDate) {
    setFieldError(returnDateInput, "Please choose a return date.");
    return;
  }
  if (returnDate < minDate) {
    setFieldError(returnDateInput, "Return date must be at least tomorrow.");
    return;
  }

  const result = borrowBook(borrowBookIdInput.value, currentUser, returnDate);
  if (!result.ok) {
    showAlert(borrowAlert, result.message, "error");
    return;
  }

  closeBorrowModal();
  renderBooks();
  showToast(`Borrowed "${result.book.title}". Return by ${formatDate(returnDate)}.`, "success");
});

// Initial render
renderBooks();
