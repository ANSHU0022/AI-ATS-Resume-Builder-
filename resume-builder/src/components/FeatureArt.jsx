import { memo, useEffect, useRef, useState } from "react";

// Looping product demos at the top of the six feature cards. Each one is a list of
// timed steps; the step decides what is on screen. They only run while visible.
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Demo = ({ times, still, children }) => {
  const [step, setStep] = useState(() => (reduced() ? still : 0));
  const [aim, setAim] = useState(0); // where the cursor heads; it sets off before the step changes
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (reduced()) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const next = (step + 1) % times.length;
    const move = setTimeout(() => setAim(next), times[step] - 800);
    const timer = setTimeout(() => setStep(next), times[step]);
    return () => { clearTimeout(move); clearTimeout(timer); };
  }, [visible, step, times]);

  return <div className="fa" ref={ref}>{children(step, aim)}</div>;
};

const on = (name, active, extra = "") => `${name} ${active ? "is-on" : ""} ${extra}`;

const Typed = ({ text, active, speed = 45 }) => (
  <span className={on("fa-typed", active)}>
    {[...text].map((char, index) => <i key={index} style={{ animationDelay: `${index * speed}ms` }}>{char}</i>)}
  </span>
);

const Count = ({ to }) => {
  const [value, setValue] = useState(to);
  const shown = useRef(to);
  useEffect(() => {
    const from = shown.current;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      shown.current = Math.round(from + (to - from) * (1 - (1 - t) ** 3));
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return value;
};

const Tick = () => (
  <span className="fa-tick"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.5 3 3 6-7" /></svg></span>
);

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
);

const Browser = ({ show, action, className = "", children }) => (
  <div className={on("fa-window", show, className)}>
    <div className="fa-bar"><s /><s /><s /><span>atsforge.co.in</span>{action}</div>
    <div className="fa-main">{children}</div>
  </div>
);

const Phone = ({ show, title, className = "", children }) => (
  <div className={on("fa-phone", show, className)}>
    <div className="fa-status"><span>9:41</span><i /><b /></div>
    <div className="fa-title">{title}</div>
    {children}
  </div>
);

// Arrow on desktop scenes, a finger dot on phone scenes. x and y are % of the picture.
const Cursor = ({ x, y, touch, press, step }) => (
  <div className={`fa-cursor ${touch ? "is-touch" : ""}`} style={{ left: `${x}%`, top: `${y}%` }}>
    {press && <u key={step} />}
    <svg viewBox="0 0 20 22"><path d="M2 1.500v16l4.3-4 2.9 6.5 3-1.3-2.9-6.400h6z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
  </div>
);

const Toast = ({ show, children }) => <div className={on("fa-toast", show)}><Tick />{children}</div>;
const Sheet = ({ name, className = "", style }) => <img className={`fa-sheet ${className}`} style={style} src={`/images/${name}.webp`} alt="" width="640" height="905" loading="lazy" />;
const reveal = (percent) => ({ clipPath: `inset(0 0 ${100 - percent}% 0)` });

const Ring = ({ value }) => (
  <div className="fa-ring">
    <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" /><circle className={value > 80 ? "is-good" : "is-low"} cx="60" cy="60" r="51" pathLength="100" strokeDasharray={`${value} 100`} /></svg>
    <b><Count to={value} />%</b><small>match</small>
  </div>
);

/* 01 Fill the form, the resume builds itself, then the same resume on a phone. */
const BUILDER = [1500, 1500, 1900, 1500, 1800, 1800];
const FIELDS = [["Full name", "Anshu Prasad"], ["Job title", "Data Analyst"], ["Location", "Noida, India"]];
export const BuilderArt = memo(function BuilderArt() {
  return (
    <Demo times={BUILDER} still={2}>
      {(step, aim) => (
        <>
          <Browser show className={step > 3 ? "is-back" : ""} action={<em className="fa-button is-dark">Download</em>}>
            <div className="fa-form">
              <strong>Personal details</strong>
              {FIELDS.map(([label, value], index) => (
                <label key={label} className={step === index ? "is-focus" : ""}><small>{label}</small><span><Typed text={value} active={step >= index} /></span></label>
              ))}
            </div>
            <div className="fa-pane"><Sheet name="resume-classic" style={reveal([20, 48, 100, 100, 100, 100][step])} /></div>
          </Browser>
          <div className={on("fa-score", step < 3)}><small>ATS score</small><b><Count to={[38, 67, 94, 94, 94, 94][step]} /></b></div>
          <Phone show={step > 3} title="Preview" className="is-side">
            <div className="fa-phone-sheet"><Sheet name="resume-classic" /></div>
            <em className="fa-button is-dark is-wide is-float">{step === 5 ? "Saved" : "Download PDF"}</em>
          </Phone>
          <Toast show={step === 3}>PDF ready</Toast>
          <Cursor step={step} touch={step > 3} press={step === 3 || step === 5} {...[{ x: 30, y: 45 }, { x: 28, y: 63 }, { x: 30, y: 81 }, { x: 85, y: 15 }, { x: 74, y: 86 }, { x: 74, y: 86 }][aim]} />
        </>
      )}
    </Demo>
  );
});

/* 02 Upload from a phone, then watch every section fill on the desktop. */
const UPLOAD = [1700, 1900, 1500, 1300, 1300, 2000];
const PARSED = [["Personal details", "Filled"], ["Experience", "4 roles"], ["Education", "Filled"], ["Skills", "7 groups"]];
export const UploadArt = memo(function UploadArt() {
  return (
    <Demo times={UPLOAD} still={5}>
      {(step, aim) => (
        <>
          <Phone show={step < 2} title="Upload your CV">
            <div className="fa-drop"><UploadIcon /><span>Choose a PDF</span></div>
            <div className={on("fa-file", step === 1)}><span className="fa-pdf">PDF</span><div><span>Anshu_Resume.pdf</span><p><i /></p></div></div>
          </Phone>
          <Browser show={step > 1}>
            <div className="fa-pane is-left"><Sheet name="resume-europass" />{step > 1 && step < 5 && <span className="fa-scan" />}</div>
            <div className="fa-list">
              <strong>{step === 5 ? "8 of 8 sections" : "Reading your CV"}</strong>
              {PARSED.map(([name, value], index) => <div key={name} className={on("fa-row", step >= index + 2)}><Tick /><span>{name}</span><small>{value}</small></div>)}
            </div>
          </Browser>
          {step < 2 && <Cursor step={step} touch press={step === 1} x={aim ? 50 : 64} y={aim ? 44 : 78} />}
        </>
      )}
    </Demo>
  );
});

/* 03 Generate on the desktop, regenerate and accept on the phone. */
const SUMMARY = [1700, 1300, 3300, 2900, 1900];
const Lines = ({ show }) => <div className={on("fa-lines", show)}><i /><i /><i /><i /></div>;
export const SummaryArt = memo(function SummaryArt() {
  return (
    <Demo times={SUMMARY} still={2}>
      {(step, aim) => (
        <>
          <Browser show={step < 3}>
            <div className="fa-editor">
              <strong>Professional summary</strong>
              <div className="fa-box">
                <p className={on("fa-swap", step === 0)}>I work with data and make reports for the team.</p>
                <Lines show={step === 1} />
                <p className={on("fa-swap", step === 2)}><Typed active={step === 2} speed={17} text="Data analyst with a strong foundation in SQL, Python and Power BI. Turns raw data into clear reports that support faster decisions." /></p>
              </div>
              <em className="fa-button is-dark">{step === 1 ? "Writing…" : step === 2 ? "Regenerate" : "Generate with AI"}</em>
            </div>
          </Browser>
          <Phone show={step > 2} title="Summary">
            <div className="fa-pills"><span>Formal</span><span className="is-active">Confident</span></div>
            <div className="fa-box is-phone"><Typed active={step > 2} speed={17} text="Data analyst who builds dashboards and AI workflows that teams use every day. Skilled in SQL, Python and Power BI." /></div>
            <em className={`fa-button is-wide ${step === 4 ? "is-green" : "is-dark"}`}>{step === 4 ? "Added to resume" : "Use this"}</em>
          </Phone>
          <Cursor step={step} touch={step > 2} press={step === 1 || step === 4} {...[{ x: 60, y: 60 }, { x: 24, y: 86 }, { x: 24, y: 86 }, { x: 66, y: 70 }, { x: 50, y: 91 }][aim]} />
        </>
      )}
    </Demo>
  );
});

/* 04 Scan the job description, add the missing keywords, check it on a phone. */
const MATCH = [2400, 1800, 2300, 2600];
const KEYWORDS = ["SQL", "Python", "Tableau", "Statistics"];
export const MatchArt = memo(function MatchArt() {
  return (
    <Demo times={MATCH} still={2}>
      {(step, aim) => (
        <>
          <Browser show className={step === 3 ? "is-back" : ""}>
            <div className={`fa-job ${step === 0 ? "is-scanning" : ""}`}>
              <strong>Data Analyst</strong>
              <p>Build reports with <mark>SQL</mark> and <mark>Python</mark>. Create dashboards in <mark className={step > 1 ? "" : "is-missing"}>Tableau</mark> and use <mark className={step > 1 ? "" : "is-missing"}>Statistics</mark> to explain trends to the team.</p>
              <p>Work with product and finance teams.</p>
            </div>
            <div className="fa-result">
              <Ring value={[0, 62, 94, 94][step]} />
              <div className="fa-words">{KEYWORDS.map((word, index) => <span key={word} className={on(index < 2 || step > 1 ? "is-found" : "is-missing", step > 0)}>{word}</span>)}</div>
              <em className={`fa-button ${step > 1 ? "is-green" : "is-dark"}`}>{step > 1 ? "All added" : "Add missing"}</em>
            </div>
          </Browser>
          <Phone show={step === 3} title="JD Match" className="is-side">
            <div className="fa-phone-ring"><Ring value={step === 3 ? 94 : 0} /></div>
            {["Skills", "Experience", "Job title"].map((name) => <div className="fa-row is-on" key={name}><Tick /><span>{name}</span></div>)}
          </Phone>
          {step < 3 && <Cursor step={step} press={step === 2} x={aim ? 77 : 40} y={aim ? 90 : 72} />}
        </>
      )}
    </Demo>
  );
});

/* 05 Pick a tone on the phone, the letter is written and downloaded on the desktop. */
const LETTER = [1400, 1400, 1300, 2700, 2100];
export const LetterArt = memo(function LetterArt() {
  return (
    <Demo times={LETTER} still={4}>
      {(step, aim) => (
        <>
          <Phone show={step < 3} title="Cover letter">
            <small>Tone</small>
            <div className="fa-options">{["Professional", "Confident", "Creative"].map((tone, index) => <span key={tone} className={index === (step ? 1 : 0) ? "is-active" : ""}>{tone}</span>)}</div>
            <em className="fa-button is-dark is-wide">{step === 2 ? "Writing…" : "Write my letter"}</em>
          </Phone>
          <Browser show={step > 2}>
            <div className="fa-pane is-left is-large"><Sheet name="cover-letter" style={reveal(step > 2 ? 100 : 12)} /></div>
            <div className="fa-side">
              <small>Tone</small><span>Confident</span>
              <small>Length</small><span>Medium</span>
              <em className="fa-button is-dark">PDF</em><em className="fa-button">Word</em>
            </div>
          </Browser>
          <Toast show={step === 4}>Letter downloaded</Toast>
          <Cursor step={step} touch={step < 3} press={step === 1 || step === 2 || step === 4} {...[{ x: 66, y: 74 }, { x: 58, y: 53 }, { x: 50, y: 85 }, { x: 60, y: 78 }, { x: 81, y: 67 }][aim]} />
        </>
      )}
    </Demo>
  );
});

/* 06 Type the code, compile it, open the PDF on a phone. */
const LATEX = [3400, 1300, 2300, 1700, 1600];
const CODE = [["\\documentclass", "{article}"], ["\\begin", "{document}"], ["\\name", "{Anshu Prasad}"], ["\\section", "{Experience}"], ["\\role", "{BNC Global}"], ["\\section", "{Skills}"], ["\\end", "{document}"]];
export const LatexArt = memo(function LatexArt() {
  return (
    <Demo times={LATEX} still={2}>
      {(step, aim) => (
        <>
          <Browser show className={step > 2 ? "is-back" : ""} action={<em className="fa-button is-dark">{step === 1 ? "Compiling…" : "Compile"}</em>}>
            <div className={on("fa-code", step === 0)}>
              {CODE.map(([command, value], row) => (
                <div key={row} style={{ animationDelay: `${row * 360}ms` }}><i>{row + 1}</i><span>{command}</span><b>{value}</b></div>
              ))}
            </div>
            <div className="fa-pane">
              <span className={on("fa-spin", step === 1)} />
              <Sheet name="resume-classic" className={step > 1 ? "is-ready" : "is-waiting"} />
            </div>
          </Browser>
          <Phone show={step > 2} title="resume.pdf" className="is-side">
            <div className="fa-phone-sheet"><Sheet name="resume-classic" /></div>
            <em className="fa-button is-dark is-wide is-float">{step === 4 ? "Saved" : "Download PDF"}</em>
          </Phone>
          <Cursor step={step} touch={step > 2} press={step === 1 || step === 4} {...[{ x: 44, y: 74 }, { x: 85, y: 15 }, { x: 80, y: 44 }, { x: 74, y: 86 }, { x: 74, y: 86 }][aim]} />
        </>
      )}
    </Demo>
  );
});
