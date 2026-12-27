/* global __PORTAL_SUMMARY__ */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Features from '../../components/Features.jsx';
import Steps from '../../components/Steps.jsx';
import LaunchVideo from '../../components/LaunchVideo.jsx';
import FeedbackSection from '../../components/FeedbackSection/FeedbackSection.jsx';
import TemplateCarousel from './TemplateCarousel.jsx';
import Icon from './Icon.jsx';
import { COVER_LETTERS, RESUMES } from './templates.js';
import './HomePage.css';

const MotionDiv = motion.div;
const MotionPill = motion.i;
const EASE = [0.22, 1, 0.36, 1];
const PORTALS = __PORTAL_SUMMARY__;

const STATS = [
    [PORTALS.total, 'job portals'],
    [PORTALS.countries, 'countries'],
    [RESUMES.length, 'resume templates'],
    [COVER_LETTERS.length, 'cover letters'],
    [6, 'tools'],
    ['Free', 'to use'],
];

const TABS = [
    { id: 'resumes', label: 'Resumes', icon: 'file' },
    { id: 'letters', label: 'Cover letters', icon: 'mail' },
    { id: 'portals', label: 'Job portals', icon: 'globe' },
];

function Reveal({ children, delay = 0, className, ...rest }) {
    const reduce = useReducedMotion();
    return (
        <MotionDiv className={className} initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: EASE, delay }} {...rest}>
            {children}
        </MotionDiv>
    );
}

function Gallery({ onUse }) {
    const [tab, setTab] = useState('resumes');
    const items = tab === 'letters' ? COVER_LETTERS : RESUMES;
    const title = { resumes: 'Resume templates', letters: 'Cover letter templates', portals: 'Job portals' }[tab];
    const link = { resumes: '/ats-resume-builder', letters: '/cover-letter', portals: '/job-portals' }[tab];

    return (
        <section className="hm-gallery" id="templates">
            <div className="hm-switch" role="group" aria-label="Show">
                {TABS.map((item) => (
                    <button key={item.id} type="button" aria-pressed={tab === item.id} className={tab === item.id ? 'is-on' : ''} onClick={() => setTab(item.id)}>
                        {tab === item.id && <MotionPill layoutId="hm-pill" className="hm-switch-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                        <Icon name={item.icon} /><span>{item.label}</span>
                    </button>
                ))}
            </div>

            <div className="hm-gallery-head">
                <h2>{title}</h2>
                <Link className="hm-more" to={link}>{tab === 'portals' ? `See all ${PORTALS.countries} countries` : 'Open editor'}<Icon name="chevron" /></Link>
            </div>

            {tab === 'portals' ? (
                <div className="hm-countries" key="portals">
                    {PORTALS.featured.map((country, index) => (
                        <Reveal key={country.slug} delay={Math.min(index, 5) * 0.04}>
                            <Link className="hm-country" to={`/job-portals/${country.slug}`}>
                                <span className="hm-country-top">
                                    <img src={`/flags/${country.cc}.webp`} alt="" width="26" height="18" loading="lazy" />{country.name}
                                </span>
                                <span className="hm-country-foot">
                                    <span className="hm-logos">
                                        {country.portals.map((portal) => <img key={portal.name} src={`/portal-logos/${portal.logo}`} alt={portal.name} title={portal.name} width="22" height="22" loading="lazy" />)}
                                    </span>
                                    {country.count} portals
                                </span>
                            </Link>
                        </Reveal>
                    ))}
                </div>
            ) : (
                <div className={`hm-templates is-${tab}`} key={tab}>
                    {items.map((item, index) => (
                        <Reveal key={item.src} delay={index * 0.05}>
                            <button type="button" className="hm-template" onClick={() => onUse(item)}>
                                <span className="hm-sheet"><img src={item.src} alt={`${item.name} template`} width="640" height="905" loading="lazy" /></span>
                                <span className="hm-template-name">{item.name}</span>
                                <span className="hm-template-for">{item.best}</span>
                            </button>
                        </Reveal>
                    ))}
                </div>
            )}
        </section>
    );
}

export default function HomePage() {
    const navigate = useNavigate();

    useEffect(() => {
        if (!window.history.state?.usr?.scrollToFeedback) return undefined;
        const timer = setTimeout(() => {
            document.getElementById('feedback')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.replaceState({ ...window.history.state, usr: { ...window.history.state?.usr, scrollToFeedback: false } }, '');
        }, 150);
        return () => clearTimeout(timer);
    }, []);

    const upload = () => navigate('/ats-resume-builder', { state: { openUpload: true } });
    const applyTemplate = (item) => {
        if (item.kind === 'letter') localStorage.setItem('cl_template', item.id);
        navigate(item.kind === 'letter' ? '/cover-letter' : '/ats-resume-builder', { state: item.kind === 'letter' ? undefined : { template: item.id } });
    };

    return (
        <main className="hm-page">
            <div className="hm-top">
            <div className="hm-glow" aria-hidden="true"><i /><i /><i /></div>
            <section className="hm-hero">
                <div className="hm-over hm-enter" style={{ animationDelay: '0s' }}>Resume and job search suite</div>
                <div className="hm-enter" style={{ animationDelay: '0.06s' }}><h1>Build an <span>ATS-friendly</span> resume that scores high.</h1></div>
                <div className="hm-enter" style={{ animationDelay: '0.12s' }}><p className="hm-lead">See your ATS score as you write, match your CV to the job and find where to apply in {PORTALS.countries} countries.</p></div>
                <div className="hm-ctas hm-enter" style={{ animationDelay: '0.18s' }}>
                    <Link className="hm-btn is-primary" to="/ats-resume-builder">Build my resume</Link>
                    <button type="button" className="hm-btn is-secondary" onClick={upload}><Icon name="upload" />Upload existing CV</button>
                </div>
                <div className="hm-note hm-enter" style={{ animationDelay: '0.24s' }}>Free · No sign-up · PDF download</div>
            </section>

            <TemplateCarousel />
            </div>

            <div className="hm-stats">
                {STATS.map(([value, label], index) => (
                    <Reveal key={label} className="hm-stat" delay={index * 0.05}><strong>{value}</strong><span>{label}</span></Reveal>
                ))}
            </div>

            <Gallery onUse={applyTemplate} />

            <div className="hm-marquee">
                <div className="hm-marquee-track">
                    {[0, 1].map((loop) => <img key={loop} src="/featured-in-logos (1).svg" alt={loop ? '' : 'Company logos'} width="3422" height="50" />)}
                </div>
            </div>

            <Features />

            <Steps />

            <LaunchVideo />

            <FeedbackSection />
        </main>
    );
}
