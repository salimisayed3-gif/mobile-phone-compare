import { createReadStream } from "fs";
import readline from "readline";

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

async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headers = null;
    let buffer = "";

    const rl = readline.createInterface({
      input: createReadStream(filePath, { encoding: "utf8" }),
      crlfDelay: Infinity,
    });

    rl.on("line", (line) => {
      if (!headers) {
        headers = parseCSVLine(line).map(h => h.trim());
        return;
      }
      buffer += (buffer ? "\n" : "") + line;
      let quotes = 0;
      for (let i = 0; i < buffer.length; i++) {
        if (buffer[i] === '"') {
          if (buffer[i + 1] === '"') i++;
          else quotes++;
        }
      }
      if (quotes % 2 === 0) {
        const values = parseCSVLine(buffer);
        rows.push(values);
        buffer = "";
      }
    });

    rl.on("close", () => resolve({ headers, rows }));
    rl.on("error", reject);
  });
}

async function run() {
  const { headers, rows } = await readCSV("Mobile-Devices-Scrapper/device_specifications.csv");
  console.log("Headers:", headers);
  const turbo = rows.find(r => r[0].includes("turbo_6_5g"));
  console.log("Turbo has", turbo.length, "columns");
  turbo.forEach((col, i) => {
    console.log(i, col.length > 50 ? col.substring(0, 50) + "..." : col);
  });
}
run();
