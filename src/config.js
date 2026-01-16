import "dotenv/config";

export const CONFIG = {
  API_KEY: process.env.SCRAPINGBEE_API_KEY,
  BASE_URL: "https://www.specialfalgar.se/falgar/falgguiden/",
  CONCURRENCY: 5,
  DELAY_MIN: 500,
  DELAY_MAX: 1000,
  TIMEOUT: 90000,
  INPUT_FILE: "input/vehicles.xlsx",
  // INPUT_FILE: "salman-ready.csv",
  INPUT_FILE_FALLBACK: "input/vehicles.xlsx",
  OUTPUT_HTML_DIR: "output/html",
  OUTPUT_CSV: "output/data/scraped_results.csv",
  ERROR_LOG: "logs/scraping_errors.log",
  FAILED_LOG: "logs/scraping_failed.log",
  SUCCESS_LOG: "logs/scraping_success.log",
  GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID,
  GOOGLE_CREDENTIALS_FILE:
    process.env.GOOGLE_CREDENTIALS_FILE || "credentials.json",
};
