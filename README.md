# 🩺 Clinical Code Explorer
![Tests](https://github.com/johnpearce250-ux/clinical-code-explorer/actions/workflows/test.yml/badge.svg)


A fast, responsive multi-code-set explorer and verification tool built with React. It interfaces directly with the National Institutes of Health / National Library of Medicine (NLM) Clinical Tables API to deliver real-time **ICD-10-CM** diagnostic code and **HCPCS Level II** supply, DME, and service code lookups, category/chapter classifications, and billability status indicators for medical coders, billers, and health informatics teams.

🔗 **Live Demo:** [https://clinical-code-explorer.vercel.app](https://clinical-code-explorer.vercel.app)

---

## 📸 Overview

Clinical documentation specialists and medical coders routinely cross-reference patient diagnoses alongside supplies, durable medical equipment (DME), and outpatient services. This application provides a lightweight, frictionless search interface with a segmented code-set switcher to quickly find terminal codes, review full descriptions, check chapter/category grouping, and grab clean codes for clinical claim engines.

### ✨ Key Features

- **Multi-Code-Set Search (ICD-10-CM & HCPCS Level II):** Segmented tab switcher to toggle seamlessly between **ICD-10-CM** diagnostic codes and **HCPCS Level II** codes (with full CMS `long_desc` descriptions) via a centralized `src/services/codeSearch.js` adapter.
- **Live Debounced Search:** Powered by a custom `useDebounce` hook (350ms delay) that queries the NLM API automatically as the user types, eliminating unnecessary button clicks.
- **Race Condition & Network Safeguards:** Integrated `AbortController` cleanup logic inside `useEffect` to cleanly cancel stale inflight network requests during rapid typing or tab switching.
- **Skeleton Loading State:** Custom animated shimmer placeholder cards match the exact dimensions of diagnostic items, eliminating layout shift (CLS) while waiting for API responses.
- **Single-Click Copy to Clipboard:** Integrated `navigator.clipboard` functionality with isolated 2-second visual feedback (`✓ Copied`) on individual code pills.
- **Clinical Hierarchy & Specificity Badging:**
  - Dynamic derivation of official ICD-10-CM chapters and HCPCS Level II categories from alphanumeric code prefixes.
  - Clear visual badging to distinguish code sets (`ICD-10-CM` / `HCPCS`) and terminal billable codes from non-billable chapter headers.
- **Encounter Shortlist:** Save codes from either code set into a persistent shortlist (`localStorage`), with code-set badges, one-click **Copy All**, **CSV export** (`Code Set, Code, Description`), individual removal, and **Clear** controls.


---

## 🏗️ Architecture & Tech Stack

- **Frontend:** React (18/19), Vite
- **Styling:** Vanilla CSS (Flexbox, CSS variables, keyframe shimmer animations, cohesive dark-mode result cards)
- **Data Sources:**
  - [NLM Clinical Tables API (ICD-10-CM v3)](https://clinicaltables.nlm.nih.gov/apidoc/icd10cm/v3/doc.html)
  - [NLM Clinical Tables API (HCPCS v3)](https://clinicaltables.nlm.nih.gov/apidoc/hcpcs/v3/doc.html)
- **Earlier Prototype / Backend:** Flask (`flask`, `flask-cors`) + SQLite (`backend/app.py`, `backend/icd_schema.sql`, `backend/codes.db`)
- **Deployment:** Vercel

### Architecture Evolution

This project started as a local Flask + SQLite lookup prototype seeded with a small set of sample ICD-10-CM codes before evolving into a live multi-code-set lookup tool backed by the NLM Clinical Tables API:

- **Initial prototype (`backend/`):** Used a Flask API (`app.py`) with `/health`, `/codes/search`, and `/codes/<code>` endpoints backed by a SQLite database (`codes.db` built from `icd_schema.sql`) containing sample codes (`J10.1`, `J11.1`, `E11.9`, `I10`, `R51.9`).
- **Current version (Vercel + NLM API):** The active frontend routes queries through `src/services/codeSearch.js` to the public NLM Clinical Tables endpoints for full ICD-10-CM and HCPCS Level II coverage, while the `backend/` files remain in the repository from its earlier build stage and are not called by the current deployment.

### 📂 Directory Structure

```text
clinical-code-explorer/
├── backend/
│   ├── app.py                     # Earlier Flask API (/health, /codes/search, /codes/<code>)
│   ├── codes.db                   # SQLite database from initial prototype
│   └── icd_schema.sql             # Schema and sample ICD-10-CM rows (J10.1, J11.1, E11.9, I10, R51.9)
├── public/
├── src/
│   ├── components/
│   │   ├── EncounterShortlist.jsx # Persistent shortlist with code-set badges, Copy All & CSV export
│   │   ├── IcdResultItem.jsx      # Result card (.result-card) with copy action & billability badge
│   │   ├── IcdResultsList.jsx     # Container handling empty, error, & skeleton states per code set
│   │   ├── IcdResultSkeleton.jsx  # Shimmer placeholder UI
│   │   └── IcdSearchForm.jsx      # Controlled search bar with clear action
│   ├── hooks/
│   │   └── useDebounce.js         # Custom debounce hook for rate-limiting queries
│   ├── services/
│   │   └── codeSearch.js          # Normalized adapter for ICD-10-CM & HCPCS Level II API calls
│   ├── App.jsx                    # Tab switcher, fetch orchestration, & state
│   ├── App.css                    # Global theme, result card styles, tab & badge styles, shimmer animations
│   └── main.jsx                   # Application entry point
├── package.json
└── README.md
🚀 Getting Started
Prerequisites
Node.js (version 18 or higher recommended)
npm or yarn
Installation

Clone the repository:

git clone [https://github.com/johnpearce250-ux/clinical-code-explorer.git](https://github.com/johnpearce250-ux/clinical-code-explorer.git)
cd clinical-code-explorer

Install project dependencies:

npm install

Launch the development server:

npm run dev

Open your browser and navigate to http://localhost:5173.

Production Build

To test the production build locally:

npm run build
npm run preview
📜 API Reference & Data Transformation

This application queries the public, unauthenticated NLM Clinical Tables endpoints:

GET [https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=](https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=){QUERY}&maxList=25
GET [https://clinicaltables.nlm.nih.gov/api/hcpcs/v3/search?sf=code,short_desc,long_desc&df=code,long_desc&terms=](https://clinicaltables.nlm.nih.gov/api/hcpcs/v3/search?sf=code,short_desc,long_desc&df=code,long_desc&terms=){QUERY}&maxList=25

Raw array responses (data[3]) are normalized inside src/services/codeSearch.js into a shared object shape:

{
  code: "E1301",
  description: "Whirlpool, portable (overtub type)",
  codeSet: "HCPCS",
  category: "Durable Medical Equipment (DME)",
  billable: true
}
📄 License

This project is open source and available under the MIT License.