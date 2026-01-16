import puppeteer from "puppeteer";
import { CONFIG } from "./config.js";

/**
 * Fetches vehicle page using Puppeteer for full JavaScript support
 * Handles redirects and waits for dynamic content to load
 * @param {string} regNr - Vehicle registration number
 * @returns {Promise<{html: string, finalUrl: string}>} HTML content and final URL
 */
export async function fetchVehiclePageWithPuppeteer(regNr) {
  const targetUrl = `${CONFIG.BASE_URL}?regnr=${regNr}`;
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-first-run",
        "--no-zygote",
        "--disable-gpu",
      ],
      protocolTimeout: 120000,
    });

    const page = await browser.newPage();
    await page.setDefaultNavigationTimeout(60000);

    // Set a realistic user agent
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    // Navigate directly with the regnr parameter
    await page.goto(targetUrl, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    // Wait for page to stabilize
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Check if we're on the search page (need to interact)
    const hasInput = await page.$('input[type="text"]');
    if (hasInput) {
      // Clear and type registration number
      await page.evaluate(() => {
        const input = document.querySelector('input[type="text"]');
        if (input) input.value = "";
      });

      await page.type('input[type="text"]', regNr, { delay: 60 });
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Press Enter and wait for navigation
      await page.keyboard.press("Enter");

      // Wait longer for page to start navigating
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // Wait for vehicle specs or failure indicators
      let specsFound = false;
      for (let i = 0; i < 35; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Check if we have vehicle specs (dt elements with actual data)
        try {
          const hasSpecs = await page.evaluate(() => {
            const dtElements = document.querySelectorAll("dt");
            if (dtElements.length === 0) return false;

            // Check for actual spec text
            for (const dt of dtElements) {
              const text = dt.textContent.trim();
              if (
                text.includes("Däckdim") ||
                text.includes("Bultcirkel") ||
                text.includes("Navhål")
              ) {
                return true;
              }
            }
            return false;
          });

          if (hasSpecs) {
            specsFound = true;
            break;
          }

          // Check if still on search page (but only after waiting longer)
          const onSearchPage = await page.evaluate(() => {
            return document.body.textContent.includes(
              "Välj fabrikat och bilmodell"
            );
          });

          if (onSearchPage && i > 25) {
            // Stayed on search page for 12+ seconds - registration not recognized
            throw new Error(
              `Vehicle ${regNr} not found - stayed on search page`
            );
          }
        } catch (e) {
          // Context destroyed during navigation - continue waiting
          if (e.message.includes("Execution context was destroyed")) {
            continue;
          }
          throw e;
        }
      }

      if (!specsFound) {
        throw new Error(`Vehicle specs did not load for ${regNr}`);
      }

      // Additional wait for dynamic content
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } else {
      // Already redirected, wait for content
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    const finalUrl = page.url();
    const html = await page.content();

    await browser.close();

    return {
      html,
      finalUrl,
    };
  } catch (error) {
    if (browser) {
      await browser.close();
    }
    throw new Error(`Puppeteer error: ${error.message}`);
  }
}

/**
 * Test function to verify Puppeteer setup
 */
export async function testPuppeteer() {
  try {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto("https://www.example.com");
    await browser.close();
    return true;
  } catch (error) {
    throw new Error(`Puppeteer test failed: ${error.message}`);
  }
}
