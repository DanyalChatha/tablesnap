# TableSnap — Browser Table-to-CSV/JSON Exporter

TableSnap is a lightweight, cross-browser extension (**Manifest V3**) built for **Firefox** and **Microsoft Edge** that detects HTML `<table>` elements on any webpage and exports them as clean **CSV** or **JSON** files in a single click.

## Purpose

Copying data out of HTML tables manually often breaks formatting, drops columns, or requires tedious spreadsheet cleanup. TableSnap removes that friction by letting analysts, developers, students, and everyday users grab structured web table data directly from the browser—completely client-side, with no external servers or copy-pasting required.

## Features

* **Automatic Table Detection:** Scans the active webpage for HTML `<table>` elements.
* **One-Click Export:** Download any detected table directly as a clean `.csv` or `.json` file.
* **Cross-Browser Support:** Built with **Manifest V3** for **Mozilla Firefox** and **Microsoft Edge**.
* **Privacy-First & Client-Side:** All table parsing and file generation happen locally inside your browser. No data is tracked or sent to a third-party server.
* **Lightweight Stack:** Built with vanilla JavaScript, HTML5, and CSS3 for fast, dependency-free performance.

## Tech Stack

* **JavaScript (ES6+)**
* **HTML5 & CSS3**
* **Browser Extensions API (Manifest V3)**

## How to Download & Install

### Option 1: Install from the Browser Store (Recommended)

If TableSnap is published on the **Firefox Add-ons** store or **Microsoft Edge Add-ons** store, visit the extension listing and click **Add to Firefox** / **Get**.

### Option 2: Download & Load Locally (Developer Mode)

1. **Download the repository:**

   * Click the green **Code** button on GitHub and select **Download ZIP**, then extract the folder—or clone it with Git:

     ```bash
     git clone https://github.com/DanyalChatha/<your-tablesnap-repo>.git
     ```

2. **Load in Microsoft Edge (or Chrome):**

   * Open `edge://extensions` in your address bar.
   * Toggle **Developer mode** on (bottom-left or top-right).
   * Click **Load unpacked** and select the extracted **TableSnap** project folder (the folder containing `manifest.json`).

3. **Load in Mozilla Firefox:**

   * Open `about:debugging#/runtime/this-firefox` in your address bar.
   * Click **Load Temporary Add-on...**
   * Navigate into the **TableSnap** project folder and select `manifest.json`. *(Note: Temporary add-ons in Firefox remain installed until you restart the browser.)*

## How to Use

1. **Open a webpage** that contains one or more HTML tables (e.g., Wikipedia tables, financial reports, stats pages, or documentation).
2. **Click the TableSnap icon** in your browser toolbar (pin it to the toolbar for quicker access).
3. **Select a detected table** if the page has more than one.
4. **Choose your export format** (**CSV** or **JSON**).
5. Your browser will immediately download the structured file, ready to open in Excel, Google Sheets, Python/pandas, or any code editor.

## Permissions & Privacy

* TableSnap only inspects the active tab when you trigger it to detect and extract HTML tables.
* All conversion to CSV/JSON happens locally in your browser memory.

## License

This project is open source and available under the [MIT License](LICENSE).
