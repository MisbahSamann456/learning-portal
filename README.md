# Marginalia — Learning Portal

A MERN video learning portal with multi-bookmark support and a screenshot-deterrence layer, built for the GVCC assignment.

**Live demo:** _add your deployed link here_
**Video walkthrough:** _add your screen recording link here_

---

## 1. Stack

- **Frontend:** React 18 + Vite, React Router, plain CSS (custom design system, no UI kit)
- **Backend:** Node.js + Express, JWT auth, bcrypt password hashing
- **Database:** MongoDB (Atlas or local) via Mongoose

## 2. Project structure

```
learning-portal/
  backend/
    config/db.js          MongoDB connection
    models/                User, Video, Bookmark, Progress
    middleware/auth.js     JWT verification
    routes/                auth, videos, bookmarks, progress
    server.js
  frontend/
    src/
      api/client.js        single fetch wrapper for all API calls
      context/AuthContext.jsx
      components/          Navbar, VideoCard, BookmarkRail, ProtectedVideoPlayer
      pages/                Login, Signup, Dashboard, Watch
```

## 3. Local setup

### Backend
```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm run dev                # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

The dashboard auto-seeds 3 sample videos on first load (`POST /api/videos/seed`) so you have something to click into immediately — replace these with real content by inserting documents into the `videos` collection (title, description, url, thumbnail, durationSeconds, category).

## 4. How the bookmark feature works

- Each bookmark stores `user`, `video`, optional `name`, and `timestamp` (seconds) — see `models/Bookmark.js`.
- A student can create unlimited bookmarks per video; clicking one calls `video.currentTime = timestamp` and resumes playback from there (`Watch.jsx → seekTo`).
- Bookmarks render two ways simultaneously:
  1. **List panel** — sortable, renamable, deletable.
  2. **Bookmark rail** — a horizontal ruler beneath the player where each bookmark is a pinned tab positioned proportionally along the video's duration (like a sticky tab on a book's edge). This is the one deliberately distinctive UI element in the app — hover to preview the name/timestamp, click to jump.
- Watch progress (`models/Progress.js`) is saved every ~5 seconds so "Continue Watching" on the dashboard resumes from the last position too — separate from manual bookmarks.

## 5. Screenshot protection — approach and honest limitations

There is **no fully reliable way to block screenshots or screen recording from a web page.** The OS controls the screen buffer, not the browser. Any claim otherwise is marketing. What's implemented here is layered deterrence, documented per the assignment's own note about platform limitations:

| Mechanism | What it does | What it can't do |
|---|---|---|
| Focus/visibility listeners | Pauses video + shows overlay the instant the tab or window loses focus (catches the moment a screenshot tool or OBS is invoked, since most steal focus) | Won't catch a second phone camera pointed at the screen, or OS screenshot tools that don't steal focus |
| `PrintScreen` keydown listener | Pauses playback and clears clipboard on Windows | Doesn't fire for macOS `Cmd+Shift+3/4/5`, or any OS-level/hardware capture |
| `onContextMenu` disabled, `controlsList="nodownload"`, `disablePictureInPicture`, `draggable=false` | Removes the easy download/save-video-as paths in the UI | A determined user can still use browser devtools to grab the network request |
| Moving semi-transparent watermark (name + email) | Any frame that *is* captured is traceable back to the account, discouraging redistribution | Doesn't prevent the capture itself |
| `user-select: none` on the player | Stops text/frame selection tricks | Cosmetic only |

If this were a real product with a real threat model, the actual fix is **server-side**: signed, short-lived, per-user HLS streams (not raw `.mp4` URLs) via something like Mux or AWS MediaConvert, which at least prevents easy redistribution of the source file even though on-screen capture is still physically unstoppable. That's flagged here as the "if I had more time" answer — worth saying explicitly in your submission notes, since it shows you understand *why* the naive approach is bounded.

## 6. Deployment

- **Frontend:** Vercel or Netlify. Set `VITE_API_URL` to your deployed backend's `/api` URL.
- **Backend:** Railway or Render. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend's deployed URL, for CORS) as environment variables.
- **Database:** MongoDB Atlas free tier — whitelist `0.0.0.0/0` for the deployment host, or the specific egress IP your host provides.

## 7. What's implemented vs. bonus

**Core (done):** video player, multi-bookmark create/view/resume, persistent storage via MongoDB, screenshot deterrence, JWT auth (signup/login), responsive layout.

**Bonus (done):** edit/delete bookmarks, bookmark names, continue-watching row, watch-progress bar on cards, auth.

**Bonus (not done — good next steps to mention in your submission):** admin panel to upload real videos instead of the seed script; per-bookmark notes (currently just a name field, easy to extend); recently-watched-videos as a distinct list from continue-watching.
