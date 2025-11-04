const axios = require("axios");
const fs = require('fs');
const path = require('path');

// ================================
// Load EBS Postman Collection
// ================================
let postmanCollection = {};
try {
  const collectionPath = path.resolve(__dirname, '..' ,'..' , 'BTQ EBS.postman_collection.json');
  const collectionContent = fs.readFileSync(collectionPath, 'utf8');
  postmanCollection = JSON.parse(collectionContent);
} catch (error) {
  console.error("Failed to load Postman collection:", error.message);
  // Fallback to environment variables or default hardcoded values if collection fails to load
  postmanCollection = {
    auth: { bearer: [{ value: process.env.EBS_TOKEN || "DEFAULT_HARDCODED_TOKEN_IF_ALL_ELSE_FAILS" }] },
    item: [{ request: { header: [{ key: "apiCode", value: process.env.EBS_API_CODE || "SS1" }, { key: "appVersion", value: process.env.EBS_APP_VERSION || "3.6.0" }] } }]
  };
}

const EBS_BEARER_TOKEN = postmanCollection.auth.bearer[0].value;
const API_CODE = postmanCollection.item[0].request.header.find(h => h.key === "apiCode").value;
const APP_VERSION = postmanCollection.item[0].request.header.find(h => h.key === "appVersion").value;

// ================================
// Configuration
// ================================
const CONFIG = {
  DEFAULT_TOKEN: EBS_BEARER_TOKEN, // Now dynamically loaded
  BASE_URLS: {
    ABSENCE_ACCRUAL: "https://demo.zone.net.sa:5000/stgapi2/Employee/U2hrd2hrYUhORGkxQkpuNlVPUGtZZ1FFNlJYdGhteEtUaVVGZjZYK1c5M01RYVNUNGF6a2hnPT0_A",
    SUBORDINATES: "https://demo.zone.net.sa:5000/stgapi2/Employee/Q1NROWFjZUFiYkZwVlAxYWRQRUR0WDAvcUVhTFlKc3FjNUJQa0VxdlFCT3ZrRFBYOGNtS3lBPT0_A",
    PURCHASING: "https://demo.zone.net.sa:5000/stgapi4/Employee/RWlic1o1ZVRxc3hLRGRJa0ZvMjRJZmNkOTkyTURqWlUxUnc1cUhWcEdsK1V3MHljZjBwMHNRPT0_A"
  },
  HEADERS: {
    "Content-Type": "application/json",
    "Apicode": API_CODE, // Now dynamically loaded
    "Appversion": APP_VERSION, // Now dynamically loaded
  },
  TIMEOUT: 20000
};

// ================================
// API Endpoints
// ================================
const ENDPOINTS = {
  AbsenceHistory: `${CONFIG.BASE_URLS.ABSENCE_ACCRUAL}/Dashboards/DASHBOARD_ABSENCE_HISTORY`,
  AccrualBalances: `${CONFIG.BASE_URLS.ABSENCE_ACCRUAL}/Dashboards/DASHBOARD_ACCRUAL_BALANCES`,
  Subordinates: `${CONFIG.BASE_URLS.SUBORDINATES}/subordinates`,
  WorkItems: `${CONFIG.BASE_URLS.PURCHASING}/Purchasing/PO`,
};

// ================================
// API Helper Function
// ================================
async function fetchEndpoint(name) {
  if (!ENDPOINTS[name]) {
    throw new Error(`Unknown EBS endpoint: ${name}`);
  }

  console.log(`🔹 Fetching EBS endpoint: ${name}`);

  try {
    const response = await axios.get(ENDPOINTS[name], {
      headers: { ...CONFIG.HEADERS, Authorization: `Bearer ${CONFIG.DEFAULT_TOKEN}` },
      timeout: CONFIG.TIMEOUT,
    });
    console.log(`✅ Successfully fetched: ${name}`);
    return response.data;
  } catch (error) {
    handleAxiosError(error, name);
  }
}

// ================================
//  Question Classification
// ================================
function getEbsQueryType(question) {
  const q = question.toLowerCase();
  if (q.match(/(absence|leave|إجاز)/)) return "AbsenceHistory";
  if (q.match(/(balance|accrual|رصيد)/)) return "AccrualBalances";
  if (q.match(/(subordinate|employees|direct reports|report to me|مرؤوس|أشرف|مشرف|إشراف)/)) return "Subordinates";
  return "WorkItems";
}

function isEBSQuestion(question) {
  return /(ebs|leave balance|absence|balance|subordinate|employees|report to me|direct reports|إجاز|رصيد|مرؤوس|أشرف|مشرف|إشراف)/i.test(question);
}

// ================================
// Main Function
// ================================
async function askEBS(question) {
  console.log(`Processing EBS question: "${question}"`);
  const endpoint = getEbsQueryType(question);

  try {
    const data = await fetchEndpoint(endpoint);
    const recordCount = Array.isArray(data) ? data.length : 1;
    console.log(`📊 EBS Data for ${endpoint}: ${recordCount} records found.`);
    return formatEBSResponse(endpoint, data);
  } catch (error) {
    console.error(`❌ Error fetching EBS data: ${error.message}`);
    return `EBS request failed: ${error.message}`;
  }
}

// ================================
// Helpers
// ================================
function formatEBSResponse(endpoint, data) {
  switch (endpoint) {
    case "AbsenceHistory":
      return `✅ Absence History: found ${Array.isArray(data) ? data.length : 1} records.`;
    case "AccrualBalances":
      return `💰 Accrual Balances: ${JSON.stringify(data, null, 2)}`;
    case "Subordinates":
      return `👥 Subordinates: ${JSON.stringify(data, null, 2)}`;
    case "WorkItems":
      return `📦 Work Items: ${JSON.stringify(data, null, 2)}`;
    default:
      return `📄 Data: ${JSON.stringify(data, null, 2)}`;
  }
}

function handleAxiosError(error, endpointName) {
  if (error.response) {
    const msg = `EBS API error (${endpointName}) - Status: ${error.response.status}, Data: ${JSON.stringify(error.response.data)}`;
    console.error(msg);
    throw new Error(`API error (${endpointName}): ${error.response.statusText}`);
  } else if (error.request) {
    console.error(`Network error (${endpointName}) - No response received.`);
    throw new Error("No response from EBS server.");
  } else {
    console.error(`Error setting up request (${endpointName}): ${error.message}`);
    throw new Error(error.message);
  }
}

// ================================
// Exports
// ================================
module.exports = { isEBSQuestion, askEBS };
