// The cover letter designs. The preview, the PDF and the homepage pictures all use this
// one component. Styles are inline because the PDF server receives only this markup.
// Everything is real text in reading order, so applicant tracking systems can read it.
// Keep letter spacing small: wide spacing makes them read a name as single letters.
const INK = "#14181f";
const SOFT = "#4b5563";
const LINE = "#d5d9df";
const DEEP = "#1d2836";

const initialsOf = (name) => name.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
const joined = (items) => items.filter(Boolean).join("   |   ");

export default function LetterPaper({ template, name, role, email, phone, location, links = [], date, manager, company, headingFont, bodyFont, fontSize, lineHeight, children }) {
    const head = { fontFamily: headingFont, fontWeight: 700, color: INK };
    const contact = [email, phone, location, ...links].filter(Boolean);
    const label = { fontSize: "8pt", fontWeight: 600, letterSpacing: "0.4px", textTransform: "uppercase" };

    const letter = (
        <>
            {role && <div style={{ ...head, fontSize: "12pt", marginBottom: 16 }}>Application for {role}</div>}
            <div style={{ fontSize: `${fontSize}pt`, lineHeight, color: "#262c36" }}>
                <div style={{ marginBottom: "0.9em" }}>Dear {manager || "Hiring Team"},</div>
                {children}
                <div style={{ marginTop: "1.4em" }}>Sincerely,</div>
            </div>
            <div style={{ ...head, fontSize: "15pt", marginTop: 14 }}>{name}</div>
        </>
    );
    const recipient = (
        <div style={{ fontSize: "10pt", lineHeight: 1.55, color: SOFT }}>
            {manager && <div style={{ fontWeight: 600, color: INK }}>{manager}</div>}
            {company && <div>{company}</div>}
        </div>
    );
    const dateAndRecipient = (
        <div style={{ display: "flex", justifyContent: "space-between", gap: 24, marginBottom: 26 }}>
            {recipient}<div style={{ fontSize: "10pt", color: SOFT, whiteSpace: "nowrap" }}>{date}</div>
        </div>
    );
    const page = (style, content) => (
        <div className="cl-paper" style={{ width: 794, minHeight: 1122, boxSizing: "border-box", background: "#fff", color: INK, fontFamily: bodyFont, overflowWrap: "anywhere", ...style }}>{content}</div>
    );
    // A narrow column with the contact details, next to the letter.
    const column = (dark) => {
        const text = dark ? "#d3dae3" : SOFT;
        const block = (title, items) => items.some(Boolean) && (
            <div style={{ marginTop: 30 }}>
                <div style={{ ...label, color: dark ? "#93a1b3" : INK, paddingBottom: 8, marginBottom: 10, borderBottom: `1px solid ${dark ? "#3a4859" : "#cfd4db"}` }}>{title}</div>
                {items.filter(Boolean).map((item) => <div key={item} style={{ fontSize: "9pt", lineHeight: 1.5, color: text, marginBottom: 6 }}>{item}</div>)}
            </div>
        );
        return <>{block("Contact", contact)}{block("To", [manager, company])}{block("Date", [date])}</>;
    };

    switch (template) {
        // Letterhead: name on the left, contact stacked on the right, double rule.
        case "executive":
            return page({ padding: "58px 68px" }, <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 30 }}>
                    <div>
                        <div style={{ ...head, fontSize: "31pt", lineHeight: 1.05 }}>{name}</div>
                        {role && <div style={{ fontSize: "11pt", color: SOFT, marginTop: 8 }}>{role}</div>}
                    </div>
                    <div style={{ textAlign: "right", fontSize: "9pt", lineHeight: 1.65, color: SOFT, maxWidth: 270 }}>{contact.map((item) => <div key={item}>{item}</div>)}</div>
                </div>
                <div style={{ height: 3, background: INK, marginTop: 20 }} />
                <div style={{ height: 1, background: INK, margin: "3px 0 32px" }} />
                {dateAndRecipient}{letter}
            </>);

        // Dark column on the left.
        case "modern":
            return page({ display: "flex" }, <>
                <div style={{ width: 236, flex: "none", boxSizing: "border-box", padding: "56px 28px", background: DEEP }}>
                    <div style={{ ...head, fontSize: "23pt", lineHeight: 1.12, color: "#fff" }}>{name}</div>
                    {role && <div style={{ fontSize: "10pt", color: "#b9c4d1", marginTop: 10 }}>{role}</div>}
                    {column(true)}
                </div>
                <div style={{ flex: 1, minWidth: 0, padding: "60px 52px 56px 46px" }}>{letter}</div>
            </>);

        // Open left-aligned page.
        case "minimal":
            return page({ padding: "72px 84px" }, <>
                <div style={{ ...head, fontSize: "25pt", lineHeight: 1.1 }}>{name}</div>
                <div style={{ fontSize: "9.5pt", lineHeight: 1.6, color: SOFT, marginTop: 10 }}>{joined(contact)}</div>
                <div style={{ height: 1, background: LINE, margin: "24px 0 30px" }} />
                {dateAndRecipient}{letter}
            </>);

        // Capitals, everything in the heading centred.
        case "centered":
            return page({ padding: "62px 76px" }, <>
                <div style={{ textAlign: "center" }}>
                    <div style={{ ...head, fontSize: "25pt", lineHeight: 1.15, letterSpacing: "1.5px", textTransform: "uppercase" }}>{name}</div>
                    {role && <div style={{ ...label, fontSize: "9pt", letterSpacing: "0.5px", color: SOFT, marginTop: 10 }}>{role}</div>}
                    <div style={{ borderTop: `1px solid ${INK}`, borderBottom: `1px solid ${INK}`, margin: "22px 0 32px", padding: "10px 0", fontSize: "9pt", lineHeight: 1.6, color: SOFT }}>{joined(contact)}</div>
                </div>
                {dateAndRecipient}{letter}
            </>);

        // Full-width heading across the top.
        case "banner":
            return page({}, <>
                <div style={{ background: DEEP, padding: "50px 68px 40px" }}>
                    <div style={{ ...head, fontSize: "33pt", lineHeight: 1.05, color: "#fff" }}>{name}</div>
                    {role && <div style={{ fontSize: "11.5pt", color: "#c3cdd9", marginTop: 10 }}>{role}</div>}
                </div>
                <div style={{ background: "#eef1f4", padding: "12px 68px", fontSize: "9pt", lineHeight: 1.6, color: "#3b4553" }}>{joined(contact)}</div>
                <div style={{ padding: "36px 68px 54px" }}>{dateAndRecipient}{letter}</div>
            </>);

        // Initials above a centred name.
        case "monogram":
            return page({ padding: "50px 76px" }, <>
                <div style={{ textAlign: "center" }}>
                    <div aria-hidden="true" style={{ ...head, width: 66, height: 66, margin: "0 auto 16px", boxSizing: "border-box", border: `1.5px solid ${INK}`, borderRadius: "50%", lineHeight: "62px", fontSize: "18pt", letterSpacing: "1px" }}>{initialsOf(name)}</div>
                    <div style={{ ...head, fontSize: "26pt", lineHeight: 1.1 }}>{name}</div>
                    <div style={{ fontSize: "9.5pt", lineHeight: 1.6, color: SOFT, marginTop: 10 }}>{joined(contact)}</div>
                    <div style={{ width: 54, height: 2, background: INK, margin: "20px auto 32px" }} />
                </div>
                {dateAndRecipient}{letter}
            </>);

        // Large name on top, light column on the right.
        default:
            return page({ display: "flex", flexDirection: "column" }, <>
                <div style={{ padding: "56px 60px 28px", borderBottom: `2px solid ${INK}` }}>
                    <div style={{ ...head, fontSize: "32pt", lineHeight: 1.05 }}>{name}</div>
                    {role && <div style={{ fontSize: "11.5pt", color: SOFT, marginTop: 10 }}>{role}</div>}
                </div>
                <div style={{ display: "flex", flex: 1 }}>
                    <div style={{ flex: 1, minWidth: 0, padding: "38px 42px 50px 60px" }}>{letter}</div>
                    <div style={{ width: 218, flex: "none", boxSizing: "border-box", padding: "10px 28px 40px", background: "#f2f4f6" }}>{column(false)}</div>
                </div>
            </>);
    }
}
