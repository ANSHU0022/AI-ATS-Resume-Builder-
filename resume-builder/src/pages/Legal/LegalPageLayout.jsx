import { Link } from "react-router-dom";

const shellStyle = {
  minHeight: "var(--screen)",
  background: "linear-gradient(180deg, #fafafa 0%, #ffffff 42%, #fafafa 100%)",
  padding: "40px 16px 72px",
};

const cardStyle = {
  maxWidth: 900,
  margin: "0 auto",
  background: "#ffffff",
  border: "1px solid #e7e7e7",
  borderRadius: 24,
  boxShadow: "0 18px 44px rgba(23,23,23, 0.08)",
  overflow: "hidden",
};

const headerStyle = {
  padding: "28px 28px 22px",
  background: "linear-gradient(135deg, #f2f2f2 0%, #fafafa 55%, #ffffff 100%)",
  borderBottom: "1px solid #e7e7e7",
};

const bodyStyle = {
  padding: "28px",
  color: "#3f3f3f",
  fontSize: 15,
  lineHeight: 1.75,
};

const navLinkStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "9px 14px",
  borderRadius: 999,
  border: "1px solid #d4d4d4",
  textDecoration: "none",
  color: "#3f3f3f",
  fontWeight: 700,
  fontSize: 13,
  background: "#fff",
};

export default function LegalPageLayout({ title, lastUpdated, intro, sections }) {
  return (
    <div style={shellStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "inline-flex", padding: "6px 11px", borderRadius: 999, background: "#ffffffd9", border: "1px solid #e8e8e8", color: "#111111", fontSize: 11, fontWeight: 800, letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 12 }}>
                ATSForge Legal
              </div>
              <h1 style={{ margin: "0 0 8px 0", fontFamily: "'Faculty Glyphic', 'Segoe UI', system-ui, sans-serif", fontSize: 34, lineHeight: 1.1, letterSpacing: -0.3, color: "#171717" }}>{title}</h1>
              <p style={{ margin: 0, color: "#727272", fontSize: 13, fontWeight: 700 }}>Last updated: {lastUpdated}</p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link to="/" style={navLinkStyle}>Home</Link>
              <Link to="/ats-resume-builder" style={navLinkStyle}>Resume Builder</Link>
            </div>
          </div>
          <p style={{ margin: "16px 0 0 0", color: "#535353", fontSize: 15, lineHeight: 1.7, maxWidth: 760 }}>{intro}</p>
        </div>

        <div style={bodyStyle}>
          {sections.map((section) => (
            <section key={section.title} style={{ marginBottom: 26 }}>
              <h2 style={{ margin: "0 0 10px 0", fontFamily: "'Faculty Glyphic', 'Segoe UI', system-ui, sans-serif", fontSize: 20, color: "#171717", letterSpacing: -0.3 }}>{section.title}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={index} style={{ margin: index === section.paragraphs.length - 1 ? 0 : "0 0 12px 0" }}>
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
