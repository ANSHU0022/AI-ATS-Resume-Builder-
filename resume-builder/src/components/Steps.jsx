import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "./Steps.css";

const MotionDiv = motion.div;

const StepIcon = ({ num }) => {
  const icons = {
    1: <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="4" y="2" width="10" height="13" rx="2" stroke="#111111" strokeWidth="1.6" fill="none" /><line x1="7" y1="6.5" x2="11" y2="6.5" stroke="#111111" strokeWidth="1.4" strokeLinecap="round" /><line x1="7" y1="9.5" x2="11" y2="9.5" stroke="#111111" strokeWidth="1.4" strokeLinecap="round" /><circle cx="16" cy="15.5" r="5" fill="#e6e6e6" stroke="#111111" strokeWidth="1.4" /><line x1="16" y1="18" x2="16" y2="13.5" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" /><polyline points="13.5,15.5 16,13 18.5,15.5" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>,
    2: <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="5.5" stroke="#111111" strokeWidth="1.5" fill="none" /><line x1="11" y1="3" x2="11" y2="1.2" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" /><line x1="11" y1="20.8" x2="11" y2="19" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" /><line x1="19" y1="11" x2="20.8" y2="11" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" /><line x1="1.2" y1="11" x2="3" y2="11" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" /><line x1="17.2" y1="4.8" x2="18.4" y2="3.6" stroke="#111111" strokeWidth="1.4" strokeLinecap="round" /><text x="11" y="14.5" textAnchor="middle" fontSize="6.5" fill="#111111" fontFamily="sans-serif" fontWeight="800">AI</text></svg>,
    3: <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="3" y="16" width="16" height="3" rx="1.5" stroke="#111111" strokeWidth="1.5" fill="none" /><line x1="11" y1="3" x2="11" y2="14" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" /><polyline points="7,10.5 11,14.5 15,10.5" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>,
  };
  return icons[num];
};

const STEPS = [
  { num: 1, title: "Upload your resume or fill manually", desc: "Upload your existing PDF resume — AI parses every section instantly. Or build from scratch by filling all 8 sections step by step at your own pace." },
  { num: 2, title: "Get AI suggestions & auto-formatting", desc: "AI rewrites your summary, injects matching keywords, and formats everything to ATS standards. Pick your favourite template and font with one click." },
  { num: 3, title: "Download your ATS-optimised CV", desc: "Export a pixel-perfect PDF in seconds — recruiter-ready, ATS-parsed, and built to land interviews. No formatting headaches, ever." },
];

export default function ATSForgeHowItWorks() {
  const [progress, setProgress] = useState(0);
  const sectionRef = useRef(null);

  // The three sheets slide apart slightly as the section scrolls past.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
        setProgress(Math.max(0, Math.min(1, 1 - top / window.innerHeight)));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="st-section" ref={sectionRef}>
      <div className="st-sheets" aria-hidden="true">
        <img className="is-back-left" src="/images/resume-europass.webp" alt="" width="640" height="905" loading="lazy" style={{ transform: `rotate(-3deg) translateY(${-10 * progress}px)` }} />
        <img className="is-back-right" src="/images/cover-letter.webp" alt="" width="640" height="905" loading="lazy" style={{ transform: `rotate(0.5deg) translateY(${10 * progress}px)` }} />
        <img className="is-front" src="/images/resume-classic.webp" alt="" width="640" height="905" loading="lazy" />
        <svg className="st-plus" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M8 1v14M1 8h14M22 9v10M17 14h10" /></svg>
      </div>

      <div className="st-text">
        <h2>Create your <span>job-winning</span>, <span>ATS-friendly</span> CV in 3 steps</h2>
        <ol>
          {STEPS.map((step, index) => (
            <li key={step.num}>
              <MotionDiv className="st-step" initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}>
                <span className="st-circle"><StepIcon num={step.num} /></span>
                <div>
                  <span className="st-num">Step {step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </MotionDiv>
            </li>
          ))}
        </ol>
        <Link className="st-cta" to="/ats-resume-builder">Build my ATS CV
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
    </section>
  );
}
