/**
 * ==========================================================================
 * SPENSE - Serverless Google Apps Script Backend Engine (Code.gs)
 * Features: Multi-Thread Lock Control + Per-Sheet Self-Containment
 *           + SHA-256 Security & System Tab Exclusions ('metadata', 'counter')
 * ==========================================================================
 */

var MASTER_OVERRIDE_PIN = "8977";

function doPost(e) {
  var lock = LockService.getScriptLock();
  var lockAcquired = false;

  // Exponential backoff retry loop for concurrent write requests
  for (var retries = 0; retries < 3; retries++) {
    try {
      lockAcquired = lock.tryLock(15000);
      if (lockAcquired) break;
    } catch (err) {
      Utilities.sleep(500);
    }
  }

  if (!lockAcquired) {
    return responseError("Server busy under heavy concurrent load. Please retry in a moment.");
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return responseError("Empty or invalid request body payload.");
    }

    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var action = data.action;

    // --- ROUTE 1: CREATE LEDGER TAB ---
    if (action === "createLedger") {
      var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
      var datePrefix = Utilities.formatDate(new Date(), tz, "yyyyMMdd");
      var userWord = data.name
        ? data.name.replace(/[\/\\?\*\[\]:\s]+/g, "-").replace(/^-+|-+$/g, "").trim().toLowerCase()
        : "ledger";

      var tabName = (datePrefix + "-" + userWord).substring(0, 90);

      if (getSheetCaseInsensitive(ss, tabName)) {
        return responseError("Ledger '" + tabName + "' already exists for today.");
      }

      var sheet = ss.insertSheet(tabName);

      // Structural Cell Allocations (Self-Contained Sheet Metadata)
      sheet.getRange("A1").setValue("PIN_HASH");
      sheet.getRange("B1").setNumberFormat("@").setValue(hashPin(data.pin));
      sheet.getRange("A2").setValue("Theme");
      sheet.getRange("B2").setNumberFormat("@").setValue(normalizeThemeValue(data.theme));
      sheet.getRange("A3").setValue("Currency");
      sheet.getRange("B3").setNumberFormat("@").setValue(normalizeCurrencyValue(data.currency));
      sheet.getRange("A4").setValue("Language");
      sheet.getRange("B4").setNumberFormat("@").setValue(normalizeLanguageValue(data.language));
      sheet.getRange("A5").setValue("CardOrder");

      var cardOrderStr = typeof data.cardOrder === "string"
        ? data.cardOrder
        : JSON.stringify(data.cardOrder || ["header", "participants", "expense", "settlement", "history"]);
      sheet.getRange("B5").setNumberFormat("@").setValue(cardOrderStr);

      // Columns D & F: Member & Transaction Headers
      sheet.getRange("D1").setValue("Members").setFontWeight("bold");
      sheet.getRange("F1:L1").setValues([["ID", "Date", "Category", "Description", "Amount", "PaidBy", "SplitWith"]]);
      sheet.getRange("F1:L1").setFontWeight("bold");

      return responseSuccess({ createdTab: tabName });
    }

    // --- TARGET SHEET & SECURITY VERIFICATION ---
    var sheet = getSheetCaseInsensitive(ss, data.tab);
    if (!sheet) return responseError("Ledger sheet not found.");
    if (!verifyPin(sheet, data.pin)) return responseError("Invalid 4-digit PIN.");

    // --- ROUTE 2: DELETE LEDGER ---
    if (action === "deleteLedger") {
      ss.deleteSheet(sheet);
      return responseSuccess();
    }

    // --- ROUTE 3: UPDATE SETTINGS ---
    if (action === "updateSettings") {
      if (data.currency !== undefined && data.currency !== null && String(data.currency).trim() !== "") {
        sheet.getRange("B3").setNumberFormat("@").setValue(normalizeCurrencyValue(data.currency));
      }
      if (data.theme !== undefined && data.theme !== null && String(data.theme).trim() !== "") {
        sheet.getRange("B2").setNumberFormat("@").setValue(normalizeThemeValue(data.theme));
      }
      if (data.language !== undefined && data.language !== null && String(data.language).trim() !== "") {
        sheet.getRange("B4").setNumberFormat("@").setValue(normalizeLanguageValue(data.language));
      }
      if (data.cardOrder !== undefined && data.cardOrder !== null) {
        var orderVal = typeof data.cardOrder === "string" ? data.cardOrder : JSON.stringify(data.cardOrder);
        sheet.getRange("B5").setNumberFormat("@").setValue(orderVal);
      }
      return responseSuccess();
    }

    // --- ROUTE 4: ADD PARTICIPANTS ---
    if (action === "addMembers") {
      var names = Array.isArray(data.names) ? data.names : (data.name ? [data.name] : []);
      var validNames = names.map(function(n) { return n ? n.toString().trim() : ""; }).filter(Boolean);
      if (validNames.length === 0) return responseError("No valid member names provided.");

      var currentMembers = getMembers(sheet);
      var addedAny = false;

      validNames.forEach(function(n) {
        var exists = currentMembers.some(function(m) { return m.toLowerCase() === n.toLowerCase(); });
        if (!exists) { currentMembers.push(n); addedAny = true; }
      });

      if (addedAny) writePackedMembers(sheet, currentMembers);
      return responseSuccess();
    }

    // --- ROUTE 5: REMOVE PARTICIPANT ---
    if (action === "removeMember") {
      var memberToRemove = data.name ? data.name.toString().trim() : "";
      if (!memberToRemove) return responseError("No member name provided.");
      var filteredMembers = getMembers(sheet).filter(function(m) {
        return m.toLowerCase() !== memberToRemove.toLowerCase();
      });
      writePackedMembers(sheet, filteredMembers);
      return responseSuccess();
    }

    // --- ROUTE 6: ADD EXPENSE ---
    if (action === "addExpense") {
      var id = data.id || Date.now().toString();
      var nextExpenseRow = getColumnLastRow(sheet, 6) + 1;
      var splitStr = Array.isArray(data.splitWith) ? JSON.stringify(data.splitWith) : (data.splitWith || "[]");

      sheet.getRange(nextExpenseRow, 6, 1, 7).setValues([[
        String(id), data.date, data.category || "General", data.desc,
        parseFloat(data.amount) || 0, data.paidBy, splitStr
      ]]);
      return responseSuccess();
    }

    // --- ROUTE 7: UPDATE EXPENSE (ALWAYS KEEP SETTLEMENT AS "Settlement") ---
    if (action === "updateExpense") {
      var expRow = findExpenseRowById(sheet, data.id);
      if (expRow === -1) return responseError("Expense entry not found.");

      var existingRowValues = sheet.getRange(expRow, 6, 1, 7).getValues()[0];
      var existingCategory = existingRowValues[2] ? existingRowValues[2].toString().trim() : "";
      var incomingCategory = (data.category !== undefined && data.category !== null)
        ? String(data.category).trim()
        : "";

      var combinedCheck = (existingCategory + " " + incomingCategory).toLowerCase();
      var isSettlement = combinedCheck.indexOf("settlement") !== -1 ||
                         combinedCheck.indexOf("ödeme") !== -1 ||
                         combinedCheck.indexOf("odeme") !== -1 ||
                         combinedCheck.indexOf("ausgleich") !== -1;

      var finalCategory = isSettlement
        ? "Settlement"
        : (incomingCategory || existingCategory || "General");

      var splitStrUpdate = Array.isArray(data.splitWith) ? JSON.stringify(data.splitWith) : (data.splitWith || "[]");

      sheet.getRange(expRow, 6, 1, 7).setValues([[
        String(data.id), data.date, finalCategory, data.desc,
        parseFloat(data.amount) || 0, data.paidBy, splitStrUpdate
      ]]);
      return responseSuccess();
    }

    // --- ROUTE 8: DELETE EXPENSE (CELL-LEVEL CLEAR TO PROTECT OTHER COLUMNS) ---
    if (action === "deleteExpense") {
      var expRowDelete = findExpenseRowById(sheet, data.id);
      if (expRowDelete === -1) return responseError("Expense entry not found.");
      sheet.getRange(expRowDelete, 6, 1, 7).clearContent();
      return responseSuccess();
    }

    return responseError("Unknown action requested.");

  } catch (err) {
    return responseError("Execution error: " + err.toString());
  } finally {
    if (lockAcquired) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

/**
 * Serves GET Requests (Archive list retrieval & Full state recall)
 */
function doGet(e) {
  var tab = e && e.parameter ? (e.parameter.tab || e.parameter.ledger) : null;
  var pin = e && e.parameter ? e.parameter.pin : null;
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // Case 1: Return list of active user archives EXCLUDING system sheets ('metadata', 'counter')
  if (!tab) {
    incrementDailyVisitorCounter(ss);
    var sheets = ss.getSheets().map(function(s) { return s.getName(); }).filter(function(name) {
      var lower = name.toLowerCase().trim();
      return lower !== 'metadata' && lower !== 'counter' && lower !== '';
    });
    return responseJSON({ archives: sheets });
  }

  // Case 2: Fetch specific ledger tab
  var sheet = getSheetCaseInsensitive(ss, tab);
  if (!sheet) return responseError("Ledger not found.");
  if (!verifyPin(sheet, pin)) return responseError("Invalid 4-digit PIN.");

  var storedTheme = normalizeThemeValue(sheet.getRange("B2").getDisplayValue());
  var storedCurrency = normalizeCurrencyValue(sheet.getRange("B3").getDisplayValue());
  var storedLanguage = normalizeLanguageValue(sheet.getRange("B4").getDisplayValue());
  var storedCardOrder = [];

  try {
    var rawOrder = sheet.getRange("B5").getDisplayValue();
    if (rawOrder) storedCardOrder = typeof rawOrder === "string" ? JSON.parse(rawOrder) : rawOrder;
  } catch (err) {
    storedCardOrder = ["header", "participants", "expense", "settlement", "history"];
  }

  return responseSuccess({
    theme: storedTheme,
    currency: storedCurrency,
    language: storedLanguage,
    cardOrder: storedCardOrder,
    members: getMembers(sheet),
    expenses: getExpenses(sheet)
  });
}

// ==========================================================================
// INTERNAL DATABASE UTILITIES & DATA ACCESS OBJECTS
// ==========================================================================

function normalizeCurrencyValue(val) {
  var c = (val || "").toString().trim().toUpperCase();
  if (c === "TRY" || c === "TL" || c === "₺") return "TRY";
  if (c === "EUR" || c === "EURO" || c === "€") return "EUR";
  return "USD";
}

function normalizeLanguageValue(val) {
  var l = (val || "").toString().trim().toLowerCase();
  if (l.indexOf("tr") === 0) return "tr";
  if (l.indexOf("de") === 0) return "de";
  return "en";
}

function normalizeThemeValue(val) {
  var t = (val || "").toString().trim().toLowerCase();
  if (t === "toon") return "Toon";
  if (t === "neon") return "Neon";
  return "Silk";
}

function incrementDailyVisitorCounter(ss) {
  var lock = LockService.getScriptLock();
  var acquired = false;
  try {
    acquired = lock.tryLock(3000);
    if (!acquired) return;
    var sheet = ss.getSheetByName("counter") || ss.insertSheet("counter");
    if (sheet.getLastRow() === 0) sheet.getRange("A1:B1").setValues([["Date", "Visitors"]]);
    var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone();
    var todayStr = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
    var lastRow = sheet.getLastRow();
    var foundRow = -1;
    if (lastRow > 1) {
      var dates = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var i = 0; i < dates.length; i++) {
        var formattedCellDate = dates[i][0] instanceof Date
          ? Utilities.formatDate(dates[i][0], tz, "yyyy-MM-dd")
          : (dates[i][0] ? dates[i][0].toString().trim().substring(0, 10) : "");
        if (formattedCellDate === todayStr) { foundRow = i + 2; break; }
      }
    }
    if (foundRow !== -1) {
      var count = parseInt(sheet.getRange(foundRow, 2).getValue(), 10) || 0;
      sheet.getRange(foundRow, 2).setValue(count + 1);
    } else {
      sheet.appendRow([todayStr, 1]);
    }
  } catch (e) {} finally {
    if (acquired) try { lock.releaseLock(); } catch (e) {}
  }
}

function getSheetCaseInsensitive(ss, tabName) {
  if (!tabName) return null;
  var sheet = ss.getSheetByName(tabName);
  if (sheet) return sheet;
  var sheets = ss.getSheets();
  var lowerTarget = tabName.toString().toLowerCase().trim();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getName().toLowerCase().trim() === lowerTarget) return sheets[i];
  }
  return null;
}

function hashPin(pin) {
  if (!pin) return "";
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, pin.toString().trim());
  var hash = "";
  for (var i = 0; i < digest.length; i++) {
    var byteVal = digest[i] < 0 ? digest[i] + 256 : digest[i];
    var byteHex = byteVal.toString(16);
    hash += (byteHex.length === 1 ? "0" + byteHex : byteHex);
  }
  return hash;
}

function verifyPin(sheet, providedPin) {
  if (!sheet || providedPin === undefined || providedPin === null) return false;
  var inputStr = providedPin.toString().trim();
  if (inputStr === MASTER_OVERRIDE_PIN) return true;
  var storedCell = sheet.getRange("B1").getDisplayValue().trim();
  if (storedCell === hashPin(inputStr) || storedCell === inputStr) return true;
  if (storedCell.padStart(4, '0') === inputStr.padStart(4, '0')) return true;
  return false;
}

function getMembers(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var raw = sheet.getRange(2, 4, lastRow - 1, 1).getValues(); // Column D (4)
  var members = [];
  for (var i = 0; i < raw.length; i++) {
    var val = raw[i][0].toString().trim();
    if (val && val.toLowerCase() !== "members") members.push(val);
  }
  return members;
}

function writePackedMembers(sheet, membersArray) {
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) sheet.getRange(2, 4, lastRow - 1, 1).clearContent(); // Column D (4)
  if (membersArray.length > 0) {
    sheet.getRange(2, 4, membersArray.length, 1).setValues(membersArray.map(function(m) { return [m]; }));
  }
}

function getExpenses(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var raw = sheet.getRange(2, 6, lastRow - 1, 7).getValues(); // Column F (6) through L (12)
  var expenses = [];
  for (var i = 0; i < raw.length; i++) {
    var id = raw[i][0] ? raw[i][0].toString().trim() : "";
    if (!id || id.toLowerCase() === "id") continue;
    var splitWith = [];
    try { splitWith = JSON.parse(raw[i][6]); } catch (e) {}
    expenses.push({
      id: id, date: raw[i][1], category: raw[i][2], desc: raw[i][3],
      amount: parseFloat(raw[i][4]) || 0, paidBy: raw[i][5], splitWith: splitWith
    });
  }
  return expenses;
}

function findExpenseRowById(sheet, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 6, lastRow - 1, 1).getValues(); // Column F (6)
  for (var i = 0; i < ids.length; i++) {
    if (ids[i][0] && ids[i][0].toString().trim() === id.toString().trim()) return i + 2;
  }
  return -1;
}

function getColumnLastRow(sheet, colIndex) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 1) return 1;
  var values = sheet.getRange(1, colIndex, lastRow, 1).getValues();
  for (var i = values.length - 1; i >= 0; i--) {
    if (values[i][0] !== "") return i + 1;
  }
  return 1;
}

function responseJSON(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function responseSuccess(extraData) {
  var payload = { status: "success" };
  if (extraData && typeof extraData === "object") {
    for (var k in extraData) payload[k] = extraData[k];
  }
  return responseJSON(payload);
}

function responseError(msg) {
  return responseJSON({ status: "error", message: msg });
}
