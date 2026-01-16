import fs from "fs-extra";
import { createObjectCsvWriter } from "csv-writer";
import { CONFIG } from "./config.js";

/**
 * Ensures all required directories exist
 */
export async function ensureDirectories() {
  await fs.ensureDir("input");
  await fs.ensureDir("output/html");
  await fs.ensureDir("output/data");
  await fs.ensureDir("logs");
  console.log("✓ Directories verified");
}

/**
 * Saves HTML content to file
 * @param {string} regNr - Registration number
 * @param {string} html - HTML content
 */
export async function saveHtmlFile(regNr, html) {
  const filePath = `${CONFIG.OUTPUT_HTML_DIR}/${regNr}.html`;
  await fs.writeFile(filePath, html, "utf-8");
}

/**
 * Exports scraped data to CSV file
 * @param {Object[]} data - Array of scraped data objects
 */
export async function exportToCSV(data) {
  if (data.length === 0) {
    console.log("⚠ No data to export");
    return;
  }

  await fs.ensureDir("output/data");

  const csvWriter = createObjectCsvWriter({
    path: CONFIG.OUTPUT_CSV,
    header: [
      { id: "REG_NR", title: "REG_NR" },
      { id: "FINAL_URL", title: "FINAL_URL" },
      { id: "Rek. Däckdim", title: "Rek. Däckdim" },
      { id: "Bultcirkel", title: "Bultcirkel" },
      { id: "Navhål/CB", title: "Navhål/CB" },
      { id: "Offset/ET", title: "Offset/ET" },
      { id: "Mutter/Bult", title: "Mutter/Bult" },
      { id: "Anmärkning", title: "Anmärkning" },
    ],
  });

  await csvWriter.writeRecords(data);
  console.log(`\n✅ CSV exported to: ${CONFIG.OUTPUT_CSV}`);
  console.log(`   Records written: ${data.length}`);
}

/**
 * Logs successful scrape
 * @param {string} regNr - Registration number
 */
export async function logSuccess(regNr) {
  await fs.ensureDir("logs");
  await fs.appendFile(CONFIG.SUCCESS_LOG, `${regNr}\n`);
}

/**
 * Logs error
 * @param {string} message - Error message
 */
export async function logError(message) {
  await fs.ensureDir("logs");
  const timestamp = new Date().toISOString();
  await fs.appendFile(CONFIG.ERROR_LOG, `[${timestamp}] ${message}\n`);
}

/**
 * Logs failed registration number (simple format)
 * @param {string} regNr - Registration number
 * @param {string} error - Error message
 */
export async function logFailedRegistration(regNr, error) {
  await fs.ensureDir("logs");
  const failedLog = CONFIG.FAILED_LOG || "logs/failed.log";
  await fs.appendFile(failedLog, `${regNr}: ${error}\n`);
}

/**
 * Creates a delay
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Formats timestamp for logging
 * @returns {string} Formatted timestamp
 */
export function getTimestamp() {
  return new Date().toISOString().replace("T", " ").substring(0, 19);
}
