import axios from "axios";
import { CONFIG } from "./config.js";

/**
 * Fetches HTML content for a vehicle registration using ScrapingBee API
 * Handles automatic redirects and JavaScript rendering
 * @param {string} regNr - Vehicle registration number
 * @returns {Promise<{html: string, finalUrl: string}>} HTML content and final URL
 */
export async function fetchVehiclePage(regNr) {
  const targetUrl = `${CONFIG.BASE_URL}?regnr=${regNr}`;

  try {
    const response = await axios.get("https://app.scrapingbee.com/api/v1", {
      params: {
        api_key: CONFIG.API_KEY,
        url: targetUrl,
        render_js: true,
        wait: 20000,
        block_ads: true,
        block_resources: false,
        premium_proxy: false,
        forward_headers: true,
      },
      timeout: 90000,
      maxRedirects: 10,
    });

    const finalUrl = response.headers["spb-resolved-url"] || targetUrl;

    return {
      html: response.data,
      finalUrl: finalUrl,
    };
  } catch (error) {
    if (error.response) {
      throw new Error(
        `ScrapingBee API error (${error.response.status}): ${
          error.response.data?.message || error.message
        }`
      );
    } else if (error.code === "ECONNABORTED") {
      throw new Error(`Request timeout after ${CONFIG.TIMEOUT}ms`);
    } else {
      throw new Error(`Network error: ${error.message}`);
    }
  }
}

/**
 * Validates ScrapingBee API key
 * @returns {Promise<boolean>} True if API key is valid
 */
export async function validateApiKey() {
  if (!CONFIG.API_KEY) {
    throw new Error("SCRAPINGBEE_API_KEY is not set in .env file");
  }

  try {
    await axios.get("https://app.scrapingbee.com/api/v1", {
      params: {
        api_key: CONFIG.API_KEY,
        url: "https://www.example.com",
      },
      timeout: 10000,
    });
    return true;
  } catch (error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error("Invalid ScrapingBee API key");
    }
    return true;
  }
}
