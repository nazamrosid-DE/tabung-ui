# 💰 Tabung UI — Payment Submission Form

A mobile-friendly payment receipt submission form that saves data directly to Google Sheets and uploads receipts to Google Drive.

**Live URL:** https://nazamrosid-de.github.io/tabung-ui

---

## Features

- Dropdown name selection (Along, Angah, Bangli, Nang, Ajam, Iman)
- Payment month selector (January – December)
- Amount input (integer)
- E-receipt upload (PDF, PNG, JPG) — saved to `MyDrive/Siblings/Tabung_Receipt`
- Google Sheets auto-populated with `Name | Month | Amount | Completed | E-Receipt | Submitted At`
- `Completed` field auto-set to `TRUE` on every submission
- `E-Receipt` column shows a clickable **View Receipt** link
- Fully responsive — works on desktop and mobile browsers

---

## Project Structure

```
tabung-ui/
├── index.html        # Main payment form (frontend)
├── apps-script.js    # Google Apps Script backend (deploy separately)
└── README.md
```

---

## Setup Guide

### 1. Google Sheets & Apps Script

1. Open Google Sheets under `nazamrosid@gmail.com`
2. Go to **Extensions → Apps Script**
3. Paste the contents of `apps-script.js` and click **Save**
4. In the editor, click inside the `setupSheet` function and press **▶ Run**
   - This writes the headers into your sheet
   - Grant permissions when prompted
5. Go to **Deploy → New Deployment**
   - Type: **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy** and copy the **Web App URL**

### 2. Connect the Form to Google Sheets

Open `index.html` and find this line near the bottom:

```js
const APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_URL_HERE';
```

Replace it with your copied Web App URL:

```js
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_ID/exec';
```

---

## Deploy to GitHub Pages (via WSL)

```bash
# Navigate to your file location
cd /mnt/c/Users/YOUR_USERNAME/Downloads

# Rename to index.html if not already done
mv payment-form.html index.html

# Initialise and push
git init
git add .
git commit -m "Initial commit - payment form"
git branch -M main
git remote add origin https://github.com/nazamrosid-DE/tabung-ui.git
git push -u origin main
```

Then enable GitHub Pages:

> Repository → **Settings → Pages → Source → Deploy from branch → main → / (root) → Save**

Live at: `https://nazamrosid-de.github.io/tabung-ui`

---

## Google Sheet Structure

| Column | Value |
|---|---|
| Name | Selected from dropdown |
| Month | Selected month |
| Amount | Integer (e.g. 150) |
| Completed | `TRUE` — auto-set on submission |
| E-Receipt | Clickable "View Receipt" link (Google Drive) |
| Submitted At | Timestamp of submission |

Receipt files are saved to:
```
My Drive / Siblings / Tabung_Receipt /
```
Filename format: `Along_January_20250525_143012.pdf`

---

## Updating the Form

After making changes to `index.html`:

```bash
git add index.html
git commit -m "Update form"
git push
```

GitHub Pages will redeploy automatically within ~1 minute.

---

## Tech Stack

- Plain HTML / CSS / JavaScript — no frameworks, no dependencies
- Google Apps Script (backend)
- Google Sheets (database)
- Google Drive (file storage)
- GitHub Pages (hosting)
