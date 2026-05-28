# Gayanm Shorts

A YouTube Shorts / Instagram Reels style video web app with an admin dashboard.

## Features
- Vertical swipe feed (swipe up/down to change video) with scroll-snap
- Single click on a video = play / pause (with animated flash icon)
- Auto-play of the centered video, auto-pause of others
- "Gayanm Shorts" brand tag — top-left
- Video title — bottom-left
- Like + Comment buttons — bottom-right (likes persist, comments stored on server)
- Admin dashboard (/dashboard.html) to upload videos with a title, see stats, and delete

## Run
```bash
npm install
npm start          # or: node server.js
```
Open http://localhost:3000  (feed)
Open http://localhost:3000/dashboard.html  (upload dashboard)

## How it stores data
- Videos are saved to /uploads
- Metadata (title, likes, comments) is saved to /data/videos.json
No database needed. For production, swap the JSON file for a real DB.
