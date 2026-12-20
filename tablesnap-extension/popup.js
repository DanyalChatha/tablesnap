// Cross-browser namespace compatibility
const ext = typeof browser !== "undefined" ? browser : chrome;

// Configuration — replace with your Gumroad product ID & checkout URL when ready
const CONFIG = {
  FREE_ROW_LIMIT: 15,
  GUMROAD_PRODUCT_ID: "OgHrhf0-RjsdJ0bpvT8esA==",
  CHECKOUT_URL: "https://tablesnap1.gumroad.com/l/tablesnap",
};

let extractedTables = [];
let isPro = false;

document.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("buy-link").href = CONFIG.CHECKOUT_URL;

  await loadLicenseState();
  await scanActiveTabTables();

  document
    .getElementById("table-select")
    .addEventListener("change", updateTableMeta);
  document
    .getElementById("export-csv-btn")
    .addEventListener("click", handleExportCSV);
  document
    .getElementById("export-json-btn")
    .addEventListener("click", handleExportJSON);
  document
    .getElementById("activate-btn")
    .addEventListener("click", handleActivateLicense);
  document
    .getElementById("deactivate-btn")
    .addEventListener("click", handleDeactivateLicense);
});

// 1. License State Management
async function loadLicenseState() {
  const data = await ext.storage.local.get(["isPro", "licenseKey"]);
  isPro = Boolean(data.isPro);
  updateProUI();
}

function updateProUI() {
  const badge = document.getElementById("plan-badge");
  const jsonLock = document.getElementById("json-lock");
  const upgradeBox = document.getElementById("upgrade-box");
  const proActiveBox = document.getElementById("pro-active-box");

  if (isPro) {
    badge.textContent = "PRO UNLIMITED";
    badge.className = "badge pro";
    jsonLock.classList.add("hidden");
    upgradeBox.classList.add("hidden");
    proActiveBox.classList.remove("hidden");
  } else {
    badge.textContent = `FREE (${CONFIG.FREE_ROW_LIMIT} rows)`;
    badge.className = "badge free";
    jsonLock.classList.remove("hidden");
    upgradeBox.classList.remove("hidden");
    proActiveBox.classList.add("hidden");
  }
  updateTableMeta();
}

async function handleActivateLicense() {
  const input = document.getElementById("license-input");
  const msg = document.getElementById("license-msg");
  const key = input.value.trim();

  if (!key) {
    msg.textContent = "Please enter a license key.";
    return;
  }

  msg.style.color = "#4b5563";
  msg.textContent = "Verifying license...";

  // Local test key check
  if (key === CONFIG.DEMO_KEY) {
    await ext.storage.local.set({ isPro: true, licenseKey: key });
    isPro = true;
    msg.textContent = "";
    input.value = "";
    updateProUI();
    return;
  }

  // Live Gumroad License Verification
  try {
    const response = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        product_id: CONFIG.GUMROAD_PRODUCT_ID,
        license_key: key,
      }),
    });

    const result = await response.json();

    if (
      result.success &&
      !result.purchase.refunded &&
      !result.purchase.chargebacked
    ) {
      await ext.storage.local.set({ isPro: true, licenseKey: key });
      isPro = true;
      msg.textContent = "";
      input.value = "";
      updateProUI();
    } else {
      msg.style.color = "#dc2626";
      msg.textContent = "Invalid or inactive license key.";
    }
  } catch (err) {
    msg.style.color = "#dc2626";
    msg.textContent = "Network error verifying key. Try again.";
  }
}

async function handleDeactivateLicense() {
  await ext.storage.local.remove(["isPro", "licenseKey"]);
  isPro = false;
  updateProUI();
}

// 2. Active Tab DOM Table Extraction
async function scanActiveTabTables() {
  const statusText = document.getElementById("status-text");
  const tableControls = document.getElementById("table-controls");
  const emptyState = document.getElementById("empty-state");

  try {
    const [tab] = await ext.tabs.query({ active: true, currentWindow: true });

    if (
      !tab ||
      !tab.id ||
      tab.url.startsWith("edge://") ||
      tab.url.startsWith("about:") ||
      tab.url.startsWith("chrome://")
    ) {
      statusText.textContent = "Cannot scan internal browser pages.";
      emptyState.classList.remove("hidden");
      return;
    }

    const results = await ext.scripting.executeScript({
      target: { tabId: tab.id },
      func: scrapeTablesFromDOM,
    });

    extractedTables = results?.[0]?.result || [];

    if (extractedTables.length === 0) {
      statusText.textContent = "Scan complete.";
      emptyState.classList.remove("hidden");
      return;
    }

    statusText.textContent = `Found ${extractedTables.length} table(s) on this page.`;
    const select = document.getElementById("table-select");
    select.innerHTML = "";

    extractedTables.forEach((tbl, idx) => {
      const option = document.createElement("option");
      option.value = idx;
      const previewHeader =
        tbl.headers.slice(0, 3).join(", ") || `Table #${idx + 1}`;
      option.textContent = `Table ${idx + 1}: ${previewHeader} (${tbl.rows.length} rows)`;
      select.appendChild(option);
    });

    tableControls.classList.remove("hidden");
    updateTableMeta();
  } catch (error) {
    statusText.textContent = "Unable to access this page.";
    emptyState.classList.remove("hidden");
  }
}

// Injected directly into the active webpage
function scrapeTablesFromDOM() {
  const tables = Array.from(document.querySelectorAll("table"));
  return tables
    .map((table) => {
      const allRows = Array.from(table.querySelectorAll("tr"));
      if (allRows.length === 0) return null;

      let headers = [];
      const dataRows = [];

      allRows.forEach((tr, rowIndex) => {
        const cells = Array.from(tr.querySelectorAll("th, td")).map((cell) =>
          cell.innerText.replace(/\s+/g, " ").trim(),
        );

        if (cells.every((c) => c === "")) return;

        if (rowIndex === 0 && tr.querySelector("th")) {
          headers = cells;
        } else {
          dataRows.push(cells);
        }
      });

      if (headers.length === 0 && dataRows.length > 0) {
        headers = dataRows.shift();
      }

      if (dataRows.length === 0) return null;

      return { headers, rows: dataRows };
    })
    .filter(Boolean);
}

function getSelectedTable() {
  const idx = parseInt(document.getElementById("table-select").value, 10) || 0;
  return extractedTables[idx];
}

function updateTableMeta() {
  const table = getSelectedTable();
  const metaBox = document.getElementById("table-meta");
  if (!table) return;

  const totalRows = table.rows.length;
  const exportableRows = isPro
    ? totalRows
    : Math.min(totalRows, CONFIG.FREE_ROW_LIMIT);

  metaBox.innerHTML = `
    <strong>Columns:</strong> ${table.headers.length} &nbsp;|&nbsp;
    <strong>Total Rows:</strong> ${totalRows}<br/>
    <strong>Export Limit:</strong> ${exportableRows} of ${totalRows} rows ${!isPro && totalRows > CONFIG.FREE_ROW_LIMIT ? "(Upgrade for all)" : ""}
  `;
}

// 3. Export Formatting & File Download
function handleExportCSV() {
  const table = getSelectedTable();
  if (!table) return;

  const rowsToExport = isPro
    ? table.rows
    : table.rows.slice(0, CONFIG.FREE_ROW_LIMIT);
  const escapeCSV = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

  const csvLines = [
    table.headers.map(escapeCSV).join(","),
    ...rowsToExport.map((row) => row.map(escapeCSV).join(",")),
  ];

  const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  triggerDownload(blob, `tablesnap-export-${Date.now()}.csv`);
}

function handleExportJSON() {
  if (!isPro) {
    const msg = document.getElementById("license-msg");
    msg.style.color = "#dc2626";
    msg.textContent =
      "JSON export requires a Pro license key (try PRO-DEMO-2026).";
    document.getElementById("license-input").focus();
    return;
  }

  const table = getSelectedTable();
  if (!table) return;

  const jsonObjects = table.rows.map((row) => {
    const obj = {};
    table.headers.forEach((header, i) => {
      const key = header || `column_${i + 1}`;
      obj[key] = row[i] ?? "";
    });
    return obj;
  });

  const blob = new Blob([JSON.stringify(jsonObjects, null, 2)], {
    type: "application/json",
  });
  triggerDownload(blob, `tablesnap-export-${Date.now()}.json`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
