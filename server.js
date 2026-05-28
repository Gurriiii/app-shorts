const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DATA_FILE = path.join(__dirname, 'data', 'videos.json');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(path.dirname(DATA_FILE))) fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR));

// ---- data helpers ----
const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeData = (d) => fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2));

// ---- multer storage ----
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safe = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, safe);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Only video files are allowed'));
  }
});

// ---- API: list videos ----
app.get('/api/videos', (req, res) => {
  res.json(readData().reverse()); // newest first
});

// ---- API: upload video ----
app.post('/api/upload', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No video uploaded' });
  const data = readData();
  const video = {
    id: Date.now().toString(),
    title: (req.body.title || 'Untitled').trim(),
    url: '/uploads/' + req.file.filename,
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString()
  };
  data.push(video);
  writeData(data);
  res.json(video);
});

// ---- API: like a video ----
app.post('/api/videos/:id/like', (req, res) => {
  const data = readData();
  const v = data.find(x => x.id === req.params.id);
  if (!v) return res.status(404).json({ error: 'Not found' });
  // toggle based on body
  if (req.body.unlike) v.likes = Math.max(0, v.likes - 1);
  else v.likes += 1;
  writeData(data);
  res.json({ likes: v.likes });
});

// ---- API: add comment ----
app.post('/api/videos/:id/comment', (req, res) => {
  const data = readData();
  const v = data.find(x => x.id === req.params.id);
  if (!v) return res.status(404).json({ error: 'Not found' });
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Empty comment' });
  const comment = { id: Date.now().toString(), text, at: new Date().toISOString() };
  v.comments.push(comment);
  writeData(data);
  res.json(comment);
});

// ---- API: delete video (dashboard) ----
app.delete('/api/videos/:id', (req, res) => {
  let data = readData();
  const v = data.find(x => x.id === req.params.id);
  if (v) {
    const fp = path.join(__dirname, v.url);
    if (fs.existsSync(fp)) { try { fs.unlinkSync(fp); } catch (e) {} }
  }
  data = data.filter(x => x.id !== req.params.id);
  writeData(data);
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message });
});

app.listen(PORT, () => console.log(`Gayanm Shorts running on http://localhost:${PORT}`));
