// ==========================================================================
// BookLoop Data Store (localStorage)
// ==========================================================================
// Stores sample campus books, newly uploaded books, and borrow records in
// localStorage so BookLoop works seamlessly right after Firebase Auth setup.
// ==========================================================================

const STORAGE_KEY = "bookloop_books_v1";
export const DEFAULT_COVER = "assets/covers/default-cover.svg";

const SEED_BOOKS = [
  {
    id: "seed-1",
    title: "Introduction to Algorithms",
    subject: "Computer Science",
    year: "2nd Year",
    availability: "Available",
    image: "assets/covers/algorithms.svg",
    pickupLocation: "Central Library, Floor 2 – Desk B",
    ownerId: "campus-library",
    ownerName: "Campus Library",
    borrowedById: null,
    borrowedByName: null,
    returnDate: null,
    createdAt: 1700000001000
  },
  {
    id: "seed-2",
    title: "Calculus: Early Transcendentals",
    subject: "Mathematics",
    year: "1st Year",
    availability: "Available",
    image: "assets/covers/calculus.svg",
    pickupLocation: "Science Block, Room 104",
    ownerId: "campus-library",
    ownerName: "Campus Library",
    borrowedById: null,
    borrowedByName: null,
    returnDate: null,
    createdAt: 1700000002000
  },
  {
    id: "seed-3",
    title: "Organic Chemistry",
    subject: "Chemistry",
    year: "2nd Year",
    availability: "Available",
    image: "assets/covers/chemistry.svg",
    pickupLocation: "Lab Annex Reading Room",
    ownerId: "campus-library",
    ownerName: "Campus Library",
    borrowedById: null,
    borrowedByName: null,
    returnDate: null,
    createdAt: 1700000003000
  },
  {
    id: "seed-4",
    title: "Principles of Microeconomics",
    subject: "Economics",
    year: "1st Year",
    availability: "Available",
    image: "assets/covers/microeconomics.svg",
    pickupLocation: "Humanities Wing, Lobby Locker 3",
    ownerId: "campus-library",
    ownerName: "Campus Library",
    borrowedById: null,
    borrowedByName: null,
    returnDate: null,
    createdAt: 1700000004000
  },
  {
    id: "seed-5",
    title: "Cognitive Psychology",
    subject: "Psychology",
    year: "3rd Year",
    availability: "Borrowed",
    image: "assets/covers/psychology.svg",
    pickupLocation: "Central Library, Floor 1 – Shelf C",
    ownerId: "campus-library",
    ownerName: "Campus Library",
    borrowedById: "demo-student",
    borrowedByName: "Campus Member",
    returnDate: "2027-01-12",
    createdAt: 1700000005000
  },
  {
    id: "seed-6",
    title: "Modern Software Engineering",
    subject: "Computer Science",
    year: "3rd Year",
    availability: "Available",
    image: "assets/covers/software-eng.svg",
    pickupLocation: "Engineering Block, Help Desk",
    ownerId: "campus-library",
    ownerName: "Campus Library",
    borrowedById: null,
    borrowedByName: null,
    returnDate: null,
    createdAt: 1700000006000
  }
];

function saveBooks(books) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

/**
 * Loads all books from localStorage (seeding initial sample books on first visit).
 */
export function getBooks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveBooks(SEED_BOOKS);
      return [...SEED_BOOKS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_BOOKS];
  } catch (error) {
    console.error("Failed to read books from localStorage:", error);
    return [...SEED_BOOKS];
  }
}

/**
 * Returns a sorted list of unique subjects from the catalog.
 */
export function getSubjects(books = getBooks()) {
  return [...new Set(books.map((book) => book.subject).filter(Boolean))].sort();
}

/**
 * Adds a new book uploaded by a logged-in student.
 */
export function addBook(bookData) {
  const books = getBooks();
  const newBook = {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: bookData.title.trim(),
    subject: bookData.subject.trim(),
    year: bookData.year,
    availability: bookData.availability || "Available",
    image: bookData.image || DEFAULT_COVER,
    pickupLocation: bookData.pickupLocation.trim(),
    ownerId: bookData.ownerId,
    ownerName: bookData.ownerName,
    borrowedById: null,
    borrowedByName: null,
    returnDate: bookData.returnDate || null,
    createdAt: Date.now()
  };

  books.unshift(newBook);
  saveBooks(books);
  return newBook;
}

/**
 * Marks an available book as borrowed by the given student with a return date.
 */
export function borrowBook(bookId, user, returnDate) {
  const books = getBooks();
  const target = books.find((b) => b.id === bookId);

  if (!target) {
    return { ok: false, message: "Book not found." };
  }
  if (target.availability !== "Available") {
    return { ok: false, message: "This book is currently borrowed." };
  }

  target.availability = "Borrowed";
  target.borrowedById = user.uid;
  target.borrowedByName = user.displayName || user.email.split("@")[0];
  target.returnDate = returnDate;

  saveBooks(books);
  return { ok: true, book: target };
}

/**
 * Returns a borrowed book so it becomes available again.
 */
export function returnBook(bookId) {
  const books = getBooks();
  const target = books.find((b) => b.id === bookId);
  if (!target) return false;

  target.availability = "Available";
  target.borrowedById = null;
  target.borrowedByName = null;
  target.returnDate = null;

  saveBooks(books);
  return true;
}

/**
 * Removes an uploaded book owned by the current student.
 */
export function deleteBook(bookId, ownerId) {
  const books = getBooks();
  const filtered = books.filter(
    (book) => !(book.id === bookId && book.ownerId === ownerId)
  );
  if (filtered.length === books.length) return false;
  saveBooks(filtered);
  return true;
}
