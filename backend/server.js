// =================================================================
//                      SERVER APLIKASI BERITA (VERSI FINAL LENGKAP)
// =================================================================

// --- 1. Impor Paket ---
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');

// --- 2. Inisialisasi & Konfigurasi Dasar ---
const app = express();
const PORT = 5000;
const dbPath = path.join(__dirname, 'db.json');
const JWT_SECRET = 'RAHASIA_SUPER_AMAN_INI_HARUS_DIGANTI_NANTI';

// --- 3. Middleware ---
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, 'public')));

// --- 4. Konfigurasi Upload Gambar (Multer) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public', 'images')),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'article-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// --- 5. Middleware Otentikasi ---
const checkAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Akses ditolak: Token tidak disediakan.' });
  }
  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Akses ditolak: Token tidak valid.' });
  }
};

const checkAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ message: 'Akses ditolak: Hanya untuk admin.' });
  }
};

// =================================================================
//                         6. RUTE-RUTE API
// =================================================================

// --- API Publik ---
app.get('/api/categories', (req, res) => {
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const categories = JSON.parse(data).categories;
    res.json(categories);
  });
});

app.get('/api/articles/featured', (req, res) => {
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const articles = JSON.parse(data).articles;
    const featuredArticle = articles.find(a => a.status === 'PUBLISHED' && a.is_featured === true);
    if (featuredArticle) {
      res.json(featuredArticle);
    } else {
      const latestArticle = articles.filter(a => a.status === 'PUBLISHED').sort((a, b) => new Date(b.published_at) - new Date(a.published_at))[0];
      res.json(latestArticle || null);
    }
  });
});

app.get('/api/articles', (req, res) => {
  const { category } = req.query;
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    let articles = JSON.parse(data).articles.filter(a => a.status === 'PUBLISHED');
    if (category) {
      articles = articles.filter(a => a.category === category);
    } else {
      articles = articles.filter(article => article.category !== 'Edukasi');
    }
    res.json(articles);
  });
});

app.get('/api/articles/:slug', (req, res) => {
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const article = JSON.parse(data).articles.find(p => p.slug === req.params.slug);
    if (article && article.status === 'PUBLISHED') {
      res.json(article);
    } else {
      res.status(404).json({ message: 'Artikel tidak ditemukan atau belum dipublikasikan.' });
    }
  });
});

// --- API Otentikasi (Registrasi & Login) ---
app.post('/api/auth/register', (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const db = JSON.parse(data);
    if (db.users.find(user => user.email === email)) return res.status(400).json({ message: 'Email sudah terdaftar.' });
    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = { id: (db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) : 0) + 1, fullName, email, password: hashedPassword, role: 'JURNALIS', isActive: false };
    db.users.push(newUser);
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal menyimpan pengguna.' });
      res.status(201).json({ message: 'Registrasi berhasil! Mohon tunggu persetujuan dari admin.' });
    });
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email dan password wajib diisi.' });
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    try {
      const db = JSON.parse(data);
      const user = db.users.find(u => u.email === email);

      // === LOGIKA YANG DIPERBAIKI ADA DI SINI ===
      // 1. Cek dulu apakah pengguna ada
      if (!user) {
        return res.status(401).json({ message: 'Kredensial tidak valid.' });
      }
      // 2. Baru bandingkan passwordnya
      const isPasswordCorrect = bcrypt.compareSync(password, user.password);
      if (!isPasswordCorrect) {
        return res.status(401).json({ message: 'Kredensial tidak valid.' });
      }
      // ===========================================

      if (!user.isActive) return res.status(403).json({ message: 'Akun Anda belum diaktifkan oleh admin.' });
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
      res.json({ message: 'Login berhasil!', token: token });
    } catch (error) {
      console.error('Login Error:', error);
      return res.status(500).json({ message: 'Terjadi kesalahan saat login.' });
    }
  });
});

// --- API Jurnalis (Butuh Login) ---
app.post('/api/upload-image', checkAuth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Tidak ada file yang diunggah.' });
  res.json({ url: `/public/images/${req.file.filename}` });
});

app.get('/api/my-articles', checkAuth, (req, res) => {
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const db = JSON.parse(data);
    const myArticles = db.articles.filter(article => article.author_id === req.user.id);
    res.json(myArticles);
  });
});

app.post('/api/articles', checkAuth, (req, res) => {
  const { title, content, category, featured_image_url, featured_image_position } = req.body;
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const db = JSON.parse(data);
    const newArticle = { id: (db.articles.length > 0 ? Math.max(...db.articles.map(a => a.id)) : 0) + 1, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(), title, content, featured_image_url: featured_image_url || '', featured_image_position: featured_image_position || 'center', category: category || "Umum", author_id: req.user.id, status: 'DRAFT', published_at: new Date().toISOString() };
    db.articles.push(newArticle);
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal menyimpan artikel.' });
      res.status(201).json(newArticle);
    });
  });
});

app.put('/api/articles/:id', checkAuth, (req, res) => {
  const articleId = parseInt(req.params.id);
  const { title, content, featured_image_position } = req.body;
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    let db = JSON.parse(data);
    const articleIndex = db.articles.findIndex(a => a.id === articleId);
    if (articleIndex === -1 || db.articles[articleIndex].author_id !== req.user.id) return res.status(404).json({ message: 'Artikel tidak ditemukan atau akses ditolak.' });
    db.articles[articleIndex].title = title || db.articles[articleIndex].title;
    db.articles[articleIndex].content = content || db.articles[articleIndex].content;
    db.articles[articleIndex].featured_image_position = featured_image_position || db.articles[articleIndex].featured_image_position;
    db.articles[articleIndex].slug = (title || db.articles[articleIndex].title).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal menyimpan pembaruan.' });
      res.json(db.articles[articleIndex]);
    });
  });
});

app.delete('/api/articles/:id', checkAuth, (req, res) => {
  const articleId = parseInt(req.params.id);
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    let db = JSON.parse(data);
    const articleIndex = db.articles.findIndex(a => a.id === articleId);
    if (articleIndex === -1 || db.articles[articleIndex].author_id !== req.user.id) return res.status(404).json({ message: 'Artikel tidak ditemukan atau akses ditolak.' });
    db.articles.splice(articleIndex, 1);
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal memperbarui database.' });
      res.json({ message: 'Artikel berhasil dihapus.' });
    });
  });
});

// --- API Admin ---
app.get('/api/admin/users', checkAuth, checkAdmin, (req, res) => {
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const users = JSON.parse(data).users.map(user => { const { password, ...safeUser } = user; return safeUser; });
    res.json(users);
  });
});

app.delete('/api/admin/users/:id', checkAuth, checkAdmin, (req, res) => {
    const userIdToDelete = parseInt(req.params.id);
    if (userIdToDelete === req.user.id) return res.status(400).json({ message: 'Admin tidak dapat menghapus akunnya sendiri.' });
    fs.readFile(dbPath, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ message: 'Error database.' });
        let db = JSON.parse(data);
        const initialUserCount = db.users.length;
        db.users = db.users.filter(user => user.id !== userIdToDelete);
        if (db.users.length === initialUserCount) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
        fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
            if (err) return res.status(500).json({ message: 'Gagal memperbarui database.' });
            res.json({ message: 'Pengguna berhasil dihapus.' });
        });
    });
});

app.put('/api/admin/users/:id/status', checkAuth, checkAdmin, (req, res) => {
  const userId = parseInt(req.params.id);
  const { isActive } = req.body;
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    let db = JSON.parse(data);
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex === -1) return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    db.users[userIndex].isActive = isActive;
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal memperbarui pengguna.' });
      res.json(db.users[userIndex]);
    });
  });
});

app.get('/api/admin/articles', checkAuth, checkAdmin, (req, res) => {
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    const db = JSON.parse(data);
    const articlesWithAuthors = db.articles.map(article => {
      const author = db.users.find(user => user.id === article.author_id);
      return { ...article, author_name: author ? author.fullName : 'Tidak Diketahui' };
    });
    res.json(articlesWithAuthors);
  });
});

app.put('/api/admin/articles/:id/status', checkAuth, checkAdmin, (req, res) => {
  const articleId = parseInt(req.params.id);
  const { status } = req.body;
  if (!status) return res.status(400).json({ message: 'Status wajib diisi.' });
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    let db = JSON.parse(data);
    const articleIndex = db.articles.findIndex(a => a.id === articleId);
    if (articleIndex === -1) return res.status(404).json({ message: 'Artikel tidak ditemukan.' });
    db.articles[articleIndex].status = status;
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal memperbarui status.' });
      res.json(db.articles[articleIndex]);
    });
  });
});

app.put('/api/admin/articles/:id/feature', checkAuth, checkAdmin, (req, res) => {
  const articleId = parseInt(req.params.id);
  fs.readFile(dbPath, 'utf8', (err, data) => {
    if (err) return res.status(500).json({ message: 'Error database.' });
    let db = JSON.parse(data);
    db.articles.forEach(article => article.is_featured = false);
    const articleIndex = db.articles.findIndex(a => a.id === articleId);
    if (articleIndex !== -1) {
      db.articles[articleIndex].is_featured = true;
    }
    fs.writeFile(dbPath, JSON.stringify(db, null, 2), (err) => {
      if (err) return res.status(500).json({ message: 'Gagal memperbarui.' });
      res.json({ message: 'Artikel berhasil dijadikan unggulan.' });
    });
  });
});

// =================================================================
//                         7. MENJALANKAN SERVER
// =================================================================
app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});
