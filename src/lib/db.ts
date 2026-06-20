import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";

// Dynamically import/require sql.js to avoid issues at build time or edge runtime if not used
let initSqlJs: any;
try {
  initSqlJs = require("sql.js");
} catch (e) {
  console.warn("sql.js not installed or failed to load");
}

let mysqlPool: mysql.Pool | null = null;
let sqliteDb: any = null;

// Initialize MySQL pool if credentials are provided and mysql2 is working
try {
  mysqlPool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "mobile_insights",
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 10,
    connectTimeout: 1000, // short timeout so we fallback quickly
  });
} catch (err) {
  console.warn("MySQL pool creation failed, using SQLite fallback:", err);
}

function cleanMySQLDump(sql: string): string {
  // Remove comments
  sql = sql.replace(/^\s*--.*$/gm, '');
  sql = sql.replace(/\/\*[\s\S]*?\*\//g, '');

  // Remove transaction controls and settings
  sql = sql.replace(/START TRANSACTION;/gi, '');
  sql = sql.replace(/COMMIT;/gi, '');
  sql = sql.replace(/LOCK TABLES `[^`]+` WRITE;/gi, '');
  sql = sql.replace(/UNLOCK TABLES;/gi, '');
  sql = sql.replace(/SET SQL_MODE[\s\S]*?;/gi, '');
  sql = sql.replace(/SET time_zone[\s\S]*?;/gi, '');

  // Remove ALTER TABLE statements at the end
  sql = sql.replace(/ALTER TABLE `[^`]+`[\s\S]*?;/gi, '');

  // Remove ON UPDATE current_timestamp()
  sql = sql.replace(/ON UPDATE current_timestamp\(\)/gi, '');
  
  // Replace DEFAULT current_timestamp() with DEFAULT CURRENT_TIMESTAMP
  sql = sql.replace(/DEFAULT current_timestamp\(\)/gi, 'DEFAULT CURRENT_TIMESTAMP');

  // Replace numeric types with parenthesis and/or unsigned attributes to INTEGER or REAL
  sql = sql.replace(/\b(?:int|integer|tinyint|smallint|mediumint|bigint)\(\d+\)(?:\s+unsigned)?/gi, 'INTEGER');
  sql = sql.replace(/\b(?:double|decimal\(\d+,\d+\))\b/gi, 'REAL');
  sql = sql.replace(/\bunsigned\b/gi, '');
  sql = sql.replace(/\bdatetime\b/gi, 'TIMESTAMP');
  sql = sql.replace(/\blongtext\b/gi, 'TEXT');

  // Remove collate and character set configurations
  sql = sql.replace(/COLLATE \w+/gi, '');
  sql = sql.replace(/CHARACTER SET \w+/gi, '');
  sql = sql.replace(/DEFAULT CHARSET=\w+/gi, '');

  // Remove InnoDB engine declarations at end of CREATE TABLE
  sql = sql.replace(/ENGINE=InnoDB\b[^;]*;?/gi, ';');

  // Replace single-quote escapes (\' -> '')
  sql = sql.replace(/\\'/g, "''");
  // Replace double-quote escapes (\" -> ")
  sql = sql.replace(/\\"/g, '"');

  // Replace INSERT IGNORE with INSERT OR IGNORE
  sql = sql.replace(/INSERT IGNORE INTO/gi, 'INSERT OR IGNORE INTO');

  return sql;
}

function cleanQuery(sql: string): string {
  // Replace UNSIGNED with INTEGER for casts
  let clean = sql.replace(/\bUNSIGNED\b/gi, 'INTEGER');
  // Replace NOW() with datetime('now')
  clean = clean.replace(/\bNOW\(\)/gi, "datetime('now')");
  // Replace ON DUPLICATE KEY UPDATE count=count+1, last_compared=NOW()
  // to sqlite compatible or safe equivalent, or just truncate it for non-critical query logs
  clean = clean.replace(/ON DUPLICATE KEY UPDATE[\s\S]*$/gi, '');
  return clean;
}

async function getSqliteDb() {
  if (sqliteDb) return sqliteDb;

  if (!initSqlJs) {
    throw new Error("sql.js is not available");
  }

  console.log("Initializing in-memory SQLite database...");
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // sql.js only executes the FIRST statement in db.run() — each table needs its own call
  const createTables = [
    `CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      gsmarena_url TEXT NOT NULL,
      device_count INTEGER DEFAULT 0,
      scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      gsmarena_url TEXT NOT NULL UNIQUE,
      thumbnail_url TEXT DEFAULT NULL,
      summary TEXT DEFAULT NULL,
      scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS device_specs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL UNIQUE,
      announced TEXT, status TEXT, network TEXT, os TEXT,
      chipset TEXT, cpu TEXT, gpu TEXT,
      display_size TEXT, display_type TEXT, display_res TEXT,
      ram TEXT, storage TEXT,
      main_camera TEXT, selfie_camera TEXT,
      battery TEXT, charging TEXT,
      nfc TEXT, usb TEXT, bluetooth TEXT, wlan TEXT,
      colors TEXT, weight TEXT, dimensions TEXT,
      sim TEXT, sensors TEXT, popularity TEXT,
      fans TEXT, rating TEXT, full_specs_json TEXT,
      scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS device_pictures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL,
      url TEXT NOT NULL,
      position INTEGER DEFAULT 0,
      UNIQUE(device_id, url)
    )`,
    `CREATE TABLE IF NOT EXISTS wishlist (
      user_id INTEGER NOT NULL,
      device_slug TEXT NOT NULL,
      PRIMARY KEY (user_id, device_slug)
    )`,
    `CREATE TABLE IF NOT EXISTS comparisons_log (
      slug1 TEXT NOT NULL,
      slug2 TEXT NOT NULL,
      count INTEGER DEFAULT 1,
      last_compared TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (slug1, slug2)
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0,
      avatar_url TEXT,
      wishlist TEXT DEFAULT '[]',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS seo_meta (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_key TEXT NOT NULL UNIQUE,
      title TEXT, description TEXT, keywords TEXT,
      og_title TEXT, og_image TEXT, canonical TEXT,
      json_ld TEXT, noindex INTEGER DEFAULT 0,
      twitter_card TEXT, twitter_title TEXT,
      twitter_description TEXT, twitter_image TEXT,
      schema_type TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key_name TEXT NOT NULL UNIQUE,
      value TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS news_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT,
      category TEXT DEFAULT 'news',
      author TEXT DEFAULT 'MobilePhoneCompare',
      thumbnail_url TEXT,
      related_device_slug TEXT,
      related_brand TEXT,
      published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      is_featured INTEGER DEFAULT 0,
      views INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS upcoming_phones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      brand_color TEXT DEFAULT '#ff6e14',
      expected_price TEXT,
      launch_quarter TEXT,
      launch_date TEXT,
      status TEXT DEFAULT 'Rumored',
      thumbnail_url TEXT,
      chipset TEXT, ram TEXT, camera TEXT, battery TEXT, display TEXT,
      hype INTEGER DEFAULT 0,
      followers TEXT DEFAULT '0',
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
  ];

  for (const ddl of createTables) {
    try { db.run(ddl); } catch (e: any) { console.warn('CREATE TABLE warning:', e.message); }
  }

  // Load mobile_insights.sql — our SQLite-native CSV-converted data
  try {
    const mobileInsightsSqlPath = path.join(process.cwd(), 'mobile_insights.sql');
    if (fs.existsSync(mobileInsightsSqlPath)) {
      console.log("Loading mobile_insights.sql into SQLite...");
      const rawSql = fs.readFileSync(mobileInsightsSqlPath, 'utf8');
      // Split on semicolons that are NOT inside single-quoted strings
      const statements: string[] = [];
      let current = '';
      let inStr = false;
      for (let i = 0; i < rawSql.length; i++) {
        const ch = rawSql[i];
        if (ch === "'" && rawSql[i - 1] !== '\\') inStr = !inStr;
        if (ch === ';' && !inStr) {
          const stmt = current.trim();
          if (stmt && !stmt.startsWith('--')) statements.push(stmt);
          current = '';
        } else {
          current += ch;
        }
      }

      let loaded = 0;
      for (const stmt of statements) {
        if (!stmt) continue;
        try {
          db.run(stmt);
          loaded++;
        } catch (err: any) {
          // Only warn on non-INSERT failures
          if (!stmt.trimStart().toUpperCase().startsWith('INSERT')) {
            console.warn('SQL init warning:', stmt.substring(0, 80), '|', err.message);
          }
        }
      }
      console.log(`Loaded ${loaded}/${statements.length} statements from mobile_insights.sql`);
    } else {
      console.warn("mobile_insights.sql not found — run: node scripts/csv_to_sql.mjs");
    }
  } catch (err) {
    console.error("Failed to load mobile_insights.sql:", err);
  }

  // Optionally load seed.sql (legacy MySQL dump — needs cleaning)
  try {
    const seedSqlPath = path.join(process.cwd(), 'seed.sql');
    if (fs.existsSync(seedSqlPath)) {
      const rawSql = fs.readFileSync(seedSqlPath, 'utf8');
      const cleanSql = cleanMySQLDump(rawSql);
      const stmts = cleanSql.split(';');
      for (let stmt of stmts) {
        stmt = stmt.trim();
        if (!stmt) continue;
        try { db.run(stmt); } catch { /* ignore seed conflicts */ }
      }
    }
  } catch (err) {
    console.error("Failed to load seed.sql:", err);
  }

  sqliteDb = db;
  console.log("In-memory SQLite database initialized successfully.");
  return sqliteDb;
}

// Export a pool-like object matching the mysql2 promise execution signature
const pool = {
  execute: async (sql: string, params: any[] = []): Promise<[any, any]> => {
    // 1. Try MySQL first if the pool exists
    if (mysqlPool) {
      try {
        const result = await mysqlPool.execute(sql, params);
        return result;
      } catch (err: any) {
        // Only fallback if connection is refused or lost
        const isConnectionError = 
          err.code === 'ECONNREFUSED' || 
          err.code === 'PROTOCOL_CONNECTION_LOST' || 
          err.code === 'ETIMEDOUT' ||
          err.message?.includes('connect');
        
        if (!isConnectionError) {
          // Genuine query error, rethrow
          throw err;
        }
        // Connection refused, fallback to SQLite
        console.warn("MySQL connection failed. Falling back to SQLite database...");
      }
    }

    // 2. Execute on SQLite database
    const db = await getSqliteDb();
    const cleanedSql = cleanQuery(sql);

    // If query modifies data
    const isWrite = /^\s*(INSERT|UPDATE|DELETE|REPLACE|CREATE|DROP|ALTER)/i.test(cleanedSql);

    if (isWrite) {
      db.run(cleanedSql, params);
      
      let insertId = 0;
      let affectedRows = 0;
      try {
        const lastIdRes = db.exec("SELECT last_insert_rowid()");
        if (lastIdRes.length > 0) insertId = lastIdRes[0].values[0][0];
        const changesRes = db.exec("SELECT changes()");
        if (changesRes.length > 0) affectedRows = changesRes[0].values[0][0];
      } catch (e) {}

      return [{ insertId, affectedRows }, undefined];
    } else {
      const res = db.exec(cleanedSql, params);
      if (res.length === 0) {
        return [[], undefined];
      }

      const columns = res[0].columns;
      const values = res[0].values;
      const rows = values.map((row: any[]) => {
        const obj: Record<string, any> = {};
        columns.forEach((col: string, idx: number) => {
          obj[col] = row[idx];
        });
        return obj;
      });

      return [rows, undefined];
    }
  }
};

export default pool;
