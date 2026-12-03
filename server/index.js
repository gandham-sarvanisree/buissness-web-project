import express from 'express';
import cors from 'cors';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initDatabase, runInTransaction, slugify, verifyPassword } from './db.js';
import { ALLOWED_ADMIN_EMAIL, requireAdmin, signAdminToken } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.join(__dirname, '..', 'dist');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 5001);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPG, PNG, WEBP, GIF) are allowed.'));
    }
  },
});

const propertyUploadFields = upload.fields([
  { name: 'galleryImages', maxCount: 12 },
  { name: 'layoutImages', maxCount: 6 },
]);

function safeJsonArray(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (!value || typeof value !== 'string') return [];
  const trimmed = value.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
    } catch {
      // fall back to newline/comma split
    }
  }
  return trimmed
    .split(/\r?\n|,/)
    .map((v) => v.trim())
    .filter(Boolean);
}

function parsePlotSizeRange(plotSizesText, plotsArray) {
  if (Array.isArray(plotsArray) && plotsArray.length > 0) {
    const sizes = plotsArray.map((p) => Number(p.plot_size)).filter((n) => Number.isFinite(n) && n > 0);
    if (sizes.length > 0) {
      return { min: Math.min(...sizes), max: Math.max(...sizes) };
    }
  }
  const nums = String(plotSizesText || '')
    .match(/\d+/g)
    ?.map((n) => Number(n))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (nums && nums.length > 0) {
    return { min: Math.min(...nums), max: Math.max(...nums) };
  }
  return { min: 0, max: 0 };
}

function parsePlotsPayload(rawPlots, defaultPlotSize = 200) {
  if (!rawPlots) return [];
  let list = [];
  if (Array.isArray(rawPlots)) {
    list = rawPlots;
  } else if (typeof rawPlots === 'string') {
    const trimmed = rawPlots.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
      }
    } else {
      list = trimmed.split(/[\r\n,]+/).map((s) => s.trim()).filter(Boolean);
    }
  }

  const seen = new Set();
  const normalized = [];
  for (const item of list) {
    if (typeof item === 'string' || typeof item === 'number') {
      const num = String(item).trim();
      if (!num || seen.has(num)) continue;
      seen.add(num);
      normalized.push({
        plot_number: num,
        plot_size: Number(defaultPlotSize) || 200,
        facing: 'East',
        status: 'Available',
      });
    } else if (item && typeof item === 'object') {
      const num = String(item.plot_number || '').trim();
      if (!num || seen.has(num)) continue;
      seen.add(num);
      const status = ['Available', 'Reserved', 'Sold'].includes(item.status)
        ? item.status
        : 'Available';
      normalized.push({
        plot_number: num,
        plot_size: Number(item.plot_size) > 0 ? Number(item.plot_size) : Number(defaultPlotSize) || 200,
        facing: String(item.facing || 'East').trim() || 'East',
        status,
      });
    }
  }
  return normalized;
}

function enrichProperty(row) {
  if (!row) return null;
  const images = db
    .prepare(
      'SELECT id, property_id, image_url, image_type, caption, sort_order FROM property_images WHERE property_id = ? ORDER BY sort_order ASC, id ASC'
    )
    .all(row.id);

  const plots = db
    .prepare(
      'SELECT id, property_id, plot_number, plot_size, facing, status, updated_at FROM plot_availability WHERE property_id = ? ORDER BY id ASC'
    )
    .all(row.id);

  const availablePlots = plots.filter((p) => p.status === 'Available');
  const reservedPlots = plots.filter((p) => p.status === 'Reserved');
  const soldPlots = plots.filter((p) => p.status === 'Sold');

  return {
    ...row,
    is_featured: Boolean(row.is_featured),
    amenities: safeJsonArray(row.amenities),
    nearby_facilities: safeJsonArray(row.nearby_facilities),
    gallery_images: images.filter((i) => i.image_type === 'gallery'),
    layout_images: images.filter((i) => i.image_type === 'layout'),
    images,
    plots,
    available_plot_numbers: availablePlots.map((p) => p.plot_number),
    plot_counts: {
      total: plots.length,
      available: availablePlots.length,
      reserved: reservedPlots.length,
      sold: soldPlots.length,
    },
  };
}

function generateUniqueSlug(name, excludeId = null) {
  const base = slugify(name) || 'property';
  let candidate = base;
  let counter = 1;
  while (true) {
    const existing = excludeId
      ? db.prepare('SELECT id FROM properties WHERE slug = ? AND id != ?').get(candidate, excludeId)
      : db.prepare('SELECT id FROM properties WHERE slug = ?').get(candidate);
    if (!existing) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Prudhvi Infra API' });
});

// Public: distinct locations
app.get('/api/locations', (_req, res) => {
  const rows = db.prepare('SELECT DISTINCT location FROM properties ORDER BY location ASC').all();
  res.json({ locations: rows.map((r) => r.location) });
});

// Public: list properties with filters
app.get('/api/properties', (req, res) => {
  const { search, location, minPrice, maxPrice, minSize, maxSize, status, featured } = req.query;

  const clauses = [];
  const params = [];

  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    clauses.push('(project_name LIKE ? OR location LIKE ? OR address LIKE ? OR description LIKE ?)');
    params.push(term, term, term, term);
  }
  if (location && String(location).trim() && location !== 'All') {
    clauses.push('location = ?');
    params.push(String(location).trim());
  }
  if (status && String(status).trim() && status !== 'All') {
    clauses.push('status = ?');
    params.push(String(status).trim());
  }
  if (featured === 'true' || featured === '1') {
    clauses.push('is_featured = 1');
  }
  if (minPrice !== undefined && minPrice !== '' && Number.isFinite(Number(minPrice))) {
    clauses.push('total_price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
    clauses.push('total_price <= ?');
    params.push(Number(maxPrice));
  }
  if (minSize !== undefined && minSize !== '' && Number.isFinite(Number(minSize))) {
    clauses.push('(max_plot_size >= ? OR min_plot_size >= ?)');
    params.push(Number(minSize), Number(minSize));
  }
  if (maxSize !== undefined && maxSize !== '' && Number.isFinite(Number(maxSize))) {
    clauses.push('(min_plot_size <= ? OR max_plot_size <= ?)');
    params.push(Number(maxSize), Number(maxSize));
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM properties ${where} ORDER BY is_featured DESC, created_at DESC, id DESC`)
    .all(...params);

  res.json({ properties: rows.map(enrichProperty) });
});

// Public: get single property by ID or slug
app.get('/api/properties/:idOrSlug', (req, res) => {
  const key = req.params.idOrSlug;
  const row = /^\d+$/.test(key)
    ? db.prepare('SELECT * FROM properties WHERE id = ?').get(Number(key))
    : db.prepare('SELECT * FROM properties WHERE slug = ?').get(key);

  if (!row) {
    return res.status(404).json({ error: 'Property not found.' });
  }
  res.json({ property: enrichProperty(row) });
});

// Public: submit customer enquiry
app.post('/api/enquiries', (req, res) => {
  const { property_id, property_name, customer_name, phone, email, message } = req.body || {};

  const cleanName = String(customer_name || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanMessage = String(message || '').trim();
  let cleanPropName = String(property_name || '').trim();
  let propId = property_id ? Number(property_id) : null;

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  const phoneDigits = cleanPhone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return res.status(400).json({ error: 'Please enter a valid 10 to 15 digit phone number.' });
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (cleanMessage.length < 5) {
    return res.status(400).json({ error: 'Please enter a brief message about your plot requirement.' });
  }

  if (propId) {
    const prop = db.prepare('SELECT id, project_name FROM properties WHERE id = ?').get(propId);
    if (prop) {
      cleanPropName = prop.project_name;
    } else {
      propId = null;
    }
  }
  if (!cleanPropName) {
    cleanPropName = 'General Plot Enquiry';
  }

  const info = db
    .prepare(
      `INSERT INTO enquiries (property_id, property_name, customer_name, phone, email, message, status)
       VALUES (?, ?, ?, ?, ?, ?, 'New')`
    )
    .run(propId, cleanPropName, cleanName, cleanPhone, cleanEmail, cleanMessage);

  const created = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ enquiry: created, message: 'Thank you! Your enquiry has been sent to Prudhvi Infra.' });
});

// Auth: builder login (restricted exclusively to authorized builder email)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (cleanEmail !== ALLOWED_ADMIN_EMAIL) {
    return res.status(401).json({ error: 'Access restricted: only the authorized builder account can log in.' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE LOWER(email) = ?').get(cleanEmail);
  if (!admin || !verifyPassword(cleanPassword, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid builder email or password.' });
  }

  const token = signAdminToken(admin);
  res.cookie('prudhvi_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  });

  res.json({
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('prudhvi_admin_token');
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

// Admin: dashboard stats
app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const totalProperties = db.prepare('SELECT COUNT(*) AS count FROM properties').get().count;
  const availableProperties = db
    .prepare("SELECT COUNT(*) AS count FROM properties WHERE status = 'Available'")
    .get().count;
  const soldProperties = db
    .prepare("SELECT COUNT(*) AS count FROM properties WHERE status = 'Sold'")
    .get().count;
  const reservedProperties = db
    .prepare("SELECT COUNT(*) AS count FROM properties WHERE status = 'Reserved'")
    .get().count;

  const availablePlots = db
    .prepare("SELECT COUNT(*) AS count FROM plot_availability WHERE status = 'Available'")
    .get().count;
  const soldPlots = db
    .prepare("SELECT COUNT(*) AS count FROM plot_availability WHERE status = 'Sold'")
    .get().count;
  const reservedPlots = db
    .prepare("SELECT COUNT(*) AS count FROM plot_availability WHERE status = 'Reserved'")
    .get().count;
  const totalPlots = db.prepare('SELECT COUNT(*) AS count FROM plot_availability').get().count;

  const totalEnquiries = db.prepare('SELECT COUNT(*) AS count FROM enquiries').get().count;
  const newEnquiries = db
    .prepare("SELECT COUNT(*) AS count FROM enquiries WHERE status = 'New'")
    .get().count;

  res.json({
    stats: {
      totalProperties,
      availableProperties,
      soldProperties,
      reservedProperties,
      totalPlots,
      availablePlots,
      soldPlots,
      reservedPlots,
      totalEnquiries,
      newEnquiries,
    },
  });
});

function validatePropertyInput(body) {
  const project_name = String(body.project_name || '').trim();
  const location = String(body.location || '').trim();
  const address = String(body.address || '').trim();
  const description = String(body.description || '').trim();
  const total_land_area = String(body.total_land_area || '').trim();
  const plot_sizes = String(body.plot_sizes || '').trim();
  const price_per_sq_yd = Number(body.price_per_sq_yd);
  const total_price = Number(body.total_price);
  const contact_phone = String(body.contact_phone || '').trim();
  const contact_whatsapp = String(body.contact_whatsapp || contact_phone).trim();
  const contact_email = String(body.contact_email || '').trim();
  const status = ['Available', 'Reserved', 'Sold'].includes(body.status) ? body.status : 'Available';
  const is_featured = body.is_featured === true || body.is_featured === 'true' || body.is_featured === '1' || body.is_featured === 1 ? 1 : 0;

  if (project_name.length < 3) return { error: 'Project name must be at least 3 characters.' };
  if (location.length < 2) return { error: 'Property location is required.' };
  if (address.length < 5) return { error: 'Complete address is required.' };
  if (description.length < 10) return { error: 'Description must be at least 10 characters.' };
  if (!total_land_area) return { error: 'Total land area is required.' };
  if (!plot_sizes) return { error: 'Plot sizes are required.' };
  if (!Number.isFinite(price_per_sq_yd) || price_per_sq_yd <= 0) {
    return { error: 'Price per square yard must be a positive number.' };
  }
  if (!Number.isFinite(total_price) || total_price <= 0) {
    return { error: 'Total property price must be a positive number.' };
  }
  if (contact_phone.replace(/\D/g, '').length < 10) {
    return { error: 'Valid builder contact phone number is required.' };
  }

  return {
    data: {
      project_name,
      location,
      address,
      description,
      total_land_area,
      plot_sizes,
      price_per_sq_yd: Math.round(price_per_sq_yd),
      total_price: Math.round(total_price),
      amenities: safeJsonArray(body.amenities),
      nearby_facilities: safeJsonArray(body.nearby_facilities),
      approval_details: String(body.approval_details || '').trim(),
      google_maps_url: String(body.google_maps_url || '').trim(),
      contact_phone,
      contact_whatsapp: contact_whatsapp.replace(/[^\d+]/g, ''),
      contact_email,
      status,
      is_featured,
    },
  };
}

// Admin: create property
app.post('/api/admin/properties', requireAdmin, propertyUploadFields, (req, res) => {
  const validated = validatePropertyInput(req.body || {});
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }
  const d = validated.data;
  const plots = parsePlotsPayload(req.body.plots || req.body.available_plot_numbers, req.body.default_plot_size);
  const { min, max } = parsePlotSizeRange(d.plot_sizes, plots);
  const slug = generateUniqueSlug(d.project_name);

  const galleryFiles = req.files?.galleryImages || [];
  const layoutFiles = req.files?.layoutImages || [];
  const existingGalleryUrls = safeJsonArray(req.body.existing_gallery_urls);
  const existingLayoutUrls = safeJsonArray(req.body.existing_layout_urls);

  const createdId = runInTransaction(() => {
    const info = db
      .prepare(
        `INSERT INTO properties (
          project_name, slug, location, address, description,
          total_land_area, plot_sizes, min_plot_size, max_plot_size,
          price_per_sq_yd, total_price, amenities, nearby_facilities,
          approval_details, google_maps_url, contact_phone, contact_whatsapp,
          contact_email, status, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        d.project_name,
        slug,
        d.location,
        d.address,
        d.description,
        d.total_land_area,
        d.plot_sizes,
        min,
        max,
        d.price_per_sq_yd,
        d.total_price,
        JSON.stringify(d.amenities),
        JSON.stringify(d.nearby_facilities),
        d.approval_details,
        d.google_maps_url,
        d.contact_phone,
        d.contact_whatsapp,
        d.contact_email,
        d.status,
        d.is_featured
      );

    const propertyId = Number(info.lastInsertRowid);
    const insertImg = db.prepare(
      'INSERT INTO property_images (property_id, image_url, image_type, caption, sort_order) VALUES (?, ?, ?, ?, ?)'
    );

    let sortIdx = 0;
    for (const url of existingGalleryUrls) {
      insertImg.run(propertyId, url, 'gallery', d.project_name, sortIdx++);
    }
    for (const file of galleryFiles) {
      insertImg.run(propertyId, `/uploads/${file.filename}`, 'gallery', file.originalname, sortIdx++);
    }
    if (existingGalleryUrls.length === 0 && galleryFiles.length === 0) {
      insertImg.run(propertyId, '/images/property-emerald.jpg', 'gallery', `${d.project_name} View`, sortIdx++);
    }

    let layoutIdx = 0;
    for (const url of existingLayoutUrls) {
      insertImg.run(propertyId, url, 'layout', 'Plot Layout Plan', layoutIdx++);
    }
    for (const file of layoutFiles) {
      insertImg.run(propertyId, `/uploads/${file.filename}`, 'layout', file.originalname, layoutIdx++);
    }

    const insertPlot = db.prepare(
      'INSERT INTO plot_availability (property_id, plot_number, plot_size, facing, status) VALUES (?, ?, ?, ?, ?)'
    );
    for (const pl of plots) {
      insertPlot.run(propertyId, pl.plot_number, pl.plot_size, pl.facing, pl.status);
    }

    return propertyId;
  });

  const row = db.prepare('SELECT * FROM properties WHERE id = ?').get(createdId);
  res.status(201).json({ property: enrichProperty(row), message: 'Property published successfully!' });
});

// Admin: update property
app.put('/api/admin/properties/:id', requireAdmin, propertyUploadFields, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM properties WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Property not found.' });
  }

  const validated = validatePropertyInput(req.body || {});
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }
  const d = validated.data;
  const plotsProvided = req.body.plots !== undefined || req.body.available_plot_numbers !== undefined;
  const plots = plotsProvided
    ? parsePlotsPayload(req.body.plots || req.body.available_plot_numbers, req.body.default_plot_size)
    : null;
  const { min, max } = parsePlotSizeRange(d.plot_sizes, plots);
  const slug =
    d.project_name !== existing.project_name
      ? generateUniqueSlug(d.project_name, id)
      : existing.slug;

  const galleryFiles = req.files?.galleryImages || [];
  const layoutFiles = req.files?.layoutImages || [];

  runInTransaction(() => {
    db.prepare(
      `UPDATE properties SET
        project_name = ?, slug = ?, location = ?, address = ?, description = ?,
        total_land_area = ?, plot_sizes = ?, min_plot_size = ?, max_plot_size = ?,
        price_per_sq_yd = ?, total_price = ?, amenities = ?, nearby_facilities = ?,
        approval_details = ?, google_maps_url = ?, contact_phone = ?, contact_whatsapp = ?,
        contact_email = ?, status = ?, is_featured = ?, updated_at = datetime('now')
      WHERE id = ?`
    ).run(
      d.project_name,
      slug,
      d.location,
      d.address,
      d.description,
      d.total_land_area,
      d.plot_sizes,
      min,
      max,
      d.price_per_sq_yd,
      d.total_price,
      JSON.stringify(d.amenities),
      JSON.stringify(d.nearby_facilities),
      d.approval_details,
      d.google_maps_url,
      d.contact_phone,
      d.contact_whatsapp,
      d.contact_email,
      d.status,
      d.is_featured,
      id
    );

    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) AS maxOrder FROM property_images WHERE property_id = ?')
      .get(id);
    let sortIdx = (maxOrderRow?.maxOrder ?? -1) + 1;

    const insertImg = db.prepare(
      'INSERT INTO property_images (property_id, image_url, image_type, caption, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    for (const file of galleryFiles) {
      insertImg.run(id, `/uploads/${file.filename}`, 'gallery', file.originalname, sortIdx++);
    }
    for (const file of layoutFiles) {
      insertImg.run(id, `/uploads/${file.filename}`, 'layout', file.originalname, sortIdx++);
    }

    if (plots !== null) {
      db.prepare('DELETE FROM plot_availability WHERE property_id = ?').run(id);
      const insertPlot = db.prepare(
        'INSERT INTO plot_availability (property_id, plot_number, plot_size, facing, status) VALUES (?, ?, ?, ?, ?)'
      );
      for (const pl of plots) {
        insertPlot.run(id, pl.plot_number, pl.plot_size, pl.facing, pl.status);
      }
    }
  });

  const updated = db.prepare('SELECT * FROM properties WHERE id = ?').get(id);
  res.json({ property: enrichProperty(updated), message: 'Property updated successfully.' });
});

// Admin: quick update property status
app.patch('/api/admin/properties/:id/status', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!['Available', 'Reserved', 'Sold'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Use Available, Reserved, or Sold.' });
  }
  const existing = db.prepare('SELECT id FROM properties WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Property not found.' });

  db.prepare("UPDATE properties SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  const updated = db.prepare('SELECT * FROM properties WHERE id = ?').get(id);
  res.json({ property: enrichProperty(updated) });
});

// Admin: update individual plot availability status
app.patch('/api/admin/plots/:plotId', requireAdmin, (req, res) => {
  const plotId = Number(req.params.plotId);
  const { status } = req.body || {};
  if (!['Available', 'Reserved', 'Sold'].includes(status)) {
    return res.status(400).json({ error: 'Invalid plot status.' });
  }
  const plot = db.prepare('SELECT * FROM plot_availability WHERE id = ?').get(plotId);
  if (!plot) return res.status(404).json({ error: 'Plot not found.' });

  db.prepare("UPDATE plot_availability SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, plotId);
  const prop = db.prepare('SELECT * FROM properties WHERE id = ?').get(plot.property_id);
  res.json({ property: enrichProperty(prop) });
});

// Admin: delete property image
app.delete('/api/admin/images/:imageId', requireAdmin, (req, res) => {
  const imageId = Number(req.params.imageId);
  const img = db.prepare('SELECT * FROM property_images WHERE id = ?').get(imageId);
  if (!img) return res.status(404).json({ error: 'Image not found.' });

  db.prepare('DELETE FROM property_images WHERE id = ?').run(imageId);

  if (img.image_url.startsWith('/uploads/')) {
    const filePath = path.join(UPLOADS_DIR, path.basename(img.image_url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  const prop = db.prepare('SELECT * FROM properties WHERE id = ?').get(img.property_id);
  res.json({ property: enrichProperty(prop), message: 'Image removed.' });
});

// Admin: delete property
app.delete('/api/admin/properties/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM properties WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Property not found.' });

  const images = db.prepare('SELECT image_url FROM property_images WHERE property_id = ?').all(id);
  db.prepare('DELETE FROM properties WHERE id = ?').run(id);

  for (const img of images) {
    if (img.image_url.startsWith('/uploads/')) {
      const filePath = path.join(UPLOADS_DIR, path.basename(img.image_url));
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch {
          // ignore file cleanup failure
        }
      }
    }
  }

  res.json({ ok: true, message: 'Property deleted.' });
});

// Admin: list customer enquiries
app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC')
    .all();
  res.json({ enquiries: rows });
});

// Admin: update enquiry status
app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body || {};
  if (!['New', 'Contacted', 'Closed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid enquiry status.' });
  }
  const existing = db.prepare('SELECT id FROM enquiries WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Enquiry not found.' });

  db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
  const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
  res.json({ enquiry: updated });
});

// Admin: delete enquiry
app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Multer & global error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Unexpected server error.' });
  }
});

// Serve built Vite frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Prudhvi Infra API running on http://localhost:${PORT}`);
});
