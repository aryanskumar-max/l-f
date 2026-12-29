const crypto = require("crypto");
const db = require("../config/db");

const ALLOWED_CATEGORIES = new Set([
  "Electronics", "Bags", "Accessories", "Books",
  "Clothing", "Documents", "Keys", "Other",
]);

function ownerHashFromRequest(req) {
  const token = req.get("x-owner-token");
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) return null;
  return crypto.createHash("sha256").update(token).digest("hex");
}

function validateReport(body) {
  const reportType = String(body.report_type || "").toLowerCase();
  const itemName = String(body.item_name || "").trim();
  const category = String(body.category || "").trim();
  const description = String(body.description || "").trim();
  const location = String(body.location || "").trim();
  const itemDate = String(body.item_date || "").trim();

  if (!["lost", "found"].includes(reportType)) return { error: "Report type must be lost or found." };
  if (!itemName || itemName.length > 150) return { error: "Item name is required and must be 150 characters or fewer." };
  if (!ALLOWED_CATEGORIES.has(category)) return { error: "Please select a valid category." };
  if (description.length > 2000) return { error: "Description must be 2000 characters or fewer." };
  if (!location || location.length > 255) return { error: "Location is required and must be 255 characters or fewer." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(itemDate)) return { error: "Please provide the date in YYYY-MM-DD format." };

  const parsed = new Date(`${itemDate}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== itemDate) {
    return { error: "Please provide a valid date." };
  }
  if (itemDate > new Date().toISOString().slice(0, 10)) return { error: "The item date cannot be in the future." };

  return { value: { reportType, itemName, category, description, location, itemDate } };
}

// POST /api/reports - create a lost or found report
exports.createReport = async (req, res) => {
  const ownerHash = ownerHashFromRequest(req);
  if (!ownerHash) {
    return res.status(400).json({ success: false, message: "Anonymous owner token is missing or invalid. Refresh the page and try again." });
  }

  const validation = validateReport(req.body || {});
  if (validation.error) return res.status(400).json({ success: false, message: validation.error });

  try {
    const { reportType, itemName, category, description, location, itemDate } = validation.value;
    const [result] = await db.execute(
      `INSERT INTO reports
       (report_type, item_name, category, description, location, item_date, owner_token_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [reportType, itemName, category, description, location, itemDate, ownerHash]
    );

    return res.status(201).json({ success: true, message: "Report submitted successfully.", reportId: result.insertId });
  } catch (error) {
    console.error("createReport error:", error);
    return res.status(500).json({ success: false, message: "Unable to save the report. Please try again." });
  }
};

// GET /api/reports - public active reports with optional search/filtering
exports.getReports = async (req, res) => {
  try {
    const { search, type, category } = req.query;
    const conditions = ["status = 'active'"];
    const values = [];

    if (type) {
      const normalizedType = String(type).toLowerCase();
      if (!["lost", "found"].includes(normalizedType)) {
        return res.status(400).json({ success: false, message: "Type must be lost or found." });
      }
      conditions.push("report_type = ?");
      values.push(normalizedType);
    }

    if (category) {
      conditions.push("category = ?");
      values.push(String(category));
    }

    if (search) {
      const keyword = `%${String(search).trim()}%`;
      conditions.push("(item_name LIKE ? OR description LIKE ? OR location LIKE ? OR category LIKE ?)");
      values.push(keyword, keyword, keyword, keyword);
    }

    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 50) : 50;
    values.push(limit);

    const [reports] = await db.execute(
      `SELECT id, report_type, item_name, category, description, location,
              item_date, status, created_at
       FROM reports
       WHERE ${conditions.join(" AND ")}
       ORDER BY created_at DESC
       LIMIT ?`,
      values
    );

    return res.json({ success: true, count: reports.length, reports });
  } catch (error) {
    console.error("getReports error:", error);
    return res.status(500).json({ success: false, message: "Unable to retrieve reports." });
  }
};

// GET /api/reports/mine - reports belonging to this anonymous browser token
exports.getMyReports = async (req, res) => {
  const ownerHash = ownerHashFromRequest(req);
  if (!ownerHash) return res.status(400).json({ success: false, message: "Anonymous owner token is missing or invalid." });

  try {
    const [reports] = await db.execute(
      `SELECT id, report_type, item_name, category, description, location,
              item_date, status, created_at
       FROM reports WHERE owner_token_hash = ? ORDER BY created_at DESC`,
      [ownerHash]
    );
    return res.json({ success: true, count: reports.length, reports });
  } catch (error) {
    console.error("getMyReports error:", error);
    return res.status(500).json({ success: false, message: "Unable to retrieve your reports." });
  }
};

// PATCH /api/reports/:id/resolve - only the original anonymous browser can resolve its report
exports.resolveReport = async (req, res) => {
  const ownerHash = ownerHashFromRequest(req);
  if (!ownerHash) return res.status(400).json({ success: false, message: "Anonymous owner token is missing or invalid." });

  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ success: false, message: "Invalid report ID." });

  try {
    const [result] = await db.execute(
      "UPDATE reports SET status = 'resolved' WHERE id = ? AND owner_token_hash = ? AND status = 'active'",
      [id, ownerHash]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Report not found, already resolved, or not owned by this browser." });
    }
    return res.json({ success: true, message: "Report marked as resolved." });
  } catch (error) {
    console.error("resolveReport error:", error);
    return res.status(500).json({ success: false, message: "Unable to update the report." });
  }
};
