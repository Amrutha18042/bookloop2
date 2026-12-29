# BookLoop – Student Book Borrowing Platform

A clean, responsive book-borrowing web application for college students built with **HTML, CSS, JavaScript, and Firebase Authentication**.

## Features

1. **Login (`login.html`)** – Email, password, and login button with validation and error messages (no signup link).
2. **Signup (`signup.html`)** – Full name, email, password, and account creation via Firebase Authentication.
3. **Home (`index.html`)** – Browse available books with cover images, subject/year filters, search, and availability badges.
4. **Add Book (`add-book.html`)** – Protected page to list a book with title, subject, academic year, availability, pickup location, and cover image (file upload or URL) with live preview.
5. **Borrow Books** – Click **Borrow Book** on any available book, choose a return date, and confirm borrowing.
6. **Dashboard (`dashboard.html`)** – Protected student dashboard showing uploaded books and borrowed books with pickup locations, return dates, and return/remove actions.
7. **Logout** – Working Firebase logout button in the navigation bar.

## Setup Instructions

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/) and create a new project.
   - Open **Authentication → Sign-in method** and enable **Email/Password**.
   - Open **Project Settings → Your apps → Web (`</>`)** and register a web app.
   - Copy the `firebaseConfig` object.

2. **Add Your Firebase Config**
   - Open `js/firebase-config.js` and replace the placeholder values (`YOUR_API_KEY`, `YOUR_PROJECT_ID`, etc.) with your project's config.

3. **Run on a Local Server**
   - Because this project uses ES modules (`<script type="module">`), open it over `http://localhost` rather than double-clicking `index.html`:
     - **VS Code:** Install *Live Server*, right-click `index.html`, and choose **Open with Live Server**.
     - **Python:** Run `python -m http.server 8000` inside this folder and open `http://localhost:8000`.
     - **Node:** Run `npx serve .` inside this folder.

> **Note:** Make sure `localhost` is listed under **Firebase Console → Authentication → Settings → Authorized domains**.
>
> Book listings and borrow records are stored in `localStorage` with 6 seeded sample textbooks so the platform works immediately alongside Firebase Authentication.
