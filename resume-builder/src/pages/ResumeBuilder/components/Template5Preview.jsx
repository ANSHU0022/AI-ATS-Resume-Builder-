import { useEffect, useMemo, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorkerUrl from "pdfjs-dist/build/pdf.worker.min.js?url";
import FitPage from "../../../components/FitPage.jsx";
import { compileLatexCode } from "../../latex-editor/services/latexService";
import { createPdfBlobUrl } from "../../latex-editor/utils/latexHelpers";
import { buildTemplate5Latex } from "../templates/template5Latex";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

const PAGE_W = 794; // same page width as the other templates

export default function Template5Preview({ data, zoom, onPreviewChange }) {
  const latexCode = useMemo(() => buildTemplate5Latex(data), [data]);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [errors, setErrors] = useState([]);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [retryNonce, setRetryNonce] = useState(0);
  const [pages, setPages] = useState([]);
  const latestUrlRef = useRef(null);
  const compileRequestRef = useRef(0);
  const lastCompiledLatexRef = useRef("");

  const beginCooldown = (seconds = 30) => {
    setCooldownSeconds(seconds);
  };

  const clearPreviewUrl = () => {
    if (latestUrlRef.current) {
      URL.revokeObjectURL(latestUrlRef.current);
      latestUrlRef.current = null;
    }
    setPdfUrl(null);
    setPages([]);
  };

  useEffect(() => {
    if (cooldownSeconds > 0) return undefined;

    const timer = setTimeout(async () => {
      if (latexCode === lastCompiledLatexRef.current) return;

      const requestId = compileRequestRef.current + 1;
      compileRequestRef.current = requestId;
      setIsCompiling(true);
      setErrors([]);
      onPreviewChange?.({ pdfUrl: latestUrlRef.current, isCompiling: true, errors: [], latexCode });

      const result = await compileLatexCode(latexCode);
      if (requestId !== compileRequestRef.current) return;

      if (result.success && result.pdf) {
        const nextUrl = createPdfBlobUrl(result.pdf);
        if (latestUrlRef.current) URL.revokeObjectURL(latestUrlRef.current);
        latestUrlRef.current = nextUrl;
        lastCompiledLatexRef.current = latexCode;
        setPdfUrl(nextUrl);
        setErrors([]);
        setCooldownSeconds(0);
        onPreviewChange?.({ pdfUrl: nextUrl, isCompiling: false, errors: [], latexCode });
      } else {
        const nextErrors = result.retryableBusy
          ? [{ message: "Server is too busy. Try again after 30 seconds." }]
          : (result.errors || [{ message: "Template 5 compilation failed." }]);
        clearPreviewUrl();
        setErrors(nextErrors);
        if (result.retryableBusy) beginCooldown(30);
        onPreviewChange?.({ pdfUrl: null, isCompiling: false, errors: nextErrors, latexCode });
      }

      setIsCompiling(false);
    }, 1400);

    return () => clearTimeout(timer);
  }, [cooldownSeconds, latexCode, onPreviewChange, retryNonce]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldownSeconds((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    return () => {
      clearPreviewUrl();
    };
  }, []);

  // Draw the PDF pages ourselves. The browser's own PDF viewer adds a dark background and cuts off the sides.
  useEffect(() => {
    if (!pdfUrl) return undefined;
    let cancelled = false;

    const drawPages = async () => {
      try {
        const pdf = await pdfjsLib.getDocument(pdfUrl).promise;
        const drawn = [];
        for (let number = 1; number <= pdf.numPages && !cancelled; number += 1) {
          const page = await pdf.getPage(number);
          const view = page.getViewport({ scale: PAGE_W / page.getViewport({ scale: 1 }).width });
          const sharp = page.getViewport({ scale: view.scale * 2.5 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(sharp.width);
          canvas.height = Math.ceil(sharp.height);
          await page.render({ canvasContext: canvas.getContext("2d"), viewport: sharp }).promise;
          const links = (await page.getAnnotations())
            .filter((item) => item.subtype === "Link" && item.url)
            .map((item) => {
              const [x1, y1, x2, y2] = view.convertToViewportRectangle(item.rect);
              return { url: item.url, left: Math.min(x1, x2), top: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) };
            });
          drawn.push({ number, src: canvas.toDataURL("image/png"), height: view.height, links });
        }
        if (!cancelled) setPages(drawn);
      } catch {
        if (!cancelled) setErrors([{ message: "The preview could not be drawn. You can still download the PDF." }]);
      }
    };

    drawPages();
    return () => { cancelled = true; };
  }, [pdfUrl]);

  return (
    <>
      {errors.length > 0 && (
        <div style={{ width: "min(794px, calc(100% - 40px))", boxSizing: "border-box", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, background: "#fff", border: "1px solid #e7e7e7", borderRadius: 14, padding: "14px 16px", color: "#111111" }}>
          <div style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{errors[0]?.message || "Unknown LaTeX compilation error."}</div>
          <button
            onClick={() => {
              setErrors([]);
              lastCompiledLatexRef.current = "";
              setRetryNonce((value) => value + 1);
            }}
            disabled={isCompiling || cooldownSeconds > 0}
            style={{ flexShrink: 0, padding: "8px 14px", borderRadius: 999, border: "none", background: "#111111", color: "#fff", fontSize: 12, cursor: "pointer", opacity: isCompiling || cooldownSeconds > 0 ? 0.6 : 1 }}
          >
            {cooldownSeconds > 0 ? `Try after ${cooldownSeconds}s` : "Reload"}
          </button>
        </div>
      )}

      <FitPage zoom={zoom}>
        {pages.length > 0 ? pages.map((page) => (
          <div key={page.number} style={{ position: "relative", width: PAGE_W, height: page.height, marginBottom: 24, background: "#fff", borderRadius: 2, boxShadow: "0 4px 24px rgba(0,0,0,0.13)", overflow: "hidden" }}>
            <img src={page.src} alt={`Resume page ${page.number}`} style={{ display: "block", width: "100%", height: "100%" }} />
            {page.links.map(({ url, ...box }) => (
              <a key={`${url}-${box.left}-${box.top}`} href={url} target="_blank" rel="noopener noreferrer" aria-label={url} style={{ position: "absolute", ...box }} />
            ))}
          </div>
        )) : (
          <div style={{ width: PAGE_W, height: 1027, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 300, boxSizing: "border-box", background: "#fff", borderRadius: 2, boxShadow: "0 4px 24px rgba(0,0,0,0.13)", color: "#6a6a66", fontSize: 15 }}>
            {errors.length === 0 && <><div className="rb-template5-loading-ring" />Preparing your resume...</>}
          </div>
        )}
      </FitPage>
    </>
  );
}
