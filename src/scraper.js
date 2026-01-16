import pLimit from "p-limit";
import { fetchVehiclePageWithPuppeteer } from "./puppeteerFetcher.js";
import { parseVehicleSpecs } from "./parser.js";
import {
  saveHtmlFile,
  delay,
  logError,
  logSuccess,
  logFailedRegistration,
} from "./utils.js";
import { CONFIG } from "./config.js";

/**
 * Scrapes vehicle specifications with concurrency control and delays
 * @param {string[]} regNumbers - Array of registration numbers to scrape
 * @returns {Promise<Object[]>} Array of scraped data
 */
export async function scrapeVehicles(regNumbers) {
  const limit = pLimit(CONFIG.CONCURRENCY);
  const results = [];
  const errors = [];

  let completed = 0;
  const total = regNumbers.length;

  console.log(`\n🚀 Starting scraping with concurrency: ${CONFIG.CONCURRENCY}`);
  console.log(`📊 Total vehicles to process: ${total}\n`);

  const tasks = regNumbers.map((regNr, index) =>
    limit(async () => {
      try {
        const delayTime =
          Math.random() * (CONFIG.DELAY_MAX - CONFIG.DELAY_MIN) +
          CONFIG.DELAY_MIN;
        await delay(delayTime);

        const { html, finalUrl } = await fetchVehiclePageWithPuppeteer(regNr);

        await saveHtmlFile(regNr, html);

        const specs = parseVehicleSpecs(html, regNr, finalUrl);

        // Validate that we actually have data - at least Bultcirkel must exist
        const hasData = specs.Bultcirkel && specs.Bultcirkel.trim().length > 0;

        if (!hasData) {
          throw new Error(
            `No vehicle data extracted for ${regNr} - page may not have loaded correctly`
          );
        }

        results.push(specs);

        await logSuccess(regNr);

        completed++;
        console.log(`✅ [${completed}/${total}] ${regNr} - Success`);

        return { success: true, regNr, data: specs };
      } catch (error) {
        completed++;
        const errorMessage = `${regNr}: ${error.message}`;
        errors.push({ regNr, error: error.message });

        await logError(errorMessage);
        await logFailedRegistration(regNr, error.message);

        console.log(
          `❌ [${completed}/${total}] ${regNr} - Failed: ${error.message}`
        );

        return { success: false, regNr, error: error.message };
      }
    })
  );

  await Promise.all(tasks);

  console.log(`\n✅ Scraping completed!`);
  console.log(`   Successful: ${results.length}`);
  console.log(`   Failed: ${errors.length}`);

  if (errors.length > 0) {
    console.log(`\n⚠ Failed registrations logged to: logs/failed.log`);
    console.log(`   Detailed error timestamps in: ${CONFIG.ERROR_LOG}`);
  }

  return results;
}

/**
 * Scrapes a single vehicle (useful for testing)
 * @param {string} regNr - Registration number
 * @param {number} index - Index of the vehicle in the scraping process
 * @param {number} total - Total number of vehicles to scrape
 * @returns {Promise<Object>} Scraped data
 */
export async function scrapeVehicle(regNr, index, total) {
  try {
    console.log(`🔄 [${index}/${total}] ${regNr} - Fetching...`);

    const { html, finalUrl } = await fetchVehiclePageWithPuppeteer(regNr);

    await saveHtmlFile(regNr, html);

    const specs = parseVehicleSpecs(html, regNr, finalUrl);

    await logSuccess(regNr);
    console.log(`✅ [${index}/${total}] ${regNr} - Success`);

    return specs;
  } catch (error) {
    await logError(regNr, error.message);
    console.error(`❌ [${index}/${total}] ${regNr} - Failed: ${error.message}`);
    return null;
  }
}

/**
 * Scrapes a single vehicle (useful for testing)
 * @param {string} regNr - Registration number
 * @returns {Promise<Object>} Scraped data
 */
export async function scrapeSingleVehicle(regNr) {
  console.log(`🔍 Scraping single vehicle: ${regNr}`);

  try {
    const { html, finalUrl } = await fetchVehiclePageWithPuppeteer(regNr);
    await saveHtmlFile(regNr, html);
    const specs = parseVehicleSpecs(html, regNr, finalUrl);

    await logSuccess(regNr);
    console.log(`✅ Successfully scraped ${regNr}`);
    return specs;
  } catch (error) {
    const errorMessage = `${regNr}: ${error.message}`;
    await logError(errorMessage);
    await logFailedRegistration(regNr, error.message);
    console.error(`❌ Failed to scrape ${regNr}:`, error.message);
    throw error;
  }
}
