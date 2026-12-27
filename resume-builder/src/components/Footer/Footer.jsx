import { Link, useNavigate } from 'react-router-dom';
import './Footer.css';

const columns = [
    {
        title: 'Product',
        links: [
            { label: 'Resume Builder', path: '/ats-resume-builder' },
            { label: 'LaTeX Editor', path: '/latex-editor' },
            { label: 'CV Upload & Auto-fill', path: '/ats-resume-builder', state: { openUpload: true } },
            { label: 'Cover Letter Generator', path: '/cover-letter' },
            { label: 'Job Description Keyword Match', path: '/jd-match' },
            { label: 'Networking', path: '/network-outreach' },
        ],
    },
    {
        title: 'Features',
        links: [
            { label: 'ATS Score Checker', path: '/ats-resume-builder' },
            { label: 'AI Summary Generator', path: '/ats-resume-builder' },
            { label: 'JD Keyword Match', path: '/jd-match' },
            { label: 'PDF Export', path: '/ats-resume-builder' },
            { label: 'Cold Email', path: '/network-outreach' },
            { label: 'Cold DM', path: '/network-outreach' },
            { label: 'Job Portals by Country', path: '/job-portals' },
        ],
    },
    {
        title: 'Templates',
        links: [
            { label: 'Classic' },
            { label: 'Modern' },
            { label: 'Minimal' },
            { label: 'LaTeX Resume' },
        ],
    },
];

export default function Footer() {
    const navigate = useNavigate();
    const year = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-inner">

                {/* Brand column */}
                <div className="footer-brand">
                    <div className="footer-logo" onClick={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                        <img src="/atsforge-logo.svg" alt="ATSForge Logo" className="footer-logo-img" />
                    </div>
                    <p className="footer-tagline">
                        Build professional, ATS-optimized resumes in minutes.<br />
                        Free forever. No sign-up required.
                    </p>
                </div>

                {/* Dynamic link columns */}
                {columns.map(col => (
                    <div key={col.title} className="footer-col">
                        <div className="footer-col-title">{col.title}</div>
                        {col.links.map(link => (link.path
                            ? <Link key={link.label} className="footer-col-link" to={link.path} state={link.state}>{link.label}</Link>
                            : <span key={link.label} className="footer-col-link">{link.label}</span>
                        ))}
                    </div>
                ))}
            </div>

            {/* Bottom bar */}
            <div className="footer-bottom">
                <span>© {year} ATSForge. All rights reserved.</span>
                <div className="footer-bottom-links">
                    <span>Free to use</span>
                    <span className="footer-dot">·</span>
                    <a className="footer-bottom-link" href="/guides">Guides</a>
                    <span className="footer-dot">·</span>
                    <Link className="footer-bottom-link" to="/privacy-policy">Privacy Policy</Link>
                    <span className="footer-dot">·</span>
                    <Link className="footer-bottom-link" to="/terms-and-conditions">Terms & Conditions</Link>
                </div>
            </div>
        </footer>
    );
}
