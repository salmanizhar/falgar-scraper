import XLSX from "xlsx";
import fs from "fs-extra";
import { CONFIG } from "./config.js";

/**
 * Reads registration numbers from CSV or Excel file
 * Tries registrations.csv first, falls back to vehicles.xlsx
 * @returns {string[]} Array of valid registration numbers
 */
export function readRegistrationNumbers() {
  let inputFile = CONFIG.INPUT_FILE;

  if (!fs.existsSync(inputFile)) {
    console.log(`⚠ ${inputFile} not found, trying fallback file...`);
    inputFile = CONFIG.INPUT_FILE_FALLBACK;

    if (!fs.existsSync(inputFile)) {
      throw new Error(
        `No input file found. Please create ${CONFIG.INPUT_FILE} or ${CONFIG.INPUT_FILE_FALLBACK}`
      );
    }
  }

  console.log(`📂 Reading registration numbers from: ${inputFile}`);

  const workbook = XLSX.readFile(inputFile, {
    FS: ";",
    raw: false,
  });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const regNumbers = rows
    .map((row) =>
      String(row.REG_NR || "")
        .trim()
        .toUpperCase()
    )
    .filter((regNr) => regNr && /^[A-Z0-9]{3,7}$/.test(regNr));

  const uniqueRegNumbers = [...new Set(regNumbers)];

  console.log(
    `✓ Found ${uniqueRegNumbers.length} unique valid registration numbers (${rows.length} total rows)`
  );

  return uniqueRegNumbers;
}
