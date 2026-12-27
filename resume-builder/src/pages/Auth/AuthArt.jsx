import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { COVER_LETTERS, RESUMES } from '../HomePage/templates.js';

const MotionDiv = motion.div;
const [classic, modern, minimal, formal, tech] = RESUMES;
const COLUMNS = [
    [modern, COVER_LETTERS[4], classic],
    [tech, COVER_LETTERS[1], formal],
    [COVER_LETTERS[6], minimal, COVER_LETTERS[0]],
];
const SCORE = 92;
const CHECKS = ['Keywords', 'Sections', 'Formatting'];

// Moving wall of the real templates, with an example score filling up in front.
export default function AuthArt() {
    const reduce = useReducedMotion();
    const [score, setScore] = useState(reduce ? SCORE : 0);

    useEffect(() => {
        if (reduce) return undefined;
        const run = animate(38, SCORE, { duration: 2.4, delay: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: (value) => setScore(Math.round(value)) });
        return () => run.stop();
    }, [reduce]);

    return (
        <div className="au-art" aria-hidden="true">
            <div className="au-wall">
                {COLUMNS.map((column, index) => (
                    <div key={index} className="au-column">
                        {[0, 1].map((loop) => column.map((item) => <img key={`${loop}-${item.src}`} src={item.src} alt="" width="800" height="1131" />))}
                    </div>
                ))}
            </div>
            <MotionDiv className="au-score" initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                <div className="au-ring">
                    <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43" /><circle cx="50" cy="50" r="43" pathLength="100" strokeDasharray={`${score} 100`} /></svg>
                    <strong>{score}</strong>
                </div>
                <div>
                    <span className="au-score-title">ATS score</span>
                    <ul>
                        {CHECKS.map((check, index) => (
                            <motion.li key={check} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1 + index * 0.45 }}>
                                <svg viewBox="0 0 16 16"><path d="m3.500 8.500 3 3 6-7" /></svg>{check}
                            </motion.li>
                        ))}
                    </ul>
                </div>
            </MotionDiv>
        </div>
    );
}
