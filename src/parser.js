import * as cheerio from "cheerio";

/**
 * Parses HTML and extracts vehicle wheel specifications
 * @param {string} html - HTML content to parse
 * @param {string} regNr - Vehicle registration number
 * @param {string} finalUrl - Final URL after redirects
 * @returns {Object} Extracted specifications
 */
export function parseVehicleSpecs(html, regNr, finalUrl) {
  const $ = cheerio.load(html);
  const specsMap = {};

  // Extract from dl/dt/dd structure (definition lists)
  $("dl").each((_, dl) => {
    let currentKey = null;
    $(dl)
      .children()
      .each((_, child) => {
        const tagName = child.tagName.toLowerCase();
        if (tagName === "dt") {
          currentKey = $(child).text().trim();
        } else if (tagName === "dd" && currentKey) {
          let value = $(child).text().trim();
          // Clean up line breaks and extra spaces
          value = value.replace(/\s+/g, " ").trim();
          if (value && !specsMap[currentKey]) {
            specsMap[currentKey] = value;
          }
        }
      });
  });

  // Extract tire dimensions specifically (they're in a dd with br tags)
  const tireDimDD = $('dt:contains("Rek. Däckdim")').next("dd");
  if (tireDimDD.length > 0) {
    const tireDimensions = [];
    tireDimDD
      .html()
      .split("<br>")
      .forEach((line) => {
        const cleaned = $(line).text().trim();
        if (cleaned && /^\d{3}\/\d{2}[A-Z]\d{2}/.test(cleaned)) {
          tireDimensions.push(cleaned);
        }
      });
    if (tireDimensions.length > 0) {
      specsMap["Rek. Däckdim"] = tireDimensions.join(", ");
    }
  }

  return {
    REG_NR: regNr,
    FINAL_URL: finalUrl,
    "Rek. Däckdim": specsMap["Rek. Däckdim"] || "",
    Bultcirkel: specsMap["Bultcirkel"] || "",
    "Navhål/CB": specsMap["Navhål/CB"] || "",
    "Offset/ET": specsMap["Offset/ET"] || "",
    "Mutter/Bult": specsMap["Mutter/Bult"] || "",
    Anmärkning: specsMap["Anmärkning"] || "",
  };
}

/**
 * Normalizes extracted values by cleaning whitespace and formatting
 * @param {string} value - Raw extracted value
 * @returns {string} Normalized value
 */
function normalizeValue(value) {
  return value.replace(/\s+/g, " ").replace(/\n/g, " ").trim();
}

/**
 * Extracts all specifications from HTML for debugging
 * @param {string} html - HTML content
 * @returns {Object} All found specifications
 */
export function extractAllSpecs(html) {
  const $ = cheerio.load(html);
  const allSpecs = {};

  $("tr").each((_, row) => {
    const key = $(row).find("th").text().trim();
    const value = $(row).find("td").text().trim();
    if (key && value) {
      allSpecs[key] = normalizeValue(value);
    }
  });

  return allSpecs;
}
