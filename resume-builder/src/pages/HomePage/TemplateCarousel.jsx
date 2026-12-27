import { useRef } from 'react';
import { useAnimationFrame, useReducedMotion } from 'framer-motion';
import { COVER_LETTERS, EXAMPLES, RESUMES } from './templates.js';

const [classic, modern, minimal, formal, tech] = RESUMES;
const [executive, , , centered, banner] = COVER_LETTERS;
const [europass, anshu] = EXAMPLES;
const START = 2; // the Europass CV opens in the centre, Anshu's resume follows
const SLIDES = [executive, tech, europass, anshu, modern, minimal, banner, classic, centered, formal];
const COUNT = SLIDES.length;
const SPEED = 0.16; // slides per second

// Sideways offset, turn and depth for a slide 0, 1, 2… places from the centre.
const POSES = [[0, 0, 70], [262, 34, -90], [462, 48, -230], [630, 56, -360], [765, 62, -470], [870, 66, -560]];
const poseAt = (distance) => {
    const index = Math.min(Math.floor(distance), POSES.length - 2);
    const part = Math.min(distance - index, 1);
    return POSES[index].map((value, key) => value + (POSES[index + 1][key] - value) * part);
};

export default function TemplateCarousel() {
    const reduce = useReducedMotion();
    const slides = useRef([]);
    const position = useRef(START);
    const velocity = useRef(0);
    const drag = useRef(null);
    const stage = useRef(null);

    useAnimationFrame((_, delta) => {
        // One last frame can run while the page is closing. An error here would stop every animation on the site.
        if (!stage.current) return;
        if (!drag.current) {
            const target = reduce ? 0 : SPEED;
            velocity.current += (target - velocity.current) * Math.min(1, delta / 600);
            position.current += (velocity.current * delta) / 1000;
        }
        // Seven sheets fit the width on a computer; a phone shows one with its neighbours at the edges.
        const phone = window.innerWidth < 700;
        const size = phone ? 1 : Math.min(1, stage.current.clientWidth / 1240);
        const spread = phone ? 0.62 : size;
        slides.current.forEach((slide, index) => {
            if (!slide) return;
            let offset = (((index - position.current) % COUNT) + COUNT) % COUNT;
            if (offset > COUNT / 2) offset -= COUNT;
            const distance = Math.abs(offset);
            const side = Math.sign(offset);
            const [x, turn, depth] = poseAt(distance);
            slide.style.transform = `translate3d(${side * x * spread}px,0,${depth}px) rotateY(${-side * turn}deg) scale(${size})`;
            slide.style.zIndex = String(100 - Math.round(distance * 10));
            slide.style.opacity = String(Math.max(0, Math.min(1, 1 - (distance - 3) * 1.6)));
        });
    });

    const down = (event) => {
        if (event.button) return;
        drag.current = { x: event.clientX, from: position.current, time: performance.now() };
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const move = (event) => {
        if (!drag.current) return;
        const distance = event.clientX - drag.current.x;
        const now = performance.now();
        const next = drag.current.from - distance / 262;
        velocity.current = ((next - position.current) / Math.max(1, now - drag.current.time)) * 1000;
        drag.current.time = now;
        position.current = next;
    };
    const up = () => {
        if (!drag.current) return;
        drag.current = null;
        velocity.current = Math.max(-3, Math.min(3, velocity.current));
    };

    // The same templates are listed as buttons further down, so this is decoration: it can be dragged, not clicked.
    return (
        <div className="hm-carousel hm-enter" aria-hidden="true" style={{ animationDelay: '0.3s' }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="hm-stage" ref={stage}>
                {SLIDES.map((slide, index) => (
                    <div key={slide.src} className="hm-slide" ref={(element) => { slides.current[index] = element; }}>
                        <img src={slide.src} alt="" draggable="false" width="640" height="905" />
                    </div>
                ))}
            </div>
        </div>
    );
}
