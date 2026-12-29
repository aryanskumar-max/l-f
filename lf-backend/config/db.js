const mysql = require("mysql2/promise");
require("dotenv").config();

const useSsl = String(process.env.DB_SSL || "").toLowerCase() === "true";
const sslConfig = useSsl
  ? {
      rejectUnauthorized:
        String(process.env.DB_SSL_REJECT_UNAUTHORIZED || "true").toLowerCase() !==
        "false",
    }
  : undefined;

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "lost_found_db",
  port: Number(process.env.DB_PORT || 3306),
  ...(sslConfig ? { ssl: sslConfig } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
});

module.exports = db;
