# Google Sheets setup (RSVP + Wishes)

1. Open the spreadsheet: https://docs.google.com/spreadsheets/d/1eKm8sNGI7KQtjJxOxvALALbAlbraGRQzZep0hP8LmUY/edit
2. Extensions → Apps Script. Replace Code.gs with the contents of `/code.ts` (same as `code.gs` here). Save.
3. (Optional) Run `setupSheets` once to create the `RSVP` and `Wishes` tabs with headers. Otherwise they are created automatically on the first submission.
4. Deploy → New deployment → Type: Web app → Execute as: **Me** → Who has access: **Anyone** → Deploy, and authorize.
5. Copy the Web app URL (ends with `/exec`) into `GOOGLE_SCRIPT_URL` in `src/config.ts`
   (or set `VITE_GOOGLE_APPS_SCRIPT_URL` in Vercel → Environment Variables), then redeploy the site.

If you edit the script later: Deploy → Manage deployments → Edit → Version: New version, so the URL stays the same.
