# Project 01 — Personal Notes Manager

A modern, responsive full-stack **Personal Notes Manager** web application built for the **DInterns Full Stack Development Internship**.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+) — no frontend frameworks or CSS libraries
- **Backend *(Phase 3)*:** Node.js, Express.js
- **Database *(Phase 3)*:** MongoDB, Mongoose
- **Security:** Environment-based configuration (`dotenv`) — MongoDB credentials are never exposed in frontend code or committed to Git

---

## Project Structure

```text
personal-notes-manager/
├── frontend/                  # Phase 1 & 2: Static HTML/CSS/Vanilla JS client
│   ├── index.html             # Semantic multi-view app shell & native <dialog>
│   ├── css/
│   │   └── styles.css         # Responsive design system (desktop, tablet, mobile)
│   └── js/
│       └── app.js             # Routing, UI state, validation, modals, toasts
├── backend/                   # Phase 3 (added upon Phase 1 approval)
│   ├── config/
│   │   └── db.js              # Mongoose MongoDB connection helper
│   ├── models/
│   │   └── Note.js            # Note schema (title, content, createdAt)
│   ├── routes/
│   │   └── noteRoutes.js      # Express REST API routes
│   ├── server.js              # Express app entry point
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

> **Current Status:** Phase 1 (**UI Design First**) is implemented in `frontend/` using in-memory sample notes for visual and interactive review. Backend development (`backend/`) and live `fetch()` integration begin after Phase 1 UI approval.

---

## Features

- **Dashboard:** Persistent desktop sidebar (slide-in drawer on tablet/mobile), sticky header, live search by title or content, sort options (`Newest first`, `Oldest first`, `Title A–Z`), responsive notes grid, and quick Edit/Delete actions.
- **Create Note:** Validated Title (required, max 120 chars) and Content (required) fields with live character counters and deferred validation feedback.
- **View Note:** Full-page reading view with formatted creation date, word count, whitespace-preserved body, and Edit/Delete controls.
- **Edit Note:** Prefilled Title and Content form with validation and Cancel/Save Changes actions.
- **UX States:** Skeleton loading cards, empty workspace & empty search result states, dismissible error banner with Retry, accessible `<dialog>` delete confirmation, and toast notifications.

---

## Installation & Setup

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local MongoDB Community Server or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Preview the Frontend UI (Phase 1)

You can preview `frontend/` with any static HTTP server from the project root:

```bash
npx serve frontend
```

Or using Python:

```bash
python -m http.server 4173 -d frontend
```

Then open `http://localhost:4173` (or the printed URL) in your browser.

### 2. Backend Installation & MongoDB Configuration *(Once Phase 3 Backend Is Added)*

1. Navigate to the backend folder and install dependencies:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your MongoDB connection string and port:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/personal_notes_manager
   ```

   For **MongoDB Atlas**, use your SRV connection string (replace `<username>`, `<password>`, and `<cluster>`):

   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/personal_notes_manager?retryWrites=true&w=majority
   ```

4. Start the backend server:

   ```bash
   npm run dev   # development with auto-reload (or npm start)
   ```

5. Serve/open the frontend and verify notes load from and persist to MongoDB.

> **Security Note:** Never commit `.env` to version control or place `MONGODB_URI` / credentials anywhere inside `frontend/`.

---

## API Documentation *(Phase 3 Spec)*

Base URL: `http://localhost:5000/api/notes`

### Note Data Model (`Note`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Unique MongoDB document identifier |
| `title` | String | Yes | Note title (trimmed, max 120 characters) |
| `content` | String | Yes | Full note body (trimmed) |
| `createdAt` | Date | Auto | Creation timestamp (defaults to `Date.now`) |

### Endpoints

| Method | Endpoint | Description | Success Status | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/notes` | Retrieve all notes (sorted newest first) | `200 OK` | `500` |
| `GET` | `/api/notes/:id` | Retrieve a single note by ID | `200 OK` | `400`, `404`, `500` |
| `POST` | `/api/notes` | Create a new note (`title`, `content`) | `201 Created` | `400`, `500` |
| `PUT` | `/api/notes/:id` | Update an existing note's `title` and/or `content` | `200 OK` | `400`, `404`, `500` |
| `DELETE` | `/api/notes/:id` | Delete a note permanently | `200 OK` | `400`, `404`, `500` |

#### Example Request — `POST /api/notes`

```json
{
  "title": "Sprint Planning Notes",
  "content": "Finalize API endpoints and verify MongoDB connection."
}
```

#### Example Response — `201 Created`

```json
{
  "_id": "6753f2a1c8e4b1234567890a",
  "title": "Sprint Planning Notes",
  "content": "Finalize API endpoints and verify MongoDB connection.",
  "createdAt": "2026-12-07T07:00:00.000Z"
}
```

#### Example Error Response — `400 Bad Request`

```json
{
  "error": "Validation failed",
  "message": "Both title and content are required."
}
```

---

## Screenshots Guidance

When preparing your internship submission, store screenshots in a `docs/screenshots/` folder and link them below. Recommended captures:

1. **Desktop Dashboard (`1440×900`)** — `docs/screenshots/dashboard-desktop.png`
   - Capture the full sidebar, header, search bar, and 3-column notes grid.
2. **Tablet & Mobile Responsive Views (`768×1024` & `390×844`)** — `docs/screenshots/dashboard-mobile.png`
   - Show the single-column card layout and open mobile navigation drawer.
3. **Create / Edit Note Form with Validation** — `docs/screenshots/create-note.png`
   - Capture the form card and inline validation error message on an empty required field.
4. **View Note Detail Page** — `docs/screenshots/view-note.png`
   - Show the full note content, creation timestamp, word count, and Edit/Delete actions.
5. **Delete Confirmation Dialog & Success Toast** — `docs/screenshots/delete-dialog.png`
   - Capture the modal confirmation dialog and a success notification toast after saving or deleting.
6. **Empty & Loading States** — `docs/screenshots/empty-state.png`
   - Use the sidebar **UI State Preview** buttons (`Empty State`, `Loading State`, `Error Banner`) to capture each feedback state.

