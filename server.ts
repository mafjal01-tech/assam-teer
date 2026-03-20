import express from 'express';
// import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const mimeType = allowedTypes.test(file.mimetype);
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (mimeType && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed'));
  }
});

// Initialize Database
const dbPath = process.env.NETLIFY ? path.join(process.cwd(), 'teer.db') : 'teer.db';
const db = new Database(dbPath, { verbose: console.log });
db.pragma('journal_mode = WAL');

// Setup Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE NOT NULL,
    fr_result TEXT,
    sr_result TEXT,
    status TEXT DEFAULT 'Waiting'
  );

  CREATE TABLE IF NOT EXISTS common_numbers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT UNIQUE NOT NULL,
    house TEXT,
    ending TEXT,
    direct TEXT,
    dream TEXT
  );

  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    publish_date TEXT NOT NULL,
    seo_title TEXT,
    seo_description TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed random results for the last 30 days if table is empty
const resultsCount = db.prepare('SELECT COUNT(*) as count FROM results').get() as any;
if (resultsCount.count === 0) {
  const insertStmt = db.prepare('INSERT INTO results (date, fr_result, sr_result, status) VALUES (?, ?, ?, ?)');
  const today = new Date();
  for (let i = 1; i <= 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Generate random 2-digit numbers (00-99)
    const fr = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    const sr = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    
    insertStmt.run(dateStr, fr, sr, 'Declared');
  }
}

// Seed random common numbers for the last 30 days if table is empty
const commonCount = db.prepare('SELECT COUNT(*) as count FROM common_numbers').get() as any;
if (commonCount.count === 0) {
  const insertStmt = db.prepare('INSERT INTO common_numbers (date, house, ending, direct, dream) VALUES (?, ?, ?, ?, ?)');
  const today = new Date();
  for (let i = 1; i <= 30; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Generate random values
    const house = Math.floor(Math.random() * 10).toString() + ', ' + Math.floor(Math.random() * 10).toString();
    const ending = Math.floor(Math.random() * 10).toString() + ', ' + Math.floor(Math.random() * 10).toString();
    const direct = Math.floor(Math.random() * 100).toString().padStart(2, '0') + ', ' + Math.floor(Math.random() * 100).toString().padStart(2, '0');
    const dream = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    
    insertStmt.run(dateStr, house, ending, direct, dream);
  }
}

// Seed Admin User if not exists
const adminExists = db.prepare('SELECT * FROM users WHERE username = ?').get('admin');
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run('admin', hash);
}

// Authentication Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.status(401).json({ error: 'Unauthorized' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
};

// --- API Routes ---

// Auth
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

  if (user && bcrypt.compareSync(password, user.password_hash)) {
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.put('/api/auth/credentials', authenticateToken, (req: any, res: any) => {
  const { currentPassword, newUsername, newPassword } = req.body;
  const userId = req.user.id;

  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect current password' });
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (newUsername && newUsername !== user.username) {
      // Check if new username is already taken
      const existingUser = db.prepare('SELECT * FROM users WHERE username = ?').get(newUsername);
      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
      updates.push('username = ?');
      params.push(newUsername);
    }

    if (newPassword) {
      const hash = bcrypt.hashSync(newPassword, 10);
      updates.push('password_hash = ?');
      params.push(hash);
    }

    if (updates.length > 0) {
      params.push(userId);
      db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Results
app.get('/api/results', (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
  
  const results = db.prepare('SELECT * FROM results WHERE date >= ? ORDER BY date DESC').all(dateStr);
  res.json(results);
});

app.get('/api/results/today', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const result = db.prepare('SELECT * FROM results WHERE date = ?').get(today);
  res.json(result || { date: today, fr_result: '', sr_result: '', status: 'Waiting' });
});

app.post('/api/results', authenticateToken, (req, res) => {
  const { date, fr_result, sr_result, status } = req.body;
  try {
    const stmt = db.prepare('INSERT OR REPLACE INTO results (date, fr_result, sr_result, status) VALUES (?, ?, ?, ?)');
    stmt.run(date, fr_result, sr_result, status || 'Waiting');
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/results/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM results WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Common Numbers
app.get('/api/common-numbers', (req, res) => {
  const oneDayAgo = new Date();
  oneDayAgo.setDate(oneDayAgo.getDate() - 1);
  const dateStr = oneDayAgo.toISOString().split('T')[0];
  
  const numbers = db.prepare('SELECT * FROM common_numbers WHERE date >= ? ORDER BY date DESC').all(dateStr);
  res.json(numbers);
});

app.get('/api/common-numbers/today', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const numbers = db.prepare('SELECT * FROM common_numbers WHERE date = ?').get(today);
  res.json(numbers || { date: today, house: '', ending: '', direct: '', dream: '' });
});

app.post('/api/common-numbers', authenticateToken, (req, res) => {
  const { date, house, ending, direct, dream } = req.body;
  try {
    const stmt = db.prepare('INSERT OR REPLACE INTO common_numbers (date, house, ending, direct, dream) VALUES (?, ?, ?, ?, ?)');
    stmt.run(date, house, ending, direct, dream);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Posts
app.get('/api/posts', (req, res) => {
  const posts = db.prepare('SELECT * FROM posts ORDER BY publish_date DESC').all();
  res.json(posts);
});

app.get('/api/posts/:slug', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE slug = ?').get(req.params.slug);
  if (post) {
    res.json(post);
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

app.post('/api/posts', authenticateToken, (req, res) => {
  const { title, slug, content, image_url, publish_date, seo_title, seo_description } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO posts (title, slug, content, image_url, publish_date, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?, ?)');
    stmt.run(title, slug, content, image_url, publish_date, seo_title, seo_description);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/posts/:id', authenticateToken, (req, res) => {
  const { title, slug, content, image_url, publish_date, seo_title, seo_description } = req.body;
  try {
    const stmt = db.prepare('UPDATE posts SET title = ?, slug = ?, content = ?, image_url = ?, publish_date = ?, seo_title = ?, seo_description = ? WHERE id = ?');
    stmt.run(title, slug, content, image_url, publish_date, seo_title, seo_description, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/posts/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Upload
app.post('/api/upload', authenticateToken, upload.single('file'), (req: any, res) => {
  if (process.env.NETLIFY) {
    return res.status(400).json({ error: 'File uploads are not supported on Netlify. Please use an external storage service.' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// Settings
app.get('/api/settings', (req, res) => {
  const settings = db.prepare('SELECT * FROM settings').all() as any[];
  const settingsMap = settings.reduce((acc, curr) => ({ ...acc, [curr.key]: curr.value }), {}) as any;
  
  // Force permanent logo and banner
  settingsMap.logoUrl = '/logo.png';
  settingsMap.bannerUrl = '/banner.png';
  
  res.json(settingsMap);
});

app.post('/api/settings', authenticateToken, (req, res) => {
  const settings = req.body;
  try {
    const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    const insertMany = db.transaction((settingsObj) => {
      for (const [key, value] of Object.entries(settingsObj)) {
        // Prevent updating permanent logo and banner
        if (key === 'logoUrl' || key === 'bannerUrl') continue;
        stmt.run(key, String(value));
      }
    });
    insertMany(settings);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Dashboard Stats
app.get('/api/stats', authenticateToken, (req, res) => {
  const totalResults = db.prepare('SELECT COUNT(*) as count FROM results').get() as any;
  const latestResult = db.prepare('SELECT date FROM results ORDER BY date DESC LIMIT 1').get() as any;
  
  res.json({
    totalResults: totalResults.count,
    latestResultDate: latestResult ? latestResult.date : 'N/A'
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production' && !process.env.NETLIFY) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;

if (process.env.NODE_ENV !== 'test' && !process.env.NETLIFY) {
  startServer();
}
