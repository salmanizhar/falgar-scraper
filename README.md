# Vehicle Wheel Specification Scraper

A production-ready Node.js web scraping system that extracts vehicle wheel specifications from [specialfalgar.se](https://www.specialfalgar.se/) using ScrapingBee API.

## Features

- ✅ **Bulk Processing**: Handles 25,000+ registration numbers
- ✅ **ScrapingBee Integration**: JavaScript rendering and automatic redirect handling
- ✅ **Concurrency Control**: Process up to 5 vehicles simultaneously
- ✅ **Rate Limiting**: Built-in 1-2 second delays between requests
- ✅ **HTML Archiving**: Saves every page for reference
- ✅ **CSV Export**: Properly escaped output for Excel compatibility
- ✅ **Google Sheets Integration**: Direct export to Google Sheets (optional)
- ✅ **Error Handling**: Continues processing even when individual scrapes fail
- ✅ **Comprehensive Logging**: Success and error logs with timestamps
- ✅ **Modular Architecture**: Clean, maintainable code structure

## Project Structure

```
specialfalgar-scraper/
├── src/
│   ├── index.js           # Main application entry point
│   ├── config.js          # Configuration settings
│   ├── excelReader.js     # CSV/Excel input processor
│   ├── urlResolver.js     # ScrapingBee API integration
│   ├── scraper.js         # Concurrent scraping orchestrator
│   ├── parser.js          # HTML parsing & data extraction
│   ├── googleSheets.js    # Google Sheets export integration
│   └── utils.js           # Utility functions (CSV, logging, etc.)
├── input/
│   └── registrations.csv  # Input file (or vehicles.xlsx)
├── output/
│   ├── html/              # Saved HTML pages
│   └── data/
│       └── scraped_results.csv
├── logs/
│   ├── success.log        # Successfully scraped registrations
│   └── errors.log         # Failed registrations with timestamps
├── .env                   # API key (DO NOT commit)
├── .env.example           # Environment template
├── package.json
└── README.md
```

## Installation

### Prerequisites

- Node.js 18+ (ES modules required)
- ScrapingBee API key ([Get one here](https://www.scrapingbee.com/))

### Setup

1. **Clone or navigate to the project directory**

   ```bash
   cd specialfalgar-scraper
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   # Copy the example file
   copy .env.example .env

   # Edit .env and add your ScrapingBee API key
   # SCRAPINGBEE_API_KEY=your_actual_api_key_here

   # Optional: Add Google Sheets ID for direct export
   # GOOGLE_SHEET_ID=your_spreadsheet_id_here
   ```

   **For Google Sheets integration**, see [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md) for detailed setup instructions.

4. **Prepare input file**

   Create `input/registrations.csv` with the following format:

   ```csv
   REG_NR
   ABC123
   XYZ789
   ```

   **Alternative**: Place an Excel file at `input/vehicles.xlsx` with a `REG_NR` column.

## Usage

### Run the scraper

```bash
npm start
```

### Expected Output

The scraper will:

1. Validate your ScrapingBee API key
2. Read registration numbers from input file
3. Scrape vehicle specifications with concurrency control
4. Save HTML pages to `output/html/{REG_NR}.html`
5. Export data to `output/data/scraped_results.csv`
6. Log results to `logs/success.log` and `logs/errors.log`

### Example Console Output

```
============================================================
🚗 Vehicle Wheel Specification Scraper
============================================================

⚙️  Validating ScrapingBee API key...
✅ API key is valid

✓ Directories verified
📂 Reading registration numbers from: input/vehicles.xlsx
✓ Found 150 unique valid registration numbers (150 total rows)

📋 Configuration:
   Concurrency: 5
   Delay: 1000-2000ms
   Timeout: 60000ms

🚀 Starting scraping with concurrency: 5
📊 Total vehicles to process: 150

✅ [1/150] ABC123 - Success
✅ [2/150] XYZ789 - Success
❌ [3/150] INVALID - Failed: ScrapingBee API error (404): Not found
...

✅ Scraping completed!
   Successful: 148
   Failed: 2

✅ CSV exported to: output/data/scraped_results.csv
   Records written: 148

============================================================
📊 SUMMARY
============================================================
Total Processed: 150
Successful: 148
Failed: 2
Duration: 312.45s
Average: 2.08s per vehicle
============================================================

✅ Scraping completed successfully!
```

## Output Format

### CSV & Google Sheets Columns

The `scraped_results.csv` file and Google Sheets contain:

| Column         | Description                 |
| -------------- | --------------------------- |
| `REG_NR`       | Vehicle registration number |
| `FINAL_URL`    | Final URL after redirects   |
| `Rek. Däckdim` | Recommended tire dimension  |
| `Bultcirkel`   | Bolt circle pattern (PCD)   |
| `Navhål/CB`    | Center bore diameter        |
| `Offset/ET`    | Wheel offset                |
| `Mutter/Bult`  | Nut/bolt specification      |
| `Anmärkning`   | Remarks/notes               |

## Configuration

Edit `src/config.js` to customize:

```javascript
export const CONFIG = {
  API_KEY: process.env.SCRAPINGBEE_API_KEY,
  BASE_URL: "https://www.specialfalgar.se/",
  CONCURRENCY: 5, // Max concurrent requests
  DELAY_MIN: 1000, // Minimum delay (ms)
  DELAY_MAX: 2000, // Maximum delay (ms)
  TIMEOUT: 60000, // Request timeout (ms)
  // ... other settings
};
```

## Error Handling

- **Invalid registration numbers** are filtered out automatically
- **Failed scrapes** are logged to `logs/errors.log` with timestamps
- **The script continues** processing remaining vehicles even if some fail
- **API errors** are caught and logged with detailed messages

## Troubleshooting

### "Invalid ScrapingBee API key"

- Check that your `.env` file exists and contains a valid API key
- Verify the key at [ScrapingBee Dashboard](https://app.scrapingbee.com/)

### "No input file found"

- Ensure `input/registrations.csv` or `input/vehicles.xlsx` exists
- Check that the file contains a `REG_NR` column

### "Request timeout"

- Increase `TIMEOUT` in `src/config.js`
- Check your internet connection

### Low success rate

- Verify the target website is accessible
- Check ScrapingBee account credits
- Review `logs/errors.log` for patterns

## Performance

- **Concurrency**: 5 requests at a time (configurable)
- **Delays**: Random 1-2 seconds between requests
- **Estimated time**: ~2 seconds per vehicle on average
- **25,000 vehicles**: Approximately 14 hours

## Dependencies

```json
{
  "axios": "^1.6.0", // HTTP client
  "cheerio": "^1.0.0-rc.12", // HTML parsing
  "csv-writer": "^1.6.0", // CSV export
  "dotenv": "^16.3.1", // Environment variables
  "fs-extra": "^11.2.0", // File system utilities
  "googleapis": "^128.0.0", // Google Sheets API
  "p-limit": "^5.0.0", // Concurrency control
  "xlsx": "^0.18.5" // Excel file support
}
```

## License

ISC

## Support

For issues or questions:

1. Check `logs/errors.log` for detailed error messages
2. Review this README for troubleshooting steps
3. Verify your ScrapingBee account has sufficient credits

---

**Note**: This scraper is designed for legitimate data extraction. Always respect website terms of service and rate limits.
