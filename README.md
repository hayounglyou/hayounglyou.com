# hayounglyou.com

Personal website for NYC jazz pianist & composer **Hayoung Lyou**, hosted for free on **GitHub Pages** and designed to be updated conversationally with Gemini.

---

## How to Update the Website (No Coding Required!)

Just open this folder with Gemini and describe what you want in plain English, for example:
- *"Add an upcoming show: Hayoung Lyou Trio @ Smalls, Jan 18, 2027, 9pm with Thomas Morgan (bass) and Steven Crammer (drums)."*
- *"Move my Jan 18 show to Passed shows and attach this YouTube link: https://youtu.be/..."*
- *"Add a new recording called [Title] with this cover photo and Bandcamp/Spotify links."*
- *"Show me a preview before publishing."*
- *"Looks good — publish it!"*

Gemini will edit the right file in `src/data/`, run automated safety checks (`npm run check`), show you a local preview if you'd like, and push the update to GitHub so `hayounglyou.com` updates automatically in ~1 minute.

---

## One-Time GitHub Pages + Domain Setup

### Step 1: Create the GitHub Repository
1. Sign in to [github.com](https://github.com) with your Google account.
2. Click **+** (top right) → **New repository**.
3. Name it `hayounglyou.com`, keep it **Public** (required for GitHub's \$0 Free tier), and click **Create repository** (don't add a README or `.gitignore` since this folder already has them).
4. Push this local folder to GitHub (or ask Gemini to help connect the remote and push!).

### Step 2: Enable GitHub Pages (Free)
1. In your GitHub repo, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. As soon as the first workflow finishes, your site is live!
4. Under **Custom domain**, enter `hayounglyou.com` and click **Save** (this matches `public/CNAME`).

### Step 3: Point Your Domain (`hayounglyou.com`) to GitHub Pages
In your domain registrar's DNS settings (Squarespace Domains, or Cloudflare if you transfer later):
1. Remove any old Squarespace website A/CNAME records pointing to Squarespace hosting.
2. Add **four `A` records** for `@` (root domain `hayounglyou.com`):
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
3. Add **one `CNAME` record** for `www`:
   - Host: `www` → Value: `<your-github-username>.github.io`
4. Wait ~10–30 minutes for DNS to propagate, then return to **GitHub → Settings → Pages** and check **Enforce HTTPS**.

### Step 4: Cancel Your Squarespace Website Plan
Once `https://hayounglyou.com` loads your new GitHub Pages site with the HTTPS padlock:
- In Squarespace, cancel **only the Website subscription** (keep the **Domain** active, or transfer the domain later to Cloudflare Registrar to cut renewal from ~\$22/yr to ~\$11/yr).

---

## Local Commands (for Reference)
- `npm run dev` — start local live preview server
- `npm run check` — validate all data/images, typecheck, and test-build
- `npm run build` — build static site into `dist/`
