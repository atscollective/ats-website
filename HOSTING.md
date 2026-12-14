# Putting the ATS website online

Everything you need is in **`ats-website-upload.zip`** (about 280 KB). No other files are needed.

---

## ⚠️ Protect your email first

Your email (info@abovethestandard.co.uk) runs on the same domain as the website.
When you change DNS settings, **only change the records for the website (A / CNAME).
Never delete or edit the MX, SPF (TXT), DKIM or DMARC records**, or your email will stop working.

Before changing anything, take a screenshot of your current DNS records so you can undo changes if needed.

---

## Option A: Netlify (fastest, free, about 15 minutes)

1. Go to **https://app.netlify.com/drop** and sign up or log in.
2. Drag **`ats-website-upload.zip`** onto the page. The site goes live on a temporary address
   (e.g. `something-random.netlify.app`). Open it and check it looks right.
3. In Netlify, open the site, go to **Domain management → Add a domain**, and enter `abovethestandard.co.uk`.
   Also add `www.abovethestandard.co.uk` when it asks.
4. Netlify shows you the DNS records to add. Log in to wherever you bought the domain
   (e.g. GoDaddy, Namecheap, 123 Reg, IONOS, Google/Squarespace) and add or replace **only**:
   - an **A** record for `@` pointing to the address Netlify gives you
   - a **CNAME** record for `www` pointing to your `….netlify.app` address

   Leave every other record alone (see the warning above).
5. Back in Netlify, under **HTTPS**, click **Verify DNS / Provision certificate**. This can take
   from a few minutes up to 24 hours. After that, the site is live at https://abovethestandard.co.uk.

**Updating the site later:** open the site in Netlify, go to **Deploys**, and drag a new zip onto the page.

## Option B: You already have web hosting (cPanel, Hostinger, IONOS, etc.)

1. Log in to your hosting control panel and open **File Manager**.
2. Go to the website's root folder (usually **`public_html`**).
3. If there are old website files there, move them into a backup folder rather than deleting them.
4. Upload **`ats-website-upload.zip`** into `public_html`, then right-click it and choose **Extract**.
   `index.html` must sit directly inside `public_html`, not inside a subfolder.
5. Delete the zip after extracting it, then visit your domain.
6. In the hosting panel, make sure **SSL / HTTPS** is switched on (often called "Let's Encrypt" or "AutoSSL").

---

## After it's live: 5-minute checklist

- [ ] https://abovethestandard.co.uk loads, with the padlock showing
- [ ] Send a test email to info@abovethestandard.co.uk and check it arrives
- [ ] Click "Start a Conversation" and check your email app opens
- [ ] Click the Instagram link and check it opens @atscollective
- [ ] Open the site on your phone and try the menu
- [ ] Visit https://abovethestandard.co.uk/does-not-exist and check the ATS "Page not found" page appears
      (Netlify does this automatically; on cPanel, set `404.html` as the error page if it doesn't)
- [ ] Optional: submit `https://abovethestandard.co.uk/sitemap.xml` in Google Search Console so Google finds the site sooner

## Business admin (not website tasks, but worth doing)

- **ICO data protection fee:** most UK businesses that handle personal information (including
  client emails) must pay a small annual fee to the ICO. Check at https://ico.org.uk/fee (it takes 2 minutes).
- **If ATS is a limited company:** UK law requires the website to show the full registered company
  name, company number and registered office address. Add them to the footer (ask Claude to do it).
- **Legal pages:** the Privacy Policy and Terms are solid drafts written for how this site actually
  works (no forms, no cookies, no tracking). If you add a contact form, analytics or cookies later,
  they will need updating. It's worth getting a professional to read them over at some point.
