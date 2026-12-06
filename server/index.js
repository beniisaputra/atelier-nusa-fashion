require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;
const ADMIN_PASSKEY = process.env.ADMIN_SECRET_KEY || "AtelierNusa#2026!Kuat";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ==========================================
// 1. KEAMANAN RATE LIMITER (ANTI SPAM & BRUTE FORCE)
// ==========================================
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 5,
  message: {
    success: false,
    message: "Terlalu banyak percobaan login gagal. Coba lagi dalam 15 menit.",
  },
});

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 menit
  max: 5,
  message: {
    success: false,
    message:
      "Terlalu banyak pengiriman pesanan dalam waktu singkat. Silakan tunggu beberapa menit.",
  },
});

// ==========================================
// 2. KEAMANAN UPLOAD GAMBAR (HANYA IMAGE & MAX 3MB)
// ==========================================
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(
      null,
      "fashion-" + Date.now() + "-" + Math.round(Math.random() * 1e4) + ext,
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extOk = allowedTypes.test(
      path.extname(file.originalname).toLowerCase(),
    );
    const mimeOk = allowedTypes.test(file.mimetype);
    if (extOk && mimeOk) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Hanya file gambar (JPG, PNG, WEBP) maksimal 3MB yang diizinkan!",
        ),
      );
    }
  },
});

// ==========================================
// 3. KONEKSI MYSQL & INISIALISASI DATABASE
// ==========================================
const dbInit = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
});

let db;

dbInit.query("CREATE DATABASE IF NOT EXISTS db_fashion_store", (err) => {
  if (err) {
    console.error(
      "Gagal membuat database MySQL (Pastikan Laragon MySQL aktif):",
      err.message,
    );
    return;
  }
  dbInit.end();

  db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "db_fashion_store",
    waitForConnections: true,
    connectionLimit: 10,
  });

  initTables();
});

function initTables() {
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      category VARCHAR(50) NOT NULL,
      price INT NOT NULL,
      original_price INT DEFAULT NULL,
      badge VARCHAR(50) DEFAULT '',
      sizes VARCHAR(150) DEFAULT 'S,M,L,XL',
      colors VARCHAR(200) DEFAULT 'Sand Beige,Black',
      image TEXT NOT NULL,
      description TEXT,
      stock INT DEFAULT 12,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createOrdersTable = `
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_code VARCHAR(30) NOT NULL,
      customer_name VARCHAR(120) NOT NULL,
      customer_phone VARCHAR(40),
      customer_address TEXT,
      items_json LONGTEXT,
      total_amount INT NOT NULL,
      status VARCHAR(30) DEFAULT 'BARU',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createSettingsTable = `
    CREATE TABLE IF NOT EXISTS store_settings (
      id INT PRIMARY KEY DEFAULT 1,
      brand_name VARCHAR(100) DEFAULT 'ATELIER NUSA',
      tagline VARCHAR(150) DEFAULT 'Everyday Wear',
      promo_banner VARCHAR(255) DEFAULT 'Gratis Ongkir ke Seluruh Pulau Jawa untuk Pembelian Minimal Rp 350.000 • Garansi Tukar Ukuran 7 Hari',
      whatsapp_number VARCHAR(30) DEFAULT '6281234567890',
      bank_info VARCHAR(200) DEFAULT 'BCA 1234567890 a.n. Atelier Nusa Studio',
      store_city VARCHAR(100) DEFAULT 'Tasikmalaya, Jawa Barat'
    )
  `;

  db.query(createProductsTable, (err) => {
    if (err) return console.error("Gagal buat tabel products:", err.message);
    db.query("ALTER TABLE products ADD COLUMN stock INT DEFAULT 12", () => {});

    db.query("SELECT COUNT(*) AS total FROM products", (errCount, rows) => {
      if (!errCount && rows[0].total === 0) {
        const seedProducts = [
          [
            "Linen Oversized Shirt",
            "Atasan",
            185000,
            230000,
            "Best Seller",
            "S,M,L,XL",
            "Sand Beige,Olive,Broken White",
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
            "Kemeja linen premium berpotongan santai yang adem dipakai seharian untuk tampilan kasual maupun semi-formal.",
            4,
          ],
          [
            "High-Waist Pleated Trousers",
            "Bawahan",
            225000,
            null,
            "New Arrival",
            "S,M,L",
            "Espresso,Cream,Charcoal",
            "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80",
            "Celana bahan jatuh dengan lipatan depan rapi yang memberikan siluet jenjang dan nyaman bergerak.",
            10,
          ],
          [
            "Terracotta Midi Sundress",
            "Dress",
            265000,
            310000,
            "Promo",
            "S,M,L,XL",
            "Terracotta,Sage Green",
            "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
            "Midi dress berbahan katun rayon lembut dengan potongan A-line yang anggun dan ringan.",
            3,
          ],
          [
            "Structured Knit Cardigan",
            "Outerwear",
            245000,
            null,
            "Limited",
            "M,L,XL",
            "Oatmeal,Mocha",
            "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80",
            "Cardigan rajut halus dengan kancing tortoise shell, cocok untuk layering di cuaca sejuk maupun ruangan ber-AC.",
            8,
          ],
          [
            "Boxy Heavyweight Tee",
            "Atasan",
            129000,
            155000,
            "Best Seller",
            "S,M,L,XL",
            "Warm White,Taupe,Black",
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
            "Kaos katun combed 20s berpotongan boxy modern yang tebal, tidak menerawang, dan tahan lama.",
            15,
          ],
          [
            "Minimalist Leather Crossbody",
            "Aksesoris",
            210000,
            null,
            "New Arrival",
            "All Size",
            "Cognac Brown,Black",
            "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
            "Tas selempang minimalis berbahan vegan leather tekstur halus dengan kompartemen rapi untuk kebutuhan harian.",
            5,
          ],
        ];

        db.query(
          "INSERT INTO products (name, category, price, original_price, badge, sizes, colors, image, description, stock) VALUES ?",
          [seedProducts],
          () =>
            console.log("Database MySQL db_fashion_store siap & terlindungi."),
        );
      }
    });
  });

  db.query(createOrdersTable, (err) => {
    if (err) console.error("Gagal buat tabel orders:", err.message);
  });

  db.query(createSettingsTable, (err) => {
    if (!err) {
      db.query(`
        INSERT IGNORE INTO store_settings (id, brand_name, tagline, promo_banner, whatsapp_number, bank_info, store_city)
        VALUES (1, 'ATELIER NUSA', 'Everyday Wear', 'Gratis Ongkir ke Seluruh Pulau Jawa untuk Pembelian Minimal Rp 350.000 • Garansi Tukar Ukuran 7 Hari', '6281234567890', 'BCA 1234567890 a.n. Atelier Nusa Studio', 'Tasikmalaya, Jawa Barat')
      `);
    }
  });
}

function mapProductRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : null,
    badge: row.badge || "",
    sizes: String(row.sizes || "S,M,L,XL")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    colors: String(row.colors || "Sand Beige,Black")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean),
    image: row.image,
    description: row.description || "",
    stock:
      row.stock !== undefined && row.stock !== null ? Number(row.stock) : 12,
  };
}

function sanitizeText(str, maxLen = 150) {
  return String(str || "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

// ==========================================
// 4. PUBLIC API (KATALOG, SETTINGS & CHECKOUT AMAN)
// ==========================================
app.get("/", (req, res) => {
  res.send("Backend Fashion MySQL API aktif & terproteksi.");
});

app.get("/api/settings", (req, res) => {
  db.query("SELECT * FROM store_settings WHERE id = 1", (err, rows) => {
    if (err)
      return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows[0] });
  });
});

app.get("/api/products", (req, res) => {
  const { category, q } = req.query;
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  if (category && category !== "Semua") {
    sql += " AND LOWER(category) = LOWER(?)";
    params.push(sanitizeText(category, 50));
  }

  if (q && String(q).trim() !== "") {
    sql += " AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)";
    const kw = `%${sanitizeText(q, 80).toLowerCase()}%`;
    params.push(kw, kw);
  }

  sql += " ORDER BY id DESC";

  db.query(sql, params, (err, rows) => {
    if (err)
      return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, data: rows.map(mapProductRow) });
  });
});

app.post("/api/orders", orderLimiter, (req, res) => {
  const cleanName = sanitizeText(req.body.customerName, 100);
  const cleanPhone = String(req.body.customerPhone || "")
    .replace(/[^0-9+]/g, "")
    .slice(0, 20);
  const cleanAddress = sanitizeText(req.body.customerAddress, 300);
  const rawItems = Array.isArray(req.body.items) ? req.body.items : [];

  if (!cleanName || cleanName.length < 2 || rawItems.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Data penerima atau keranjang tidak valid.",
    });
  }

  const productIds = rawItems.map((i) => Number(i.id)).filter((id) => id > 0);
  if (productIds.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Produk tidak valid." });
  }

  db.query(
    "SELECT id, name, price, stock FROM products WHERE id IN (?)",
    [productIds],
    (err, dbProducts) => {
      if (err)
        return res.status(500).json({ success: false, message: err.message });

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      let verifiedTotal = 0;
      const verifiedItems = [];

      for (const item of rawItems) {
        const dbProd = productMap.get(Number(item.id));
        const qty = Math.max(1, Math.min(20, Number(item.qty) || 1));

        if (!dbProd) {
          return res.status(400).json({
            success: false,
            message: "Salah satu produk tidak ditemukan.",
          });
        }
        if (dbProd.stock < qty) {
          return res.status(400).json({
            success: false,
            message: `Stok "${dbProd.name}" tidak mencukupi (tersisa ${dbProd.stock} pcs).`,
          });
        }

        verifiedTotal += Number(dbProd.price) * qty;
        verifiedItems.push({
          id: dbProd.id,
          name: dbProd.name,
          price: Number(dbProd.price),
          selectedSize: sanitizeText(item.selectedSize, 20),
          selectedColor: sanitizeText(item.selectedColor, 40),
          qty,
        });
      }

      const orderCode = "FSH-" + Date.now().toString().slice(-5);
      const sql = `
      INSERT INTO orders (order_code, customer_name, customer_phone, customer_address, items_json, total_amount)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

      db.query(
        sql,
        [
          orderCode,
          cleanName,
          cleanPhone || "-",
          cleanAddress || "-",
          JSON.stringify(verifiedItems),
          verifiedTotal,
        ],
        (errInsert, result) => {
          if (errInsert)
            return res
              .status(500)
              .json({ success: false, message: errInsert.message });

          verifiedItems.forEach((vItem) => {
            db.query(
              "UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?",
              [vItem.qty, vItem.id],
            );
          });

          res.status(201).json({
            success: true,
            order: {
              id: orderCode,
              dbId: result.insertId,
              totalAmount: verifiedTotal,
            },
          });
        },
      );
    },
  );
});

// ==========================================
// 5. ADMIN API (TERLINDUNGI ENV & RATE LIMIT)
// ==========================================
function checkAdminKey(req, res, next) {
  const key = req.headers["x-admin-key"];
  if (!key || key !== ADMIN_PASSKEY) {
    return res.status(401).json({ success: false, message: "Akses ditolak!" });
  }
  next();
}

app.post("/api/admin/login", loginLimiter, (req, res) => {
  const { password } = req.body;
  if (password && password === ADMIN_PASSKEY) {
    return res.json({ success: true, token: ADMIN_PASSKEY });
  }
  res.status(401).json({ success: false, message: "Password admin salah." });
});

app.post(
  "/api/admin/products",
  checkAdminKey,
  upload.single("imageFile"),
  (req, res) => {
    const {
      name,
      category,
      price,
      originalPrice,
      badge,
      sizes,
      colors,
      imageUrl,
      description,
      stock,
    } = req.body;

    if (!name || !category || !price) {
      return res.status(400).json({
        success: false,
        message: "Nama, kategori, dan harga wajib diisi.",
      });
    }

    const baseUrl = process.env.BASE_URL || `http://localhost:${PORT}`;
    const finalImage = req.file
      ? `${baseUrl}/uploads/${req.file.filename}`
      : sanitizeText(imageUrl, 500) ||
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80";

    const sql = `
    INSERT INTO products (name, category, price, original_price, badge, sizes, colors, image, description, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    db.query(
      sql,
      [
        sanitizeText(name, 150),
        sanitizeText(category, 50),
        Math.max(0, Number(price)),
        originalPrice ? Math.max(0, Number(originalPrice)) : null,
        sanitizeText(badge, 50),
        sanitizeText(sizes || "S,M,L,XL", 150),
        sanitizeText(colors || "Sand Beige,Black", 200),
        finalImage,
        sanitizeText(description, 1000),
        stock !== undefined && stock !== "" ? Math.max(0, Number(stock)) : 12,
      ],
      (err) => {
        if (err)
          return res.status(500).json({ success: false, message: err.message });
        res
          .status(201)
          .json({ success: true, message: "Produk berhasil ditambahkan!" });
      },
    );
  },
);

app.put(
  "/api/admin/products/:id",
  checkAdminKey,
  upload.single("imageFile"),
  (req, res) => {
    const { id } = req.params;
    const {
      name,
      category,
      price,
      originalPrice,
      badge,
      sizes,
      colors,
      imageUrl,
      description,
      stock,
    } = req.body;

    const baseUrl = process.env.BASE_URL || `http://localhost:${PORT}`;
    const finalImage = req.file
      ? `${baseUrl}/uploads/${req.file.filename}`
      : sanitizeText(imageUrl, 500);

    const sql = `
    UPDATE products
    SET name = ?, category = ?, price = ?, original_price = ?, badge = ?, sizes = ?, colors = ?, image = ?, description = ?, stock = ?
    WHERE id = ?
  `;

    db.query(
      sql,
      [
        sanitizeText(name, 150),
        sanitizeText(category, 50),
        Math.max(0, Number(price)),
        originalPrice ? Math.max(0, Number(originalPrice)) : null,
        sanitizeText(badge, 50),
        sanitizeText(sizes || "S,M,L,XL", 150),
        sanitizeText(colors || "Sand Beige,Black", 200),
        finalImage,
        sanitizeText(description, 1000),
        stock !== undefined && stock !== "" ? Math.max(0, Number(stock)) : 12,
        Number(id),
      ],
      (err) => {
        if (err)
          return res.status(500).json({ success: false, message: err.message });
        res.json({ success: true, message: "Produk berhasil diperbarui!" });
      },
    );
  },
);

app.patch("/api/admin/products/:id/stock", checkAdminKey, (req, res) => {
  const productId = Number(req.params.id);
  const nextStock = Math.max(0, parseInt(req.body.stock, 10) || 0);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res
      .status(400)
      .json({ success: false, message: "ID produk tidak valid." });
  }

  db.query(
    "UPDATE products SET stock = ? WHERE id = ?",
    [nextStock, productId],
    (err) => {
      if (err)
        return res.status(500).json({ success: false, message: err.message });
      res.json({
        success: true,
        message: "Stok produk diperbarui.",
        data: { id: productId, stock: nextStock },
      });
    },
  );
});

app.delete("/api/admin/products/:id", checkAdminKey, (req, res) => {
  db.query(
    "DELETE FROM products WHERE id = ?",
    [Number(req.params.id)],
    (err) => {
      if (err)
        return res.status(500).json({ success: false, message: err.message });
      res.json({ success: true, message: "Produk dihapus." });
    },
  );
});

app.get("/api/admin/orders", checkAdminKey, (req, res) => {
  db.query("SELECT * FROM orders ORDER BY id DESC", (err, rows) => {
    if (err)
      return res.status(500).json({ success: false, message: err.message });
    const formatted = rows.map((r) => ({
      ...r,
      items: r.items_json ? JSON.parse(r.items_json) : [],
    }));
    res.json({ success: true, data: formatted });
  });
});

app.patch("/api/admin/orders/:id/status", checkAdminKey, (req, res) => {
  const allowedStatus = ["BARU", "DIPROSES", "DIKIRIM", "SELESAI"];
  const status = allowedStatus.includes(req.body.status)
    ? req.body.status
    : "BARU";
  db.query(
    "UPDATE orders SET status = ? WHERE id = ?",
    [status, Number(req.params.id)],
    (err) => {
      if (err)
        return res.status(500).json({ success: false, message: err.message });
      res.json({ success: true });
    },
  );
});

app.put("/api/admin/settings", checkAdminKey, (req, res) => {
  const {
    brand_name,
    tagline,
    promo_banner,
    whatsapp_number,
    bank_info,
    store_city,
  } = req.body;
  const cleanWa = String(whatsapp_number || "6281234567890")
    .replace(/[^0-9]/g, "")
    .slice(0, 20);

  const sql = `
    UPDATE store_settings
    SET brand_name = ?, tagline = ?, promo_banner = ?, whatsapp_number = ?, bank_info = ?, store_city = ?
    WHERE id = 1
  `;

  db.query(
    sql,
    [
      sanitizeText(brand_name || "ATELIER NUSA", 100),
      sanitizeText(tagline || "Everyday Wear", 150),
      sanitizeText(promo_banner, 255),
      cleanWa,
      sanitizeText(bank_info, 200),
      sanitizeText(store_city, 100),
    ],
    (err) => {
      if (err)
        return res.status(500).json({ success: false, message: err.message });
      res.json({
        success: true,
        message: "Pengaturan toko berhasil disimpan!",
      });
    },
  );
});

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
});

app.listen(PORT, () => {
  console.log(
    `Server Fashion MySQL terproteksi berjalan di http://localhost:${PORT}`,
  );
});
