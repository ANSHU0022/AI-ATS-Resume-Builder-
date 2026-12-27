import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { BuilderArt, LatexArt, LetterArt, MatchArt, SummaryArt, UploadArt } from "./FeatureArt.jsx";
import "./Features.css";

const MotionArticle = motion.article;

const Check = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <circle cx="9" cy="9" r="9" fill="#111111" />
    <path d="m5.500 9.200 2.400 2.400 4.600-5" stroke="#ffffff" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CARDS = [
  { num: "01", title: "ATS Resume Builder", Art: BuilderArt, points: ["8 structured sections — Summary, Skills, Experience & more", "Switch fonts & templates with one click", "Download pixel-perfect PDF — ready for any job portal", "Real-time ATS score as you type"] },
  { num: "02", title: "Upload & AI Parse", Art: UploadArt, points: ["AI extracts all data from your PDF resume", "Auto-fills every section — zero manual typing", "Edit, refine and re-download after parsing", "Cleans up formatting & ATS-optimizes automatically"] },
  { num: "03", title: "AI Summary Generator", Art: SummaryArt, points: ["One-click AI summary generation", "Regenerate unlimited times — keep the best", "AI tailors tone for your target industry & role", "Auto-updates instantly in your resume preview"] },
  { num: "04", title: "JD Keyword Matching", Art: MatchArt, points: ["AI scans JD and extracts critical keywords", "Shows matched vs. missing keywords clearly", "One-click auto-injects missing keywords into resume", "Live match score updates as you edit"] },
  { num: "05", title: "AI Cover Letter", Art: LetterArt, points: ["Analyses your resume + JD for best match", "Generates role-specific, personalized letters", "Multiple tone options — formal, confident, creative", "Edit, regenerate & download as PDF or Word"] },
  { num: "06", title: "LaTeX Editor", Art: LatexArt, points: ["Full LaTeX code editor with syntax highlighting", "Live side-by-side PDF preview as you type", "One-click compile — no local LaTeX install needed", "Download publication-quality PDF instantly"] },
];

// The cards drift gently while the page scrolls.
const Card = ({ card, index, scrollY }) => (
  <div style={{ transform: `translateY(${scrollY ? Math.sin((scrollY + index * 140) / 700) * 6 : 0}px)` }}>
    <MotionArticle className="ft-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}>
      <div className="ft-art" aria-hidden="true"><card.Art /></div>
      <div className="ft-body">
        <span className="ft-num">{card.num}</span>
        <h3>{card.title}</h3>
        <ul>{card.points.map((point) => <li key={point}><Check /><span>{point}</span></li>)}</ul>
      </div>
    </MotionArticle>
  </div>
);

export default function ATSForgeFeatures() {
  const [scrollY, setScrollY] = useState(0);
  const ticking = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="ft-section">
      <div className="ft-head">
        <p className="ft-over">Everything You Need</p>
        <h2>Get hired faster with our<br />feature-packed ATS suite</h2>
      </div>
      <div className="ft-grid">
        {CARDS.map((card, index) => <Card key={card.num} card={card} index={index} scrollY={scrollY} />)}
      </div>
    </section>
  );
}
