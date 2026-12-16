# TURBINEER website forms: Google Apps Script setup

All three website forms post to one Google Apps Script **Web App**, `Code.gs`. The script validates everything on the server, then emails the submission using `GmailApp.sendEmail()`:

- **Careers:** the applicant's details with the **original CV attached**.
- **Manpower enquiry:** the client's requirement.
- **General enquiry:** the contact message.

This is a serverless setup on Google's free infrastructure. There is no Node or Express server, database or paid service. The script runs under the Google account that deploys it.

```
Website form (Angular) ──POST (text/plain JSON, CV base64)──▶ Apps Script doPost()
        ▲                                                         │ validate · de-duplicate · rate-limit
        │ JSON { ok, status:"sent", ref }  ◀── 302 → googleusercontent ─┘ GmailApp.sendEmail(+CV)
        └─ if the answer can't be read: GET ?action=status&ref=… (JSONP) ──▶ doGet()
```

## Recipients (server side)

The website only sends a **target name**. The script maps it to an address held in its own **Script Properties**, which `setupTurbineer()` writes. Nobody can use the endpoint to email anyone else.

| Website build | Command | Target | Recipient |
| ------------- | ------- | ------ | --------- |
| Local testing | `npm start` | `stage` | rankyoudigitalclient@gmail.com |
| Staging | `npm run build:staging` | `stage` | rankyoudigitalclient@gmail.com |
| Live | `npm run build` | `live` | rankyoudigitalclient@gmail.com (temporary; switch to turbineer_001@outlook.com when the company is ready) |

To stop accepting a target, remove it from `RECIPIENTS` in Script Properties.

## 1. Deploy the script (about 10 minutes)

1. **Choose the owning Google account.** Use a dedicated account if possible, for example a new Gmail account for Turbineer careers. Emails are sent from this account, and its daily quota is used.
2. Open <https://script.google.com> → **New project**. Name it `TURBINEER Careers`.
3. **Add the code:**
   - Replace the contents of `Code.gs` with `apps-script/Code.gs` from this repository.
   - Open **Project Settings** (⚙), tick **Show "appsscript.json" manifest file in editor**, and replace `appsscript.json` with `apps-script/appsscript.json`.
4. **Configure.** In the editor, choose the function **`setupTurbineer`** and click **Run**.
5. **Authorise:**
   - Google asks for permission to *send email as you* (Gmail), and Drive access only if archiving is used. Click **Review permissions**, choose the account, then **Advanced → Go to TURBINEER Careers (unsafe)** and **Allow**.
   - The "unsafe" warning appears because the script is your own and not verified by Google; that is normal.
   - The log then shows *"TURBINEER configuration saved. Remaining email quota today: …"*.
6. **Deploy:** **Deploy → New deployment →** type **Web app**, with these settings:
   - Description: `Careers v1`
   - **Execute as: Me** (the owning account)
   - **Who has access: Anyone**, so applicants don't need a Google sign-in
7. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
8. **Connect the website.** In `src/environments/email.config.ts`, set:
   ```ts
   export const FORMS_ENDPOINT = 'https://script.google.com/macros/s/…/exec';
   ```
   The URL is public by design; it is not a secret.
9. **Test.** Run `npm start`, open <http://localhost:4200/careers>, submit an application with a CV, and check the **stage** inbox (rankyoudigitalclient@gmail.com). Check the CV opens.
10. **Staging test.** Run `npm run build:staging`, serve `dist/turbineer-web/browser`, submit, and check rankyoudigitalclient@gmail.com.
11. **Live test** (only after approval to go live). Deploy the live build, submit one real test application, and check the **turbineer_001@outlook.com** inbox, including Junk, and the attachment.

**Updating the script later** (for example when `Code.gs` changes):
1. Paste the new `Code.gs` and save.
2. **Deploy → Manage deployments**, select the existing deployment, and click **Edit (✏)**.
3. Set **Version: New version**, then click **Deploy**.

The URL stays the same. Creating a *new* deployment instead would produce a new URL.

## 2. Official free limits (developers.google.com/apps-script/guides/services/quotas, checked 8 Dec 2026)

| Limit | Free Gmail account | Google Workspace |
| ----- | ------------------ | ---------------- |
| Email recipients per day | **100** | 1,500 |
| Attachments per email | 250, **25 MB total** | 250, 25 MB total |
| Email body size | 200 KB | 400 KB |
| Script runtime | 6 min per execution | 6 min per execution |
| Simultaneous executions | 30 per user | 30 per user |
| Properties storage | 500 KB per store; 9 KB per value | same |

- Quotas are per user and "reset 24 hours after the first request".
- **Sending is not unlimited.** Each submission uses one recipient, so a free account handles up to about 100 submissions a day across all three forms. That is plenty for normal volumes.
- When the quota is used up, the applicant sees *"The daily email limit has been reached…"* and can retry the next day. Nothing is silently lost.
- The CV limit is 5 MB, well within the 25 MB attachment cap.
- Google does not document a request-size limit for web apps. Test a near-5 MB CV after deployment.

## 3. Security and abuse protection

- **No secrets in the website.** The site only knows the public `/exec` URL and a target name. Recipients, OAuth and Gmail authority stay in Google.
- **Server-side validation of everything:**
  - required fields, email and phone formats, experience 0–60, consent, and length limits on every field;
  - CV extension, MIME type, size (5 MB, checked before decoding) and the **real file signature** (PDF `%PDF`, DOCX `PK`, DOC OLE);
  - filenames are sanitised.
- **Honeypot field.** Bots that fill it get a normal-looking reply but nothing is sent.
- **Minimum fill time.** A submission arriving within 3 s of the form opening is rejected.
- **Rate limits** (PropertiesService, serialised with LockService): 30 submissions per hour across all forms, and 3 per visitor email per form per day. Adjust `LIMIT_PER_HOUR` and `LIMIT_PER_EMAIL_PER_DAY` in `Code.gs`.
- **Duplicate protection.** Every application carries a unique reference.
  - The script records it as `processing`, `sent` or `failed` and keeps it for 14 days.
  - A repeated reference is never emailed twice; it returns `duplicate: true`.
  - The website reuses the same reference for retries and never auto-retries an uncertain outcome.
- **Safe output.** All applicant text is HTML-escaped in the email. Control characters are stripped.
- **CAPTCHA.** Not enabled. If spam appears, add Cloudflare Turnstile or reCAPTCHA:
  - put the **secret** in Script Properties;
  - verify the token in `doPost` with `UrlFetchApp`;
  - put only the public site key in the website.

## 4. Optional: archive CVs in Google Drive

1. In the owning account's Drive, create a folder **Turbineer Careers** and keep it private; don't share it publicly.
2. Copy its ID from the folder URL (`…/folders/<ID>`).
3. In the Apps Script editor: **Project Settings → Script Properties → `ARCHIVE_FOLDER_ID`** = that ID.
4. Re-authorise when prompted (Drive access).

Each CV is then also saved as `YYYY-MM-DD_<ref>_<filename>`. Files inherit the folder's private sharing.

- **Delete old CVs:** remove them from the folder and empty the Drive Trash. Keep CVs only as long as you need them.
- **The email does not depend on the archive.** If archiving fails, the email is still sent with the attachment.

## 5. Reading the response in the browser

- The website sends a CORS "simple request" (`POST`, `Content-Type: text/plain`, no upload-progress listener), so the browser makes no preflight request. Apps Script cannot answer one.
- Apps Script answers with a redirect to a one-time `script.googleusercontent.com` URL, which the browser follows to read the JSON.
- Google does not document whether that answer is readable cross-origin. So when the browser cannot read it, the site **does not assume success**. It asks `doGet` for the status of the application reference via **JSONP**, which Google does document for cross-origin use:
  - `sent` → success;
  - `failed` or `not_found` → error, with a safe retry using the same reference;
  - still `processing` → "We could not confirm yet — do not resubmit", with a **Check again** button.
- **No upload percentage.** Upload-progress events would force a preflight, so the button shows "Uploading CV & sending application…" until the server answers.

## 6. Production checklist

- [ ] Script deployed: Execute as **Me**, access **Anyone**. `setupTurbineer()` has been run.
- [ ] `FORMS_ENDPOINT` set to the `/exec` URL. It is set already, for deployment `AKfycbx7Axv…` (owned by rankyoudigitalclient@gmail.com).
- [ ] The latest `Code.gs` (all three forms, including the optional CV on Enquire Now and the `attached` count) is deployed as a **new version** of that deployment. Until then, Enquire Now CVs are not attached and the website tells the visitor so.
- [ ] Local test (`npm start`): the Careers email with the CV, and both enquiry emails, received at the **stage** inbox. The CV opens.
- [ ] Staging test (`npm run build:staging`): received at **rankyoudigitalclient@gmail.com**.
- [ ] Live test, after approval to deploy: received at **turbineer_001@outlook.com**. Check Junk; mark it *Not junk* if needed.
- [ ] Optional: Drive archive folder created, private, ID set.
- [ ] Note the owning account's details. Its daily quota (100 on a free account) limits applications per day.
