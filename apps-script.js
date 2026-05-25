// ═══════════════════════════════════════════════════════════════
//  Google Apps Script — Payment Form Backend
//  Sheet columns: Name | Month | Amount | Completed | E-Receipt | Submitted At
//  Receipts saved to: MyDrive → Siblings → Tabung_Receipt
//
//  SETUP (do this once):
//  1. Open your Google Sheet (nazamrosid@gmail.com)
//  2. Extensions → Apps Script → paste this file → Save
//  3. In the toolbar, select function "setupSheet" → Run it once
//     (this writes the headers into your existing empty sheet)
//  4. Deploy → New Deployment → Web App
//     · Execute as: Me
//     · Who has access: Anyone
//  5. Copy the Web App URL → paste into payment-form.html
// ═══════════════════════════════════════════════════════════════

const FOLDER_PATH  = ['Siblings', 'Tabung_Receipt'];
const SHEET_NAME   = 'Payments';
const HEADERS      = ['Name', 'Month', 'Amount', 'Completed', 'E-Receipt', 'Submitted At'];

// ── Run this ONCE manually to initialise headers ──────────────
function setupSheet() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let sheet   = ss.getSheetByName(SHEET_NAME);

  // Create the sheet if it doesn't exist at all
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  // Always overwrite row 1 with headers (safe to re-run)
  const hdrRange = sheet.getRange(1, 1, 1, HEADERS.length);
  hdrRange.setValues([HEADERS]);
  hdrRange.setFontWeight('bold')
          .setBackground('#2c2c2c')
          .setFontColor('#c9a96e');

  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 110);  // Name
  sheet.setColumnWidth(2, 110);  // Month
  sheet.setColumnWidth(3, 100);  // Amount
  sheet.setColumnWidth(4, 110);  // Completed
  sheet.setColumnWidth(5, 220);  // E-Receipt
  sheet.setColumnWidth(6, 170);  // Submitted At

  SpreadsheetApp.getUi().alert('✅ Sheet "Payments" is ready!');
}

// ── Receives POST from the HTML form ─────────────────────────
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    let sheet   = ss.getSheetByName(SHEET_NAME);

    // Safety net: if setupSheet was never run, create sheet + headers now
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
           .setFontWeight('bold').setBackground('#2c2c2c').setFontColor('#c9a96e');
      sheet.setFrozenRows(1);
    }

    // If row 1 is empty (sheet existed but had no headers), write them
    const firstCell = sheet.getRange(1, 1).getValue();
    if (!firstCell || firstCell.toString().trim() === '') {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
           .setFontWeight('bold').setBackground('#2c2c2c').setFontColor('#c9a96e');
      sheet.setFrozenRows(1);
    }

    // ── Save receipt to MyDrive/Siblings/Tabung_Receipt ──────
    let receiptLink = '';
    if (data.fileData) {
      const folder   = getNestedFolder(FOLDER_PATH);
      const ext      = data.fileName.includes('.') ? data.fileName.split('.').pop() : 'jpg';
      const safeName = data.name.replace(/\s+/g, '_');
      const ts       = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
      const newName  = `${safeName}_${data.month}_${ts}.${ext}`;

      const blob = Utilities.newBlob(
        Utilities.base64Decode(data.fileData),
        data.fileType,
        newName
      );
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      receiptLink = file.getUrl();
    }

    // ── Append the data row ───────────────────────────────────
    sheet.appendRow([
      data.name,
      data.month,
      data.amount,
      true,                        // Completed = TRUE
      receiptLink,
      new Date(data.submittedAt)
    ]);

    const lastRow = sheet.getLastRow();

    // Completed → ticked checkbox
    sheet.getRange(lastRow, 4).setDataValidation(
      SpreadsheetApp.newDataValidation().requireCheckbox().build()
    );

    // E-Receipt → clickable "View Receipt" hyperlink
    if (receiptLink) {
      sheet.getRange(lastRow, 5).setFormula(
        `=HYPERLINK("${receiptLink}","View Receipt")`
      );
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ── Walk / create nested folders from My Drive root ──────────
function getNestedFolder(pathParts) {
  let parent = DriveApp.getRootFolder();
  for (const part of pathParts) {
    const iter = parent.getFoldersByName(part);
    parent = iter.hasNext() ? iter.next() : parent.createFolder(part);
  }
  return parent;
}

function doGet(e) {
  setupSheet();
  return ContentService
    .createTextOutput('Sheet setup complete!')
    .setMimeType(ContentService.MimeType.TEXT);
}
