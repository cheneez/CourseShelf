# BC CourseShelf

High-fidelity Midway prototype for **BC CourseShelf** (CSCI2254 team project).

CourseShelf helps Boston College students find affordable, course-specific textbooks, notes, and study resources in one place — instead of hunting across the bookstore, group chats, and scattered links.

Demo user: **Emily Chen ’27** · term: **Spring 2027**

## What you can do

### Home
- See your courses for the term
- **About you** — how many students you’ve helped
- Notifications when a textbook you asked to be notified about becomes available (**View** / **Dismiss**)
- Manage **Your Posts** (view or remove listings you’ve shared)

### Search
- Search by course number, course name, or textbook in the top navbar
- Suggestions appear as you type; results jump to a course or textbook page when there’s a clear match

### Course page
- Required materials with library / used / bookstore options
- Tabs for **Pass It On** listings and **Notes**
- Links into each textbook’s detail page

### Textbook page
- Library reserve, used copies from BC students, and bookstore pricing
- **Notify me when a copy is posted** — adds you to the waitlist and bumps “students waiting”
- **Request** on student listings (prototype UI)

### Pass It On
- Post a textbook (give away / lend / sell) or upload notes (PDF/image)
- Side panel shows how many students are waiting for that item
- Posting a waited-for textbook notifies waitlisted students and updates your helped count

### Notes
- Browse shared lecture notes / study guides for a course
- Open a note, preview it, and mark it helpful (updates impact)

## Tech

Static SPA — no build step.

| Piece | Role |
| --- | --- |
| `index.html` + `index.js` | App shell and routing via query params |
| `components/` | Page and feature modules |
| `data.json` | Seed courses, books, notes, and demo user |
| `styles.css` | BC maroon / gold UI |
| `localStorage` | Posts, waitlist, notifications, impact, uploaded files |

## Run locally

```bash
cd CourseShelf
python3 -m http.server 8080
```

Open http://localhost:8080

Use a local server (not `file://`) so ES modules and `fetch` for `data.json` work.
