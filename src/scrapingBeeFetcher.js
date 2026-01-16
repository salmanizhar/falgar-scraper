import axios from "axios";
import { CONFIG } from "./config.js";

/**
 * Fetches vehicle page using ScrapingBee with JavaScript scenario
 * This automates form filling and navigation server-side
 * @param {string} regNr - Vehicle registration number
 * @returns {Promise<{html: string, finalUrl: string}>} HTML content and final URL
 */
export async function fetchVehiclePageWithScrapingBee(regNr) {
  const baseUrl = CONFIG.BASE_URL;

  // JavaScript scenario - fill triggers auto-search after 6 characters
  const jsScenario = {
    instructions: [
      { wait: 3000 },
      { fill: ["input[type='text']", regNr] },
      { wait: 25000 }, // Wait 25 seconds for auto-search to complete fully
    ],
  };

  try {
    const response = await axios.get("https://app.scrapingbee.com/api/v1", {
      params: {
        api_key: CONFIG.API_KEY,
        url: baseUrl,
        render_js: true,
        premium_proxy: true,
        country_code: "se",
        js_scenario: JSON.stringify(jsScenario),
        timeout: 90000,
      },
      timeout: 95000,
      maxRedirects: 10,
    });

    // Get final URL from ScrapingBee's header
    const finalUrl = response.headers["spb-final-url"] || baseUrl;

    return {
      html: response.data,
      finalUrl: finalUrl,
    };
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 500) {
        throw new Error(`ScrapingBee server error for ${regNr}`);
      } else if (status === 422) {
        throw new Error(
          `ScrapingBee parameter error: ${JSON.stringify(error.response.data)}`
        );
      } else {
        throw new Error(
          `ScrapingBee HTTP ${status}: ${error.response.statusText}`
        );
      }
    } else if (error.code === "ECONNABORTED") {
      throw new Error(`Request timeout for ${regNr}`);
    } else {
      throw new Error(`Network error: ${error.message}`);
    }
  }
}

/**
 * Test ScrapingBee configuration
 */
export async function testScrapingBee(regNr = "AXC162") {
  try {
    const result = await fetchVehiclePageWithScrapingBee(regNr);
    const hasSpecs =
      result.html.toLowerCase().includes("däckdim") &&
      result.html.toLowerCase().includes("bultcirkel");

    console.log(`\nScrapingBee Test Results for ${regNr}:`);
    console.log(`Final URL: ${result.finalUrl}`);
    console.log(`Contains vehicle specs: ${hasSpecs}`);
    console.log(`HTML length: ${result.html.length} characters`);

    return hasSpecs;
  } catch (error) {
    console.error(`ScrapingBee test failed: ${error.message}`);
    return false;
  }
}
