# JanAwaaz

**AI-Powered Public Grievance Root-Cause Intelligence & Repeat-Complaint Prevention**

A responsive frontend prototype featuring:
- Login and account registration (demo-only browser storage)
- Citizen complaint registration form
- Per-account complaint list in the same browser
- Interactive sample grievance-cluster chart and filters
- Possible root-cause hypotheses and preventive-action suggestions

## Run locally
Open `index.html` in a modern browser. An internet connection is needed to load Google Fonts and Plotly chart library.

## GitHub Pages deployment
Upload `index.html`, `style.css`, `script.js`, and `README.md` to the root of your GitHub repository. In **Settings → Pages**, select **Deploy from a branch**, branch `main`, folder `/(root)`, and save.

## Important limitations
This is a frontend-only demonstration. Demo accounts and complaints are saved in the browser's `localStorage`; passwords are not securely hashed and there is no server-side authentication, database, email verification, or government-system integration. Do not use real sensitive or personal data. Before any real deployment, implement a secure backend, password hashing, HTTPS, authorization, validation, audit logs, encryption, data-retention controls, abuse protection, and human review. The cluster dataset and insights are synthetic and illustrative.
