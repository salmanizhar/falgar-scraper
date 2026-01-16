# Changelog

## [2.0.0] - Google Sheets Integration

### Added

- **Google Sheets Export**: Direct export to Google Sheets via Google Sheets API
- **`src/googleSheets.js`**: New module for Google Sheets integration
  - `exportToGoogleSheets()` - Replaces sheet data with new results
  - `appendToGoogleSheets()` - Appends data without clearing existing rows
  - `validateGoogleSheetsConfig()` - Validates Google Sheets setup
- **Google Cloud Service Account Support**: Authentication via credentials.json
- **Automatic Sheet Formatting**: Yellow header row with bold text
- **GOOGLE_SHEETS_SETUP.md**: Complete setup guide for Google Sheets integration
- **Dual Export**: Exports to both CSV and Google Sheets (if configured)

### Changed

- **`src/index.js`**: Added Google Sheets validation and export workflow
- **`src/config.js`**: Added `GOOGLE_SHEET_ID` and `GOOGLE_CREDENTIALS_FILE` settings
- **`.env`**: Added `GOOGLE_SHEET_ID` configuration
- **`.env.example`**: Added Google Sheets configuration template
- **`.gitignore`**: Added `credentials.json` to prevent credential leaks
- **`package.json`**: Added `googleapis` dependency
- **README.md**: Updated with Google Sheets integration information
- **QUICKSTART.md**: Added Google Sheets setup section

### Technical Details

- Google Sheets API v4 integration
- Supports both service account and application default credentials
- Graceful fallback to CSV-only if Google Sheets is not configured
- Error handling ensures CSV export succeeds even if Google Sheets fails

---

## [1.0.0] - Initial Release

### Features

- ScrapingBee API integration for web scraping
- Concurrent scraping with configurable limits (default: 5)
- Rate limiting with 1-2 second delays
- HTML page archiving
- CSV export with proper escaping
- Excel/CSV input file support
- Comprehensive error logging
- Success/failure tracking
- Modular ES6+ architecture

### Modules

- `src/index.js` - Main orchestrator
- `src/config.js` - Configuration management
- `src/excelReader.js` - Input file processing
- `src/urlResolver.js` - ScrapingBee API client
- `src/scraper.js` - Concurrent scraping engine
- `src/parser.js` - HTML parsing and data extraction
- `src/utils.js` - Utility functions (CSV, logging)

### Output

- CSV file: `output/data/scraped_results.csv`
- HTML files: `output/html/{REG_NR}.html`
- Success log: `logs/success.log`
- Error log: `logs/errors.log`
