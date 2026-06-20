/**
 * csv_to_sql.mjs
 * Converts Mobile-Devices-Scrapper CSV files → mobile_insights.sql
 * Compatible with the SQLite fallback in src/lib/db.ts
 *
 * Usage: node scripts/csv_to_sql.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createReadStream } from "fs";
import readline from "readline";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const SCRAPPER_DIR = path.join(ROOT, "Mobile-Devices-Scrapper");
const OUT_FILE = path.join(ROOT, "mobile_insights.sql");

const BRANDS_CSV = path.join(SCRAPPER_DIR, "brands_devices.csv");
const SPECS_CSV = path.join(SCRAPPER_DIR, "device_specifications.csv");

// ── Helpers ───────────────────────────────────────────────────────────────────

function esc(val) {
  if (val === null || val === undefined) return "NULL";
  const s = String(val)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "''")
    .replace(/\x00/g, "");
  return `'${s}'`;
}

function truncate(val, max = 500) {
  if (!val) return null;
  const s = String(val).trim();
  return s.length > max ? s.substring(0, max) : s || null;
}

/**
 * Robust CSV parser that handles quoted fields with embedded commas and newlines.
 */
function parseCSVLine(line) {
  const result = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { field += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(field);
      field = "";
    } else {
      field += ch;
    }
  }
  result.push(field);
  return result;
}

/**
 * Read entire CSV file, handling multi-line quoted fields.
 */
async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headers = null;
    let buffer = "";
    let inQuotes = false;

    const rl = readline.createInterface({
      input: createReadStream(filePath, { encoding: "utf8" }),
      crlfDelay: Infinity,
    });

    rl.on("line", (line) => {
      if (!headers) {
        headers = parseCSVLine(line).map(h => h.trim());
        return;
      }
      // Handle multi-line quoted fields
      buffer += (buffer ? "\n" : "") + line;
      // Count unescaped quotes to determine if we're inside a quoted field
      let quotes = 0;
      for (let i = 0; i < buffer.length; i++) {
        if (buffer[i] === '"') {
          if (buffer[i + 1] === '"') i++;
          else quotes++;
        }
      }
      if (quotes % 2 === 0) {
        // complete row
        const values = parseCSVLine(buffer);
        const row = {};
        headers.forEach((h, i) => { row[h] = values[i] ?? ""; });
        // Workaround for malformed CSV with more data columns than headers:
        // The JSON specifications object is always the last column.
        row.specifications = values[values.length - 1];
        rows.push(row);
        buffer = "";
      }
    });

    rl.on("close", () => {
      if (buffer.trim()) {
        const values = parseCSVLine(buffer);
        const row = {};
        headers.forEach((h, i) => { row[h] = values[i] ?? ""; });
        row.specifications = values[values.length - 1];
        rows.push(row);
      }
      resolve(rows);
    });

    rl.on("error", reject);
  });
}

// ── Spec extraction from the JSON specifications field ────────────────────────

function extractSpecs(specsJson) {
  let data = {};
  if (!specsJson) return data;
  try {
    let raw = typeof specsJson === "string" ? JSON.parse(specsJson) : specsJson;
    if (raw.specs) raw = raw.specs; // Handle nested structure from Python scraper

    const get = (...keys) => {
      for (const k of keys) {
        if (raw[k] && typeof raw[k] === "object") {
          const vals = Object.values(raw[k]).filter(Boolean);
          if (vals.length) return vals.join(", ");
        }
      }
      return null;
    };

    const flat = (section, key) => {
      const s = raw[section];
      if (!s) return null;
      return s[key] || null;
    };

    // Network
    const netTech = flat("Network", "Technology");
    const net4g = flat("Network", "4G bands");
    const net5g = flat("Network", "5G bands");
    data.network = [netTech, net5g ? "5G" : net4g ? "4G/LTE" : null].filter(Boolean).join(" / ") || get("Network");

    // Launch
    data.announced = flat("Launch", "Announced");
    data.status = flat("Launch", "Status");

    // Body
    data.dimensions = flat("Body", "Dimensions");
    data.weight = flat("Body", "Weight");
    data.sim = flat("Body", "SIM");

    // Display
    data.display_type = flat("Display", "Type");
    data.display_size = flat("Display", "Size");
    data.display_res = flat("Display", "Resolution");

    // Platform
    data.os = flat("Platform", "OS");
    data.chipset = flat("Platform", "Chipset");
    data.cpu = flat("Platform", "CPU");
    data.gpu = flat("Platform", "GPU");

    // Memory
    const memInternal = flat("Memory", "Internal");
    const memCard = flat("Memory", "Card slot");
    if (memInternal) {
      // Parse "128GB 8GB RAM" or "8 GB, 256 GB"
      const ramMatch = memInternal.match(/(\d+\s*GB)\s+RAM/i) || memInternal.match(/(\d+\s*GB)\s*(?:,|$)/);
      const storMatch = memInternal.match(/(\d+\s*GB)\s*\d+\s*GB\s+RAM/i) || memInternal.match(/^(\d+\s*GB)/);
      data.ram = ramMatch ? ramMatch[1].trim() : null;
      data.storage = storMatch ? storMatch[1].trim() : memInternal;
    }

    // Camera
    const mainCam = flat("Main Camera", "Single") || flat("Main Camera", "Dual") || flat("Main Camera", "Triple") || flat("Main Camera", "Quad");
    const camFeatures = flat("Main Camera", "Features");
    const camVideo = flat("Main Camera", "Video");
    data.main_camera = [mainCam, camFeatures].filter(Boolean).join(", ");

    const selfieCam = flat("Selfie camera", "Single") || flat("Selfie camera", "Dual");
    const selfieVideo = flat("Selfie camera", "Video");
    data.selfie_camera = [selfieCam, selfieVideo].filter(Boolean).join(", ");

    // Comms
    data.wlan = flat("Comms", "WLAN");
    data.bluetooth = flat("Comms", "Bluetooth");
    data.nfc = flat("Comms", "NFC");
    data.usb = flat("Comms", "USB");

    // Features
    data.sensors = flat("Features", "Sensors");

    // Battery
    const battType = flat("Battery", "Type") || flat("Battery", "Capacity");
    const battCharging = flat("Battery", "Charging");
    data.battery = battType;
    data.charging = battCharging;

    // Misc
    data.colors = flat("Misc", "Colors");
    data.popularity = flat("Misc", "Price") || null;

    // Build full_specs_json as an array of sections for the detail page
    const sections = [];
    const sectionMap = {
      Network: ["Technology", "2G bands", "3G bands", "4G bands", "5G bands", "Speed"],
      Launch: ["Announced", "Status"],
      Body: ["Dimensions", "Weight", "Build", "SIM"],
      Display: ["Type", "Size", "Resolution", "Protection"],
      Platform: ["OS", "Chipset", "CPU", "GPU"],
      Memory: ["Card slot", "Internal"],
      "Main Camera": ["Single", "Dual", "Triple", "Quad", "Features", "Video"],
      "Selfie camera": ["Single", "Dual", "Video"],
      Sound: ["Loudspeaker", "3.5mm jack"],
      Comms: ["WLAN", "Bluetooth", "Positioning", "NFC", "USB", "Radio", "Infrared port"],
      Features: ["Sensors"],
      Battery: ["Type", "Capacity", "Charging"],
      Misc: ["Colors", "Models", "SAR", "Price"],
    };
    for (const [cat, keys] of Object.entries(sectionMap)) {
      const section = raw[cat];
      if (!section) continue;
      const rows = [];
      for (const key of keys) {
        if (section[key]) rows.push({ label: key, value: section[key] });
      }
      // Add any extra keys not in our map
      for (const [k, v] of Object.entries(section)) {
        if (v && !keys.includes(k)) rows.push({ label: k, value: v });
      }
      if (rows.length) sections.push({ category: cat, specs: rows });
    }
    data.full_specs_json = JSON.stringify(sections);

  } catch (e) {
    // silently ignore parse errors
  }
  return data;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log("📂 Reading CSV files...");

  const [brandsRows, specsRows] = await Promise.all([
    readCSV(BRANDS_CSV),
    readCSV(SPECS_CSV),
  ]);

  console.log(`✅ brands_devices.csv: ${brandsRows.length} rows`);
  console.log(`✅ device_specifications.csv: ${specsRows.length} rows`);

  // Build lookup: device_url → specs row
  // NOTE: device_specifications.csv has duplicate URLs separated by space in device_url column
  // e.g. "https://gsmarena.com/foo-123.php https://gsmarena.com/foo-123.php"
  // Use only the FIRST URL as the key
  const specsMap = new Map();
  for (const row of specsRows) {
    if (row.device_url) {
      const firstUrl = row.device_url.trim().split(/\s+/)[0];
      specsMap.set(firstUrl, row);
    }
  }

  // Collect unique brands
  const brandSet = new Map(); // name → { name, url }
  for (const row of brandsRows) {
    const name = (row.brand_name || "").trim();
    if (name && !brandSet.has(name)) {
      // Derive brand GSMArena URL from device URL
      const deviceUrl = row.device_url || "";
      const brandUrl = deviceUrl.replace(/\/[^/]+\.php$/, "/").replace(/gsmarena\.com\/.*/, "gsmarena.com/") || "";
      brandSet.set(name, { name, url: `https://www.gsmarena.com/${name.toLowerCase().replace(/\s+/g, "_")}-phones-1.php` });
    }
  }

  const brands = [...brandSet.values()];
  const brandIdMap = new Map(); // name → 1-based index

  console.log(`📦 ${brands.length} brands, ${brandsRows.length} devices`);

  // Start building SQL — data only, no CREATE TABLE (db.ts handles schema)
  const lines = [];
  lines.push("-- Auto-generated by scripts/csv_to_sql.mjs");
  lines.push("-- Data-only SQLite INSERT statements for mobile_insights database");
  lines.push("-- Schema (CREATE TABLE) is handled by src/lib/db.ts");
  lines.push("");

  // Brand INSERTs
  let brandId = 1;
  for (const brand of brands) {
    brandIdMap.set(brand.name, brandId);
    lines.push(`INSERT OR IGNORE INTO brands (id, name, gsmarena_url) VALUES (${brandId}, ${esc(brand.name)}, ${esc(brand.url)});`);
    brandId++;
  }
  lines.push("");

  // Device + specs INSERTs
  let deviceId = 1;
  let specCount = 0;
  let picCount = 0;

  // Track inserted device URLs to avoid duplicates
  const insertedUrls = new Set();

  for (const brow of brandsRows) {
    const brandName = (brow.brand_name || "").trim();
    const deviceName = (brow.device_name || "").trim();
    const deviceUrl = (brow.device_url || "").trim();
    const thumbnail = (brow.device_image || "").trim();
    const summary = (brow.summary || "").trim();

    if (!brandName || !deviceUrl || insertedUrls.has(deviceUrl)) continue;
    insertedUrls.add(deviceUrl);

    const bId = brandIdMap.get(brandName);
    if (!bId) continue;

    // Device INSERT
    lines.push(`INSERT OR IGNORE INTO devices (id, brand_id, name, gsmarena_url, thumbnail_url, summary) VALUES (${deviceId}, ${bId}, ${esc(deviceName)}, ${esc(deviceUrl)}, ${esc(thumbnail)}, ${esc(truncate(summary, 500))});`);

    // Look up specs for this device
    const specRow = specsMap.get(deviceUrl);
    if (specRow) {
      let specs = {};
      try {
        specs = extractSpecs(specRow.specifications);
      } catch (e) {}

      const fj = specs.full_specs_json || null;

      lines.push(
        `INSERT OR IGNORE INTO device_specs (device_id, announced, status, network, os, chipset, cpu, gpu, display_size, display_type, display_res, ram, storage, main_camera, selfie_camera, battery, charging, nfc, usb, bluetooth, wlan, colors, weight, dimensions, sim, sensors, popularity, fans, rating, full_specs_json) VALUES (` +
        `${deviceId}, ` +
        `${esc(truncate(specs.announced))}, ` +
        `${esc(truncate(specs.status))}, ` +
        `${esc(truncate(specs.network))}, ` +
        `${esc(truncate(specs.os, 200))}, ` +
        `${esc(truncate(specs.chipset, 200))}, ` +
        `${esc(truncate(specs.cpu, 200))}, ` +
        `${esc(truncate(specs.gpu, 200))}, ` +
        `${esc(truncate(specs.display_size))}, ` +
        `${esc(truncate(specs.display_type, 200))}, ` +
        `${esc(truncate(specs.display_res, 200))}, ` +
        `${esc(truncate(specs.ram))}, ` +
        `${esc(truncate(specs.storage, 200))}, ` +
        `${esc(truncate(specs.main_camera, 200))}, ` +
        `${esc(truncate(specs.selfie_camera, 200))}, ` +
        `${esc(truncate(specs.battery, 200))}, ` +
        `${esc(truncate(specs.charging, 200))}, ` +
        `${esc(truncate(specs.nfc))}, ` +
        `${esc(truncate(specs.usb))}, ` +
        `${esc(truncate(specs.bluetooth))}, ` +
        `${esc(truncate(specs.wlan, 200))}, ` +
        `${esc(truncate(specs.colors, 255))}, ` +
        `${esc(truncate(specs.weight))}, ` +
        `${esc(truncate(specs.dimensions))}, ` +
        `${esc(truncate(specs.sim))}, ` +
        `${esc(truncate(specs.sensors, 500))}, ` +
        `${esc(truncate(specs.popularity))}, ` +
        `NULL, NULL, ` +  // fans, rating not in CSV
        `${fj ? esc(fj) : "NULL"}` +
        `);`
      );
      specCount++;

      // Pictures from the JSON
      let pictures = [];
      try {
        const rawJson = typeof specRow.specifications === "string" ? JSON.parse(specRow.specifications) : specRow.specifications;
        if (rawJson && Array.isArray(rawJson.pictures)) {
          pictures = rawJson.pictures;
        }
      } catch (e) {}
      if (!Array.isArray(pictures)) pictures = [];
      // Also add the thumbnail as first picture if not already included
      if (thumbnail && !pictures.includes(thumbnail)) pictures.unshift(thumbnail);

      pictures.slice(0, 10).forEach((url, pos) => {
        if (url && url.startsWith("http")) {
          lines.push(`INSERT OR IGNORE INTO device_pictures (device_id, url, position) VALUES (${deviceId}, ${esc(url)}, ${pos});`);
          picCount++;
        }
      });
    } else {
      // No spec row — at least insert thumbnail as picture
      if (thumbnail) {
        lines.push(`INSERT OR IGNORE INTO device_pictures (device_id, url, position) VALUES (${deviceId}, ${esc(thumbnail)}, 0);`);
        picCount++;
      }
    }

    deviceId++;
  }

  // Update brand device counts — must come AFTER all inserts
  lines.push("");
  lines.push("-- Update brand device counts");
  for (const [name, id] of brandIdMap) {
    const count = brandsRows.filter(r => r.brand_name === name).length;
    lines.push(`UPDATE brands SET device_count = ${count} WHERE id = ${id};`);
  }

  // Append Admin User
  const adminHash = "14eca200ea6984ac135e70b8c262462c$f52d15b9a7b5a4a7242c7e1b298c246e6810c7fce0d53fd840a4d9fd8e8d6cf2"; // Password: admin
  lines.push(`INSERT OR IGNORE INTO users (id, name, email, password_hash, is_admin) VALUES (1, 'Admin', 'admin@example.com', '${adminHash}', 1);`);

  const sql = lines.join("\n");
  fs.writeFileSync(OUT_FILE, sql, "utf8");

  const fileSizeKB = Math.round(fs.statSync(OUT_FILE).size / 1024);
  console.log("");
  console.log("══════════════════════════════════════════════");
  console.log(`✅ Done! mobile_insights.sql generated`);
  console.log(`   📄 File size: ${fileSizeKB} KB`);
  console.log(`   📱 Devices inserted: ${deviceId - 1}`);
  console.log(`   🔧 Specs rows: ${specCount}`);
  console.log(`   🖼  Picture rows: ${picCount}`);
  console.log(`   🏷  Brands: ${brands.length}`);
  console.log("══════════════════════════════════════════════");
  console.log("");
  console.log("Next: restart 'npm run dev' — phones will load from SQLite!");
}

main().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
