const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const pool = require("./config/db");
const { verifyAdminToken, JWT_SECRET } = require("./middleware/adminAuth");

const app = express();
const PORT = Number(process.env.PORT || 5001);
const RAZORPAY_URL =
  process.env.RAZORPAY_PAYMENT_PAGE_URL ||
  "https://pages.razorpay.com/pl_HrPIKU6meXQiMP/view";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@besindore.org")
  .trim()
  .toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ChangeMe@2026";

const UPLOAD_DIR = path.resolve(
  __dirname,
  "../frontend/public/images/uploads"
);
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function toSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function deleteUploadedFileIfLocal(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return;
  const prefix = "/images/uploads/";
  if (!imageUrl.startsWith(prefix)) return;
  const filename = path.basename(imageUrl);
  const fullPath = path.join(UPLOAD_DIR, filename);
  if (fullPath.startsWith(UPLOAD_DIR) && fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    const safeName = toSlug(path.basename(file.originalname, ext)) || "photo";
    cb(
      null,
      `${Date.now()}-${Math.floor(Math.random() * 10000)}-${safeName}${ext}`
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 30 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowed.test(file.mimetype);
    if (extOk && mimeOk) return cb(null, true);
    cb(new Error("Only JPG, JPEG, PNG, and WebP images are allowed."));
  },
});

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOAD_DIR));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// Health Check
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      success: true,
      service: "besindore-backend",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(500).json({
      success: false,
      service: "besindore-backend",
      database: "disconnected",
    });
  }
});

// ==========================================
// ADMIN AUTH & DASHBOARD ENDPOINTS
// ==========================================

app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  if (
    String(email).trim().toLowerCase() !== ADMIN_EMAIL ||
    String(password) !== ADMIN_PASSWORD
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid admin credentials.",
    });
  }

  const token = jwt.sign(
    { email: ADMIN_EMAIL, role: "admin" },
    JWT_SECRET,
    { expiresIn: "12h" }
  );

  return res.json({
    success: true,
    token,
    admin: { email: ADMIN_EMAIL, role: "admin" },
  });
});

app.get("/api/admin/overview", verifyAdminToken, async (_req, res) => {
  try {
    const [[causeCount]] = await pool.query("SELECT COUNT(*) AS total FROM causes");
    const [[albumCount]] = await pool.query("SELECT COUNT(*) AS total FROM event_albums");
    const [[photoCount]] = await pool.query("SELECT COUNT(*) AS total FROM gallery_photos");
    const [[newsCount]] = await pool.query("SELECT COUNT(*) AS total FROM news_posts");

    const [recentDonations] = await pool.query(
      `SELECT id, donor_name, donor_email, donor_phone, cause_slug, frequency, amount, currency, status, created_at
       FROM donations ORDER BY id DESC LIMIT 20`
    );

    const [recentInquiries] = await pool.query(
      `SELECT id, inquiry_type, full_name, email, phone, message, created_at
       FROM inquiries ORDER BY id DESC LIMIT 20`
    );

    res.json({
      success: true,
      stats: {
        causes: Number(causeCount.total || 0),
        albums: Number(albumCount.total || 0),
        photos: Number(photoCount.total || 0),
        news: Number(newsCount.total || 0),
      },
      donations: recentDonations,
      inquiries: recentInquiries,
    });
  } catch (error) {
    console.error("Admin overview error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load admin overview.",
    });
  }
});

// Admin: Create Cause
app.post("/api/admin/causes", verifyAdminToken, async (req, res) => {
  try {
    const {
      title,
      category,
      short_summary,
      description,
      image_url,
      goal_amount = 0,
      raised_amount = 0,
      is_featured = 1,
    } = req.body || {};

    if (!title || !category || !short_summary) {
      return res.status(400).json({
        success: false,
        message: "Title, category, and short summary are required.",
      });
    }

    const baseSlug = toSlug(title) || `cause-${Date.now()}`;
    const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const [result] = await pool.query(
      `INSERT INTO causes
        (title, slug, category, short_summary, description, image_url, goal_amount, raised_amount, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(title).trim(),
        slug,
        String(category).trim(),
        String(short_summary).trim(),
        description ? String(description).trim() : String(short_summary).trim(),
        image_url ? String(image_url).trim() : "/images/cause-education.jpg",
        Number(goal_amount) || 0,
        Number(raised_amount) || 0,
        is_featured ? 1 : 0,
      ]
    );

    res.status(201).json({ success: true, id: result.insertId, slug });
  } catch (error) {
    console.error("Create cause error:", error.message);
    res.status(500).json({ success: false, message: "Failed to create cause." });
  }
});

// Admin: Delete Cause
app.delete("/api/admin/causes/:id", verifyAdminToken, async (req, res) => {
  try {
    await pool.query("DELETE FROM causes WHERE id = ?", [Number(req.params.id)]);
    res.json({ success: true });
  } catch (error) {
    console.error("Delete cause error:", error.message);
    res.status(500).json({ success: false, message: "Failed to delete cause." });
  }
});

// Admin: Create Event Album
app.post("/api/admin/albums", verifyAdminToken, async (req, res) => {
  try {
    const { event_year, title, description, cover_image_url } = req.body || {};
    const yearNum = Number(event_year);
    if (!yearNum || !title) {
      return res.status(400).json({
        success: false,
        message: "Event year and album title are required.",
      });
    }

    const baseSlug = toSlug(`${yearNum}-${title}`) || `album-${Date.now()}`;
    const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const [result] = await pool.query(
      `INSERT INTO event_albums (event_year, title, slug, description, cover_image_url)
       VALUES (?, ?, ?, ?, ?)`,
      [
        yearNum,
        String(title).trim(),
        slug,
        description ? String(description).trim() : null,
        cover_image_url ? String(cover_image_url).trim() : "/images/gallery-1.jpg",
      ]
    );

    res.status(201).json({ success: true, id: result.insertId, slug });
  } catch (error) {
    console.error("Create album error:", error.message);
    res.status(500).json({ success: false, message: "Failed to create album." });
  }
});

// Admin: Delete Event Album (and its photos + uploaded local files)
app.delete("/api/admin/albums/:id", verifyAdminToken, async (req, res) => {
  try {
    const albumId = Number(req.params.id);
    if (!albumId) {
      return res.status(400).json({ success: false, message: "Invalid album ID." });
    }

    const [photos] = await pool.query(
      "SELECT image_url FROM gallery_photos WHERE album_id = ?",
      [albumId]
    );
    const [albums] = await pool.query(
      "SELECT cover_image_url FROM event_albums WHERE id = ?",
      [albumId]
    );

    await pool.query("DELETE FROM gallery_photos WHERE album_id = ?", [albumId]);
    await pool.query("DELETE FROM event_albums WHERE id = ?", [albumId]);

    for (const p of photos) {
      deleteUploadedFileIfLocal(p.image_url);
    }
    if (albums[0]?.cover_image_url) {
      deleteUploadedFileIfLocal(albums[0].cover_image_url);
    }

    res.json({ success: true, message: "Album and its photos deleted." });
  } catch (error) {
    console.error("Delete album error:", error.message);
    res.status(500).json({ success: false, message: "Failed to delete album." });
  }
});

// Admin: Single Photo by URL/Path
app.post("/api/admin/photos", verifyAdminToken, async (req, res) => {
  try {
    const { album_id, image_url, caption, sort_order = 0 } = req.body || {};
    if (!album_id || !image_url) {
      return res.status(400).json({
        success: false,
        message: "Album and image URL/path are required.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO gallery_photos (album_id, image_url, caption, sort_order)
       VALUES (?, ?, ?, ?)`,
      [
        Number(album_id),
        String(image_url).trim(),
        caption ? String(caption).trim() : null,
        Number(sort_order) || 0,
      ]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (error) {
    console.error("Add photo error:", error.message);
    res.status(500).json({ success: false, message: "Failed to add photo." });
  }
});

// Admin: Bulk Upload Multiple Photos (up to 30 at once)
app.post(
  "/api/admin/photos/bulk-upload",
  verifyAdminToken,
  upload.array("photos", 30),
  async (req, res) => {
    try {
      const albumId = Number(req.body.album_id);
      const captionPrefix = String(req.body.caption_prefix || "").trim();
      const files = req.files || [];

      if (!albumId) {
        return res.status(400).json({
          success: false,
          message: "Please select an event album.",
        });
      }

      if (!Array.isArray(files) || files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one image file.",
        });
      }

      const inserted = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const publicPath = `/images/uploads/${file.filename}`;
        const defaultCaption = captionPrefix
          ? `${captionPrefix} #${i + 1}`
          : path.basename(file.originalname, path.extname(file.originalname));

        const [result] = await pool.query(
          `INSERT INTO gallery_photos (album_id, image_url, caption, sort_order)
           VALUES (?, ?, ?, ?)`,
          [albumId, publicPath, defaultCaption, i]
        );
        inserted.push({
          id: result.insertId,
          image_url: publicPath,
          caption: defaultCaption,
        });
      }

      res.status(201).json({
        success: true,
        count: inserted.length,
        data: inserted,
        message: `${inserted.length} photo(s) uploaded successfully.`,
      });
    } catch (error) {
      console.error("Bulk upload error:", error.message);
      res.status(500).json({
        success: false,
        message: error.message || "Bulk photo upload failed.",
      });
    }
  }
);

// Admin: Delete Photo (and uploaded local file)
app.delete("/api/admin/photos/:id", verifyAdminToken, async (req, res) => {
  try {
    const photoId = Number(req.params.id);
    const [rows] = await pool.query(
      "SELECT image_url FROM gallery_photos WHERE id = ?",
      [photoId]
    );
    await pool.query("DELETE FROM gallery_photos WHERE id = ?", [photoId]);
    if (rows[0]?.image_url) {
      deleteUploadedFileIfLocal(rows[0].image_url);
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Delete photo error:", error.message);
    res.status(500).json({ success: false, message: "Failed to delete photo." });
  }
});

// Admin: Create News Post
app.post("/api/admin/news", verifyAdminToken, async (req, res) => {
  try {
    const { title, excerpt, content, image_url, published_at } = req.body || {};
    if (!title || !excerpt) {
      return res.status(400).json({
        success: false,
        message: "News title and excerpt are required.",
      });
    }

    const baseSlug = toSlug(title) || `news-${Date.now()}`;
    const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
    const pubDate =
      published_at && /^\d{4}-\d{2}-\d{2}$/.test(String(published_at))
        ? String(published_at)
        : new Date().toISOString().slice(0, 10);

    const [result] = await pool.query(
      `INSERT INTO news_posts (title, slug, excerpt, content, image_url, published_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        String(title).trim(),
        slug,
        String(excerpt).trim(),
        content ? String(content).trim() : String(excerpt).trim(),
        image_url ? String(image_url).trim() : null,
        pubDate,
      ]
    );

    res.status(201).json({ success: true, id: result.insertId, slug });
  } catch (error) {
    console.error("Create news error:", error.message);
    res.status(500).json({ success: false, message: "Failed to publish news." });
  }
});

// Admin: Update About & SEO Site Settings
app.post("/api/admin/site-settings", verifyAdminToken, async (req, res) => {
  try {
    const entries = Object.entries(req.body || {});
    if (entries.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No settings provided.",
      });
    }

    for (const [key, value] of entries) {
      await pool.query(
        `INSERT INTO site_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [String(key).trim(), String(value ?? "").trim()]
      );
    }

    res.json({ success: true, message: "Site settings updated." });
  } catch (error) {
    console.error("Error updating site settings:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to update site settings.",
    });
  }
});

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

app.get("/api/site-settings", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT setting_key, setting_value FROM site_settings"
    );
    const settings = rows.reduce((acc, row) => {
      acc[row.setting_key] = row.setting_value;
      return acc;
    }, {});
    res.json({ success: true, data: settings });
  } catch (error) {
    console.error("Error fetching site settings:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to load site settings.",
    });
  }
});

app.get("/api/causes", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, slug, category, short_summary, description, image_url, goal_amount, raised_amount, is_featured FROM causes ORDER BY id ASC"
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Error fetching causes:", error.message);
    res.status(500).json({ success: false, message: "Failed to load causes." });
  }
});

app.get("/api/gallery", async (req, res) => {
  try {
    const yearFilter = req.query.year ? Number(req.query.year) : null;
    const albumQuery = yearFilter
      ? "SELECT * FROM event_albums WHERE event_year = ? ORDER BY event_year DESC, id DESC"
      : "SELECT * FROM event_albums ORDER BY event_year DESC, id DESC";
    const [albums] = yearFilter
      ? await pool.query(albumQuery, [yearFilter])
      : await pool.query(albumQuery);

    const [photos] = await pool.query(
      "SELECT id, album_id, image_url, caption, sort_order FROM gallery_photos ORDER BY sort_order ASC, id ASC"
    );

    const photosByAlbum = photos.reduce((acc, photo) => {
      if (!acc[photo.album_id]) acc[photo.album_id] = [];
      acc[photo.album_id].push(photo);
      return acc;
    }, {});

    const data = albums.map((album) => ({
      ...album,
      photos: photosByAlbum[album.id] || [],
    }));

    res.json({ success: true, data });
  } catch (error) {
    console.error("Error fetching gallery:", error.message);
    res.status(500).json({ success: false, message: "Failed to load gallery." });
  }
});

app.get("/api/news", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, slug, excerpt, content, image_url, published_at FROM news_posts ORDER BY published_at DESC, id DESC"
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Error fetching news:", error.message);
    res.status(500).json({ success: false, message: "Failed to load news." });
  }
});

app.post("/api/donations/initiate", async (req, res) => {
  try {
    const {
      donor_name,
      donor_email,
      donor_phone,
      cause_slug,
      frequency = "one_time",
      amount,
    } = req.body;

    const numericAmount = Number(amount);
    if (
      !donor_name ||
      !donor_email ||
      !donor_phone ||
      !Number.isFinite(numericAmount) ||
      numericAmount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid donor name, email, phone, and donation amount.",
      });
    }

    const safeFrequency = frequency === "monthly" ? "monthly" : "one_time";

    const [result] = await pool.query(
      `INSERT INTO donations
        (donor_name, donor_email, donor_phone, cause_slug, frequency, amount, currency, razorpay_link, status)
       VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, 'initiated')`,
      [
        String(donor_name).trim(),
        String(donor_email).trim(),
        String(donor_phone).trim(),
        cause_slug ? String(cause_slug).trim() : null,
        safeFrequency,
        numericAmount.toFixed(2),
        RAZORPAY_URL,
      ]
    );

    res.status(201).json({
      success: true,
      donation_id: result.insertId,
      razorpay_url: RAZORPAY_URL,
      message: "Donation record created. Redirecting to Razorpay.",
    });
  } catch (error) {
    console.error("Donation initiate error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to initiate donation.",
    });
  }
});

app.post("/api/inquiries", async (req, res) => {
  try {
    const { inquiry_type = "contact", full_name, email, phone, message } = req.body;

    if (!full_name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required.",
      });
    }

    const safeType = inquiry_type === "volunteer" ? "volunteer" : "contact";

    const [result] = await pool.query(
      `INSERT INTO inquiries (inquiry_type, full_name, email, phone, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        safeType,
        String(full_name).trim(),
        String(email).trim(),
        phone ? String(phone).trim() : null,
        String(message).trim(),
      ]
    );

    res.status(201).json({
      success: true,
      inquiry_id: result.insertId,
      message: "Thank you for reaching out to Buniyad Educational Society.",
    });
  } catch (error) {
    console.error("Inquiry submit error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to submit inquiry.",
    });
  }
});

app.use((err, _req, res, _next) => {
  if (err && err.message) {
    return res.status(400).json({ success: false, message: err.message });
  }
  return res.status(500).json({ success: false, message: "Server error." });
});

app.listen(PORT, () => {
  console.log(`Buniyad API server running on http://localhost:${PORT}`);
});