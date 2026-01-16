import { google } from "googleapis";
import fs from "fs-extra";
import { CONFIG } from "./config.js";

/**
 * Initializes Google Sheets API client
 * @returns {Promise<Object>} Authenticated sheets API instance
 */
async function getGoogleSheetsClient() {
  const credentialsPath = CONFIG.GOOGLE_CREDENTIALS_FILE;

  if (!(await fs.pathExists(credentialsPath))) {
    throw new Error(`Credentials file not found: ${credentialsPath}`);
  }

  const credentials = JSON.parse(await fs.readFile(credentialsPath, "utf-8"));

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  return sheets;
}

/**
 * Exports scraped data to Google Sheets
 * @param {Object[]} data - Array of scraped data objects
 * @returns {Promise<void>}
 */
export async function exportToGoogleSheets(data) {
  if (!CONFIG.GOOGLE_SHEET_ID) {
    console.log(
      "⚠ Google Sheet ID not configured, skipping Google Sheets export"
    );
    return;
  }

  if (data.length === 0) {
    console.log("⚠ No data to export to Google Sheets");
    return;
  }

  try {
    console.log("\n📊 Exporting to Google Sheets...");

    const sheets = await getGoogleSheetsClient();

    const headers = [
      "regnr",
      "Rek. Däckdim",
      "Bultcirkel",
      "Navhål/CB",
      "Offset/ET",
      "Mutter/Bu",
      "Anmärkning",
    ];

    const rows = data.map((item) => [
      item.REG_NR || "",
      item["Rek. Däckdim"] || "",
      item.Bultcirkel || "",
      item["Navhål/CB"] || "",
      item["Offset/ET"] || "",
      item["Mutter/Bult"] || "",
      item.Anmärkning || "",
    ]);

    const values = [headers, ...rows];

    await sheets.spreadsheets.values.clear({
      spreadsheetId: CONFIG.GOOGLE_SHEET_ID,
      range: "Sheet1!A:Z",
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: CONFIG.GOOGLE_SHEET_ID,
      range: "Sheet1!A1",
      valueInputOption: "RAW",
      requestBody: {
        values: values,
      },
    });

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: CONFIG.GOOGLE_SHEET_ID,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: 0,
                startRowIndex: 0,
                endRowIndex: 1,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 1.0, green: 1.0, blue: 0.0 },
                  textFormat: { bold: true },
                },
              },
              fields: "userEnteredFormat(backgroundColor,textFormat)",
            },
          },
        ],
      },
    });

    console.log(`✅ Google Sheets export complete!`);
    console.log(`   Spreadsheet ID: ${CONFIG.GOOGLE_SHEET_ID}`);
    console.log(`   Records written: ${data.length}`);
    console.log(
      `   URL: https://docs.google.com/spreadsheets/d/${CONFIG.GOOGLE_SHEET_ID}`
    );
  } catch (error) {
    console.error(`❌ Failed to export to Google Sheets: ${error.message}`);

    if (error.message.includes("credentials")) {
      console.error("\n⚠ Google Sheets authentication failed.");
      console.error(
        "   Please ensure you have set up Google Cloud credentials."
      );
      console.error("   See README.md for setup instructions.");
    } else if (error.message.includes("permission")) {
      console.error(
        "\n⚠ Permission denied. Make sure the service account has access to the sheet."
      );
    }

    throw error;
  }
}

/**
 * Appends data to Google Sheets (without clearing existing data)
 * @param {Object[]} data - Array of scraped data objects
 * @returns {Promise<void>}
 */
export async function appendToGoogleSheets(data) {
  if (!CONFIG.GOOGLE_SHEET_ID) {
    console.log(
      "⚠ Google Sheet ID not configured, skipping Google Sheets append"
    );
    return;
  }

  if (data.length === 0) {
    console.log("⚠ No data to append to Google Sheets");
    return;
  }

  try {
    console.log("\n📊 Appending to Google Sheets...");

    const sheets = await getGoogleSheetsClient();

    const rows = data.map((item) => [
      item.REG_NR || "",
      item["Rek. Däckdim"] || "",
      item.Bultcirkel || "",
      item["Navhål/CB"] || "",
      item["Offset/ET"] || "",
      item["Mutter/Bult"] || "",
      item.Anmärkning || "",
    ]);

    await sheets.spreadsheets.values.append({
      spreadsheetId: CONFIG.GOOGLE_SHEET_ID,
      range: "Sheet1!A:G",
      valueInputOption: "RAW",
      requestBody: {
        values: rows,
      },
    });

    console.log(`✅ Google Sheets append complete!`);
    console.log(`   Records appended: ${data.length}`);
  } catch (error) {
    console.error(`❌ Failed to append to Google Sheets: ${error.message}`);
    throw error;
  }
}

/**
 * Validates Google Sheets configuration
 * @returns {Promise<boolean>}
 */
export async function validateGoogleSheetsConfig() {
  if (!CONFIG.GOOGLE_SHEET_ID) {
    return false;
  }

  try {
    const sheets = await getGoogleSheetsClient();

    await sheets.spreadsheets.get({
      spreadsheetId: CONFIG.GOOGLE_SHEET_ID,
    });

    return true;
  } catch (error) {
    console.error(`⚠ Google Sheets validation failed: ${error.message}`);
    return false;
  }
}
