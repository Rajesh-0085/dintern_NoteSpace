# NoteFlow — Personal Notes Manager

**Project 01** for the **DInterns Full Stack Development Internship**.

A clean, modern, responsive full-stack Personal Notes Manager built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, MongoDB, and Mongoose** (zero frontend frameworks or CSS libraries).

---

## Features

- **Dashboard**: Responsive sidebar navigation, sticky header, real-time search bar, Add Note CTA, notes grid with title, content preview, creation date, and quick Edit/Delete actions.
- **Create Note**: Dedicated creation view with post-interaction form validation (`:user-invalid` / `:user-valid` + ARIA synchronization), Save and Cancel actions.
- **View Note**: Full-page reading view displaying the complete note title, formatted creation timestamp, full content, Edit, and Delete actions.
- **Edit Note**: Prefilled edit form with validation, Save Changes, and Cancel actions.
- **UX States**: Loading skeleton cards, empty-notes and empty-search states, inline error banners with retry, accessible `<dialog>` delete confirmation modal, and `popover="manual"` toast notifications.
- **Responsive Design**: Optimized for desktop, tablet, and mobile viewports (with a slide-over navigation drawer on smaller screens).

---

## Project Structure

```text
.
├── backend/
│   ├── config/
│   │   └── db.js               # Mongoose MongoDB connection helper
│   ├── middleware/
│   │   └── errorHandler.js     # 404 and centralized Express error handler
│   ├── models/
│   │   └── Note.js             # Mongoose Note schema (title, content, createdAt)
│   ├── routes/
│   │   └── notes.js            # REST API routes for /api/notes
│   ├── .env.example            # Environment variable template
│   ├── package.json            # Backend dependencies and scripts
│   └── server.js               # Express app entry point (API + static frontend)
├── frontend/
│   ├── css/
│   │   └── styles.css          # Responsive CSS3 design system
│   ├── js/
│   │   ├── api.js              # fetch() REST API client
│   │   └── app.js              # SPA routing, state, validation, dialogs & toasts
│   └── index.html              # Semantic HTML5 application shell
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (Local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` inside the `backend/` folder:

```bash
cp .env.example .env
```

Edit `backend/.env` and set your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/personal_notes_manager
```

> **Security Note:** Never commit `backend/.env` or expose MongoDB credentials in frontend code. `.gitignore` excludes `.env` files automatically.

### 3. Run the Application

From the `backend/` directory:

```bash
npm start
```

Or with auto-reload during development:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:5000
```

Express serves both the REST API (`/api/notes`) and the static frontend (`frontend/index.html`).

---

## API Documentation

Base URL: `/api/notes`

| Method | Endpoint | Description | Request Body | Success Status |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/notes` | Retrieve all notes (newest first). Supports optional `?q=` search. | — | `200 OK` |
| `GET` | `/api/notes/:id` | Retrieve a single note by MongoDB `_id`. | — | `200 OK` |
| `POST` | `/api/notes` | Create a new note. | `{ "title": "...", "content": "..." }` | `201 Created` |
| `PUT` | `/api/notes/:id` | Update an existing note by `_id`. | `{ "title": "...", "content": "..." }` | `200 OK` |
| `DELETE` | `/api/notes/:id` | Delete a note by `_id`. | — | `200 OK` |

### Error Responses

- `400 Bad Request`: Missing required `title` or `content`, validation failure, or invalid MongoDB ObjectId format.
- `404 Not Found`: Note ID does not exist or unknown API route.
- `500 Internal Server Error`: Unexpected server or database error.

---

## Screenshots Guidance

To capture screenshots for your internship submission:

1. **Dashboard (Desktop & Mobile)**: Show the sidebar navigation, search bar, Add Note button, and grid of note cards.
2. **Create Note**: Show the form with title/content fields and validation feedback.
3. **View Note**: Show a full note with its creation date and Edit/Delete actions.
4. **Edit Note & Delete Confirmation**: Show the prefilled edit form and the modal confirmation dialog.
5. **Empty State**: Show the friendly empty state when no notes exist or when a search returns no matches.
