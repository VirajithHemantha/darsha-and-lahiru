// @ts-nocheck
/**
 * Darsha & Lahiru — Wedding RSVP + Wishes → Google Sheets
 *
 * Paste this whole file into Google Apps Script (Extensions → Apps Script → Code.gs),
 * then Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * Copy the Web app URL into src/config.ts (GOOGLE_SCRIPT_URL).
 *
 * The "RSVP" and "Wishes" sheets (with headers) are created automatically
 * on the first submission, or run setupSheets() once from the editor.
 */

const SPREADSHEET_ID = '1eKm8sNGI7KQtjJxOxvALALbAlbraGRQzZep0hP8LmUY';

const SHEETS = {
  RSVP: {
    name: 'RSVP',
    headers: ['Timestamp', 'Full Name', 'Number of Guests', 'Dietary Notes', 'Attendance', 'Invited As'],
    widths: [170, 220, 140, 300, 110, 200],
    row: (p) => [new Date(), p.name, p.guests, p.dietary, p.attendance || 'Yes', p.invitedAs],
  },
  WISHES: {
    name: 'Wishes',
    headers: ['Timestamp', 'Guest Name', 'Message', 'Invited As'],
    widths: [170, 220, 500, 200],
    row: (p) => [new Date(), p.name, p.message, p.invitedAs],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const payload = parsePayload_(e);
    const config = resolveSheetConfig_(payload.sheet);
    if (!config) {
      return jsonResponse_({ ok: false, error: 'Invalid sheet. Use "RSVP" or "Wishes".' });
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = getOrCreateSheet_(ss, config);

    const values = config.row(payload).map(clean_);
    sheet.appendRow(values);

    return jsonResponse_({ ok: true, sheet: config.name, row: sheet.getLastRow() });
  } catch (error) {
    return jsonResponse_({ ok: false, error: String(error && error.message ? error.message : error) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return jsonResponse_({ ok: true, message: 'Darsha & Lahiru wedding endpoint is running.' });
}

/** Optional: run once from the Apps Script editor to create both sheets up front. */
function setupSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(SHEETS).forEach((key) => getOrCreateSheet_(ss, SHEETS[key]));
}

// ---------------- helpers ----------------

function resolveSheetConfig_(value) {
  const key = String(value || '').trim().toUpperCase();
  if (key === 'RSVP') return SHEETS.RSVP;
  if (key === 'WISHES' || key === 'WISH') return SHEETS.WISHES;
  return null;
}

function getOrCreateSheet_(ss, config) {
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) {
    sheet = ss.insertSheet(config.name);
  }
  ensureHeaders_(sheet, config);
  return sheet;
}

function ensureHeaders_(sheet, config) {
  const headers = config.headers;
  const range = sheet.getRange(1, 1, 1, headers.length);
  const current = range.getValues()[0];
  const matches = headers.every((h, i) => current[i] === h);
  if (matches) return;

  if (sheet.getLastRow() > 0 && current.some((v) => v !== '')) {
    // Row 1 has other data: push it down so nothing is overwritten.
    sheet.insertRowBefore(1);
  }

  sheet.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setFontWeight('bold')
    .setFontColor('#ffffff')
    .setBackground('#7b1e3a')
    .setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
  config.widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
}

/** Trim, cap length and stop spreadsheet formula injection. */
function clean_(value) {
  if (value instanceof Date) return value;
  let s = String(value == null ? '' : value).trim().slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function parsePayload_(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (Object.keys(params).length > 0) return params;

  const contents = e && e.postData && e.postData.contents ? e.postData.contents : '';
  if (!contents) return {};

  try {
    return JSON.parse(contents);
  } catch (_err) {
    const out = {};
    contents.split('&').forEach((pair) => {
      if (!pair) return;
      const idx = pair.indexOf('=');
      const k = decodeURIComponent((idx >= 0 ? pair.slice(0, idx) : pair).replace(/\+/g, ' '));
      const v = decodeURIComponent((idx >= 0 ? pair.slice(idx + 1) : '').replace(/\+/g, ' '));
      out[k] = v;
    });
    return out;
  }
}

function jsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
