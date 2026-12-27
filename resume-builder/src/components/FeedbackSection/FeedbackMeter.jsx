import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import Icon from '../../pages/HomePage/Icon.jsx';

const TOOLS = [
    { label: 'ATS Resume Builder', icon: 'file', to: '/ats-resume-builder' },
    { label: 'All Job Portals', icon: 'globe', to: '/job-portals' },
    { label: 'JD Keyword Matching', icon: 'target', to: '/jd-match' },
    { label: 'Cover Letter Generator', icon: 'mail', to: '/cover-letter' },
    { label: 'LaTeX Editor', icon: 'code', to: '/latex-editor' },
    { label: 'AI Resume Analysis', icon: 'bulb', to: '/ats-resume-builder' },
    { label: 'AI Cold Email & DM', icon: 'send', to: '/network-outreach' },
];
const SCORE = 95;
const STATS = [
    { value: 8, label: 'Auto-fill sections' },
    { value: 5, unit: '+', label: 'ATS templates' },
    { value: 100, unit: '%', label: 'Free forever' },
];
const GAINS = [
    { value: 38, label: 'more interview callbacks' },
    { value: 42, label: 'higher recruiter response' },
];

export function WhatsAppLogo() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.148-.670.150-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.150-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 01-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.480-8.413z" />
        </svg>
    );
}

// The numbers count up and the meter fills when the card comes into view.
export default function FeedbackMeter() {
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const seen = useInView(ref, { once: true, amount: 0.35 });
    const [progress, setProgress] = useState(0);
    const part = reduce ? 1 : progress;
    const count = (value) => Math.round(value * part);

    useEffect(() => {
        if (reduce || !seen) return undefined;
        const run = animate(0, 1, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: setProgress });
        return () => run.stop();
    }, [reduce, seen]);

    return (
        <div className="fm" ref={ref}>
            <div className="fm-numbers">
                <div className="fm-gauge">
                    <svg viewBox="0 0 200 112" aria-hidden="true">
                        <path d="M14 100a86 86 0 0 1 172 0" />
                        <path d="M14 100a86 86 0 0 1 172 0" pathLength="100" strokeDasharray={`${SCORE * part} 200`} />
                        <circle cx="14" cy="100" r="6" style={{ transform: `rotate(${SCORE * part * 1.8}deg)` }} />
                    </svg>
                    <strong>{count(SCORE)}<sup>+</sup></strong>
                    <span>ATS score achievable</span>
                </div>
                <dl className="fm-stats">
                    {STATS.map(({ value, unit, label }) => <div key={label}><dt>{label}</dt><dd>{count(value)}<sup>{unit}</sup></dd></div>)}
                </dl>
            </div>

            <ul className="fm-tools">
                {TOOLS.map(({ label, icon, to }, index) => (
                    <li key={label}><Link to={to} style={{ '--i': index }}><Icon name={icon} />{label}</Link></li>
                ))}
            </ul>

            <ul className="fm-gains">
                {GAINS.map(({ value, label }) => (
                    <li key={label}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.500V3M3.500 7.500 8 3l4.500 4.500" /></svg><strong>{count(value)}%</strong>{label}</li>
                ))}
            </ul>
        </div>
    );
}
