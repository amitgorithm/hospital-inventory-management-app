# MedTrack — Project Report Additions (New Features)

**Prepared for:** Amit Manoj Jape — Roll No. 2314500286 — BCA, Manipal University Jaipur
**Purpose:** Ready-to-paste additions documenting three enhancements added after the original report — CSV Export, QR Code Asset Tags, and the Notification System.

> **How to use this file:** Each section below is labelled with the exact location in your existing report where it should be inserted or where it replaces existing text. Paste the content into the matching place and keep your report's fonts/heading styles.

---

## Insertion 1 — Executive Summary / Abstract

*Append this sentence to the paragraph describing the CRUD operations.*

In addition to the core modules, the system provides operational conveniences including one-click CSV export of analytical reports, QR-code asset tags with PNG download for physical labelling, and a global toast-notification system that gives consistent visual feedback for all create, update, delete, and error events.

---

## Insertion 2 — Chapter 1.5, Scope of the Study

*Add these bullets to the "This project covers the following functional areas" list.*

- **Data Export:** Client-side generation and download of a structured, two-section CSV report (department asset summary and warranty alerts) directly from the browser, requiring no server round-trip.
- **QR Code Asset Tagging:** Generation of a scannable QR code for every asset encoding its tag, name, and system URL, with one-click download as a PNG image suitable for physical labelling of equipment.
- **User Feedback:** A global toast-notification system providing consistent, non-intrusive visual confirmation of all data operations and errors.

---

## Insertion 3 — Chapter 3.2.1, Functional Requirements

*Append after FR-07.*

- **FR-08:** CSV export of the analytics report, generated entirely on the client using native browser APIs, producing an Excel-compatible file with a date-stamped filename.
- **FR-09:** QR code generation for each asset, viewable in a modal and downloadable as a PNG image, encoding key asset identifiers in a machine-readable JSON payload.
- **FR-10:** Global toast notifications delivering success and error feedback for all create, update, delete, and allocation/return actions across every module.

---

## Insertion 4 — Chapter 3.5.1 (Table 3.2) and Appendix B (Technology Versions)

*Add this row to the Frontend Technology Stack table and to the Appendix B versions table.*

| Technology | Version | Purpose |
|---|---|---|
| qrcode.react | 4.2 | React component library for rendering QR codes as SVG for asset tags |

*Add this note in prose beneath the table:*

CSV export and the toast notification system introduce no new dependencies — they rely on native browser APIs (`Blob`, `URL.createObjectURL`, `Canvas`, `XMLSerializer`) and existing project code respectively. The only new package added is `qrcode.react` for QR-code rendering.

---

## Insertion 5 — Chapter 4.3, Frontend Implementation

*Append to the component-hierarchy description.*

The component set was extended with a **QRCodeModal** component (renders an asset's QR code and handles SVG-to-PNG conversion for download) and a lightweight, provider-free **Toast** notification host mounted once at the application root.

---

## Insertion 6 — Chapter 4.5.2, Asset Management Module

*Append to the end of the existing 4.5.2 paragraph.*

Each asset row additionally exposes a **View QR Code** action. Selecting it opens a modal displaying a high-error-correction (level H) QR code encoding the asset's tag, name, and the deployed application URL as a JSON string. The QR code can be downloaded as a PNG image named `<asset_tag>-qrcode.png` for printing and physical attachment to equipment.

---

## Insertion 7 — Chapter 4.5.5, Reports and Analytics Module

*Append to the end of the existing 4.5.5 paragraph.*

Alongside the existing print function, the Reports page provides an **Export CSV** action. This generates, entirely in the browser, a single CSV file containing two sections — a Department Asset Summary (department, code, asset count, total value) and a Warranty Alerts list (asset name, tag, warranty expiry, status) — separated by a blank line. Every field is quoted for safe handling of values containing commas, monetary values are emitted as plain numbers for clean spreadsheet import, and the file is named `medtrack-report-YYYY-MM-DD.csv` using the current date. The download is triggered automatically via a programmatically created anchor element and a `Blob` object URL.

---

## Insertion 8 — NEW Subsection 4.5.6, CSV Report Export Module

**4.5.6 CSV Report Export Module**

The CSV Report Export feature allows administrators to download the analytics report as a spreadsheet file for offline analysis and stakeholder distribution. The export is performed entirely on the client side using native browser APIs, with no additional server request or third-party library. When the **Export CSV** button on the Reports page is clicked, the report data already held in the page's state is serialised into a single CSV file with two clearly separated sections:

- **Section 1 — Department Asset Summary:** columns for Department, Code, Asset Count, and Total Value (INR), with one row per department.
- **Section 2 — Warranty Alerts:** columns for Asset Name, Asset Tag, Warranty Expiry, and Status (Expired or Expiring Soon), with one row per alert.

Each field value is wrapped in double quotes so that department or asset names containing commas import correctly, and monetary values are written as plain numbers (without the ₹ symbol or thousands separators) so the file opens cleanly in Microsoft Excel. The file is named dynamically using the current date in the format `medtrack-report-YYYY-MM-DD.csv`, and the download is triggered automatically through a `Blob` object URL and a temporary anchor element. If report data has not finished loading, the export exits gracefully without producing an empty file.

---

## Insertion 9 — NEW Subsection 4.5.7, QR Code Asset Tag Module

**4.5.7 QR Code Asset Tag Module**

The QR Code Asset Tag module enables quick, machine-readable identification of physical hospital equipment. This feature directly realises one of the enhancements originally proposed in the project recommendations. Each asset row in the Asset Management table exposes a dedicated **View QR Code** action, which opens a modal dialog containing:

- A QR code rendered as a scalable SVG using the `qrcode.react` library, generated with high error-correction (level H) so that a printed tag remains scannable even if partially damaged or smudged.
- The asset's name, tag, and department displayed beneath the code for human readability.
- A **Download PNG** button and a **Close** button.

The QR code encodes a compact JSON payload containing the asset's tag, name, and the deployed application URL, for example:

```json
{"tag":"AST-001","name":"Ventilator","url":"https://hospital-inventory-management-app.vercel.app/assets"}
```

When the administrator clicks **Download PNG**, the rendered SVG is serialised, drawn onto an off-screen HTML canvas over a solid white background at twice the display resolution for print clarity, and exported as a PNG image named `<asset_tag>-qrcode.png`. The entire conversion happens in the browser with no external image service. The modal follows the same interaction conventions as the rest of the application, closing on backdrop click, the Close button, or the Escape key.

---

## Insertion 10 — NEW Subsection 4.5.8, Notification System

**4.5.8 Notification System**

A global toast-notification system provides immediate visual feedback for user actions across all modules. It is implemented as a lightweight, provider-free host component mounted once at the application root, exposing `success`, `error`, and `info` message types. Notifications appear at the top-right of the viewport, auto-dismiss after three seconds, and are colour- and icon-coded by type. Every create, update, delete, allocation, and return operation triggers a standardised success message (for example, "Asset added successfully", "Maintenance record updated successfully"), while failed operations surface the specific server-provided error message, falling back to a friendly generic message when none is available. This ensures consistent, unambiguous confirmation of every data operation throughout the application.

---

## Insertion 11 — Chapter 4.4 / 4.2, Backend Note

*Add as a short paragraph in the Backend API Design or Database Schema discussion.*

To populate the department code column in the CSV export's first section, the `GET /api/reports/summary` endpoint's department aggregation query was extended to select the `departments.code` column in addition to name, count, and total value. No new API endpoints were introduced; the existing API surface is otherwise unchanged.

---

## Insertion 12 — Chapter 6.1, Findings and Discussion

*Append as Finding 9.*

- **Finding 9:** Two of the enhancements proposed in the project's own recommendations — QR-code asset tagging and report data export — were implemented within the existing three-tier architecture without any structural change, empirically confirming Finding 2's claim that the architecture is extensible. QR tagging was delivered as a self-contained React component, and CSV export was achieved purely client-side with zero additional server load or dependencies.

---

## Insertion 13 — Chapter 8, Recommendations

*Replace the existing "QR Code Asset Tagging" bullet with:*

- **QR Code Scanning Workflow (delivered in part):** QR-code generation and PNG download for asset tags has now been implemented. The natural next step is a mobile camera-based scanner interface that reads a tag and navigates directly to the corresponding asset's detail view.

*Revise the existing "Advanced Report Export" bullet to:*

- **Advanced Report Export:** Client-side CSV export of the analytics report has been implemented. Future work includes server-side PDF generation (PDFKit) and richer multi-sheet Excel export (ExcelJS) for formatted, stakeholder-ready documents.

---

## Insertion 14 — Chapter 9, Limitations of the Study

*Replace the existing "Report Export Limitation" bullet with:*

- **Report Export Format:** The system now supports CSV export of report data in addition to browser print. Native PDF and formatted Excel (multi-sheet, styled) export are still not implemented in the current version.

---

## Insertion 15 — Appendix A, New Test Cases

*Add as a new table after the existing Appendix A test tables.*

**Table A.7: Export, QR Code and Notification Test Cases**

| Test ID | Test Case Description | Expected Result | Status |
|---|---|---|---|
| TC-41 | Export CSV from Reports page | File `medtrack-report-<today>.csv` downloads automatically | PASS |
| TC-42 | CSV structure integrity | Two sections separated by a blank line; correct headers in each | PASS |
| TC-43 | CSV value formatting | Total values are plain numbers (no ₹, no commas); fields quoted | PASS |
| TC-44 | CSV opens cleanly in Excel | Columns align; department names with commas stay intact | PASS |
| TC-45 | Open QR modal from asset row | Modal shows QR code, asset name, tag, and department | PASS |
| TC-46 | QR code content | Scanning yields JSON with correct tag, name, and app URL | PASS |
| TC-47 | Download QR as PNG | File `<asset_tag>-qrcode.png` downloads and opens as a valid image | PASS |
| TC-48 | Close QR modal via backdrop / Close / Esc | Modal closes in all three cases | PASS |
| TC-49 | Toast on create/update/delete | Correct success toast appears top-right and auto-dismisses in ~3s | PASS |
| TC-50 | Toast on failed action | Error toast displays the server error message | PASS |

*Update the closing summary line to:*

**All 50 test cases passed successfully, confirming that the system meets all functional requirements.**

---

## Insertion 16 — Appendix F, New Code Snippets

**Snippet 6 — Client-Side CSV Export** (client/src/pages/Reports.jsx) — *Supports §4.5.6 CSV Report Export Module*

```jsx
const exportCSV = () => {
  if (!summary) { console.warn('Report data not loaded yet — CSV export skipped.'); return; }
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lines = [];

  // Section 1 — Department Asset Summary
  lines.push(['Department', 'Code', 'Asset Count', 'Total Value (INR)'].map(cell).join(','));
  (summary.deptAssets || []).forEach((d) =>
    lines.push([d.name, d.code, d.count, Number(d.value || 0)].map(cell).join(',')));

  lines.push(''); // blank line separating the two sections

  // Section 2 — Warranty Alerts
  lines.push(['Asset Name', 'Asset Tag', 'Warranty Expiry', 'Status'].map(cell).join(','));
  (summary.warrantyAlert || []).forEach((a) => {
    const ed = a.warranty_expiry ? new Date(a.warranty_expiry) : null;
    const es = ed ? `${ed.getFullYear()}-${pad(ed.getMonth() + 1)}-${pad(ed.getDate())}` : '';
    const status = ed && ed < startOfToday ? 'Expired' : 'Expiring Soon';
    lines.push([a.name, a.asset_tag, es, status].map(cell).join(','));
  });

  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `medtrack-report-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
```

The export runs entirely on the client. Report data already held in component state is serialised into two labelled CSV sections; every field is wrapped in double quotes (with embedded quotes escaped) so values containing commas import cleanly, and the file is delivered via a `Blob` object URL and a synthetic anchor click — with no server involvement.

**Snippet 7 — QR Code Rendering and SVG-to-PNG Download** (client/src/components/QRCodeModal.jsx) — *Supports §4.5.7 QR Code Asset Tag Module*

```jsx
import { QRCodeSVG } from 'qrcode.react';

const qrValue = JSON.stringify({
  tag: asset.asset_tag,
  name: asset.name,
  url: 'https://hospital-inventory-management-app.vercel.app/assets',
});

// Rendered QR (high error correction so a printed, partially-damaged tag still scans):
// <QRCodeSVG value={qrValue} size={200} level="H" includeMargin />

const handleDownload = () => {
  const svg = cardRef.current?.querySelector('svg');
  if (!svg) return;
  let svgStr = new XMLSerializer().serializeToString(svg);
  if (!svgStr.includes('xmlns=')) {
    svgStr = svgStr.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const url = URL.createObjectURL(new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' }));
  const img = new Image();
  img.onload = () => {
    const scale = 2, dim = svg.width?.baseVal?.value || 200;
    const canvas = document.createElement('canvas');
    canvas.width = dim * scale; canvas.height = dim * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${asset.asset_tag}-qrcode.png`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  img.src = url;
};
```

The QR code is rendered as an SVG with level-H error correction. For download, the live SVG is serialised, drawn onto an off-screen canvas over a solid white background at 2× resolution for print clarity, and exported as a PNG via `canvas.toDataURL` — all client-side, with no external image service.

**Snippet 8 — Global Toast Notification Host** (client/src/components/ui/Toast.jsx) — *Supports §4.5.8 Notification System*

```jsx
let addToastFn = null;
let counter = 0;
export const toast = {
  success: (msg) => addToastFn?.({ id: ++counter, type: 'success', msg }),
  error:   (msg) => addToastFn?.({ id: ++counter, type: 'error',   msg }),
  info:    (msg) => addToastFn?.({ id: ++counter, type: 'info',    msg }),
};

export default function ToastHost() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    addToastFn = (t) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 3000);
    };
    return () => { addToastFn = null; };
  }, []);
  // renders a fixed top-right stack of colour/icon-coded toasts
}
```

The notification system is implemented without a React context provider: a module-level function registered by the mounted host lets any module call `toast.success(...)` or `toast.error(...)` directly. Each toast auto-dismisses after three seconds and is styled by type, giving consistent user feedback across every page.

---

*End of report additions.*
