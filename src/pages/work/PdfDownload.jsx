import { useEffect, useState } from "react";
import { Button } from "../../inner-light";
import { track } from "../../lib/track";
import "./pdf-download.css";

/* ============================================================================
 * The field's ready-made PDF (public/work-english/pdf/, built by scripts/work-pdf/build.mjs).
 *
 * It replaces a window.print() button that did nothing in Safari on a Mac: Safari ignores print() while the page is
 * loading anything, and the first tap on that button was itself what started loading the analytics script.
 *
 * So: a real link with `download`, which works with no script at all. The script never stands between the tap and the
 * file; beside it, it asks for the same URL and checks that a real PDF came back before it says «تم».
 * Self-contained: place <PdfDownload slug="medical" /> anywhere.
 * ========================================================================== */

export const pdfHref = (slug) => `/work-english/pdf/fluentia-${slug}-terms.pdf`;

// browsers inside other apps: many of them cannot save a file and say nothing
const IN_APP = /musical_ly|BytedanceWebview|TikTok|trill_|Instagram|FBAN|FBAV|Snapchat|\bLine\/|Twitter|LinkedInApp/i;
const inApp = () => typeof navigator !== "undefined" && IN_APP.test(navigator.userAgent);

export default function PdfDownload({ slug, label = "طباعة القائمة أو حفظها PDF", variant = "secondary" }) {
  const [state, setState] = useState({ step: "idle" });
  const [copied, setCopied] = useState("");
  const href = pdfHref(slug);
  // after mount, not during render: the prerendered HTML is the ordinary link and React does not patch it on hydration
  const [embedded, setEmbedded] = useState(false);
  useEffect(() => setEmbedded(inApp()), []);

  const check = async () => {
    try {
      const res = await fetch(href);
      const type = res.headers.get("content-type") || "";
      if (!res.ok || !type.includes("application/pdf")) throw new Error(`${res.status} ${type}`);
      const file = await res.blob();
      if ((await file.slice(0, 5).text()) !== "%PDF-") throw new Error("not a pdf");
      setState({ step: "done", kb: Math.round(file.size / 1024) });
      track("work_pdf_download", { field: slug, page_path: window.location.pathname });
    } catch {
      setState({ step: "error" });
    }
  };

  const onClick = () => {
    track("work_glossary_print", { field: slug });
    if (embedded) {
      setState({ step: "embedded" });
      return;
    }
    setState({ step: "loading" });
    check();
  };

  const copy = async () => {
    const url = new URL(href, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied("نُسخ الرابط");
    } catch {
      setCopied(url);
    }
  };

  return (
    <div className="pdf-dl" data-state={state.step}>
      <Button variant={variant} href={href} onClick={onClick} {...(embedded ? {} : { download: `fluentia-${slug}-terms.pdf` })}>
        {state.step === "loading" ? "جاري التحميل…" : label}
      </Button>
      <p className="pdf-dl-note" role="status">
        {state.step === "idle" ? "ملف جاهز بتصميم طلاقة. " : null}
        {state.step === "loading" ? "جاري تحميل الملف… " : null}
        {state.step === "done" ? `تم تحميل الملف (${state.kb} كيلوبايت). إذا لم يظهر في التنزيلات: ` : null}
        {state.step === "error" ? "تعذّر تحميل الملف. يمكن المحاولة مرة أخرى، أو: " : null}
        {state.step === "embedded" ? "متصفح هذا التطبيق قد لا يحفظ الملفات. الأفضل فتح الصفحة في Safari أو Chrome من قائمة التطبيق، أو: " : null}
        <a href={href} target="_blank" rel="noopener"><span>فتح ملف <bdi dir="ltr">PDF</bdi></span></a>
        {state.step === "embedded" ? (
          <>
            <button type="button" onClick={copy}>نسخ رابط الملف</button>
            {copied ? <bdi className="pdf-dl-copied">{copied}</bdi> : null}
          </>
        ) : null}
      </p>
    </div>
  );
}
