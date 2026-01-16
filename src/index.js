import { readRegistrationNumbers } from "./excelReader.js";
import { validateApiKey } from "./urlResolver.js";
import { scrapeVehicles } from "./scraper.js";
import { exportToCSV, ensureDirectories } from "./utils.js";
import {
  exportToGoogleSheets,
  validateGoogleSheetsConfig,
} from "./googleSheets.js";
import { CONFIG } from "./config.js";

/**
 * Main application entry point
 */
async function main() {
  console.log("=".repeat(60));
  console.log("🚗 Vehicle Wheel Specification Scraper");
  console.log("=".repeat(60));
  console.log();

  try {
    console.log("⚙️  Validating ScrapingBee API key...");
    await validateApiKey();
    console.log("✅ API key is valid\n");

    const hasGoogleSheets = await validateGoogleSheetsConfig();
    if (hasGoogleSheets) {
      console.log("✅ Google Sheets configured and accessible\n");
    } else {
      console.log(
        "⚠️  Google Sheets not configured (will export to CSV only)\n"
      );
    }

    await ensureDirectories();
    console.log();

    const regNumbers = readRegistrationNumbers();

    if (regNumbers.length === 0) {
      console.error("❌ No valid registration numbers found in input file");
      process.exit(1);
    }

    console.log(`📋 Configuration:`);
    console.log(`   Concurrency: ${CONFIG.CONCURRENCY}`);
    console.log(`   Delay: ${CONFIG.DELAY_MIN}-${CONFIG.DELAY_MAX}ms`);
    console.log(`   Timeout: ${CONFIG.TIMEOUT}ms`);
    console.log();

    const startTime = Date.now();

    const results = await scrapeVehicles(regNumbers);

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    if (results.length > 0) {
      await exportToCSV(results);

      if (hasGoogleSheets) {
        try {
          await exportToGoogleSheets(results);
        } catch (error) {
          console.error(
            "⚠️  Google Sheets export failed, but CSV was saved successfully"
          );
        }
      }
    } else {
      console.log("\n⚠️  No successful scrapes, skipping export");
    }

    console.log("\n" + "=".repeat(60));
    console.log("📊 SUMMARY");
    console.log("=".repeat(60));
    console.log(`Total Processed: ${regNumbers.length}`);
    console.log(`Successful: ${results.length}`);
    console.log(`Failed: ${regNumbers.length - results.length}`);
    console.log(`Duration: ${duration}s`);
    console.log(
      `Average: ${(duration / regNumbers.length).toFixed(2)}s per vehicle`
    );
    console.log("=".repeat(60));

    console.log("\n✅ Scraping completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Fatal Error:", error.message);
    console.error("\nStack Trace:", error.stack);
    process.exit(1);
  }
}

main();
