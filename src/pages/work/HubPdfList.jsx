import { usePdfDownload, PdfStatus } from "./PdfDownload";
import { HUB_SECTORS } from "./hubSectors";

/* The 11 ready-made PDFs in one place (what «اطبع قائمة PDF» opens). Real file links: they work with scripts off;
 * with scripts they also say whether the file arrived, and what to do inside an app's browser. */
function Row({ page }) {
  const dl = usePdfDownload(page.slug);
  const { step } = dl.state;
  return (
    <li data-state={step}>
      <a className="we-pdf-link" {...dl.linkProps} aria-label={`تحميل قائمة ${page.field} بصيغة PDF`}>
        <b>{page.field}</b>
        <span aria-hidden="true">{step === "loading" ? "…" : step === "done" ? "✓" : "↓"}</span>
      </a>
      <PdfStatus dl={dl} />
    </li>
  );
}

export default function HubPdfList() {
  return (
    <div className="we-pdfs">
      {HUB_SECTORS.map((s) => (
        <div key={s.id} className="we-pdfs-col">
          <h3>{s.title}</h3>
          <ul>
            {s.pages.map((p) => <Row key={p.slug} page={p} />)}
          </ul>
        </div>
      ))}
    </div>
  );
}
