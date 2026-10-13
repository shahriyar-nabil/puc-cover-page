# Cover Page Maker

A React app for generating university/college report cover pages (lab reports, assignments, project reports). Every student can customize their own details — university name, logo, department, course info, submission details, and more — and download the result as a PDF, PNG, or print it directly.

## Project structure

```
.
├── frontend/          # React + Vite app
│   ├── public/        # Static assets (logos, favicons, _redirects)
│   ├── src/           # App source (components, data, styles)
│   ├── index.html     # Vite entry
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── reference.jpeg # Example cover page screenshot
└── README.md
```

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Then open the printed local URL (typically http://localhost:5173).

## Build for production

```bash
cd frontend
npm run build
npm run preview
```

Output goes to `frontend/dist/` (gitignored). For Cloudflare Pages, set the build output directory to `frontend/dist` or copy its contents at deploy time.

## Features

- Live preview that updates as you type
- Fixed Premier University Chittagong branding (logo, name, accent color)
- Department dropdown sourced from puc.ac.bd, with auto-filled department line
- Toggle optional sections: Report No/Name, Dates, Remark box
- Multiple "Submitted To" teachers
- Download as PDF or PNG, or use the browser print dialog
- Blank template download — an empty cover page with dotted lines, for printing and filling in by hand
- Warns before exporting if required fields are empty or content overflows one page
- Your inputs are auto-saved to local storage so they persist across reloads
