// Title, description and keywords for each page. Also used by the build step in
// vite.config.js that writes static HTML for search engines.
export const SEO_ROUTES = {
  "/": {
    "title": "Free ATS Resume Builder, JD Match and Job Portals",
    "description": "Free ATS resume builder with a live score, job description match, cover letters, a LaTeX editor and job portals in 120+ countries. No sign-up needed.",
    "keywords": "ATS resume builder, ATS friendly resume builder, professional cover letter generator, cold email generator, cold DM generator, personalized outreach, job portals by country",
    "heading": "Build an ATS-friendly resume that scores high",
    "points": [
      "Upload a PDF resume and AI fills in all eight sections",
      "A live ATS score with the reason for every part",
      "Five resume templates and seven cover letter designs",
      "Job portals sorted by country and type"
    ]
  },
  "/ats-resume-builder": {
    "title": "Free ATS Resume Builder with Live Score",
    "description": "Build an ATS-friendly resume and see its score as you type. Upload a PDF to fill it in, choose from five templates and download a PDF. No sign-up needed.",
    "keywords": "ATS friendly resume builder, ATS resume builder, resume templates, resume upload autofill, professional resume builder",
    "heading": "ATS resume builder with a live score",
    "points": [
      "Upload an existing PDF resume and check the filled sections",
      "See the score and what to improve while you write",
      "Switch between five templates: Classic, Modern, Minimal, Formal and Tech",
      "Download a PDF with real, selectable text"
    ]
  },
  "/jd-match": {
    "title": "Match Your Resume to a Job Description, Free",
    "description": "Paste a job description to see your match score, the keywords found and the ones missing, then improve your resume next to a live preview.",
    "keywords": "JD match analyzer, resume keyword match, job description analyzer, ATS keyword matching",
    "heading": "Match your resume to a job description",
    "points": [
      "Paste the job post and get a match score",
      "See exact, related and missing keywords",
      "Review suggested changes in a live preview"
    ]
  },
  "/cover-letter": {
    "title": "Free AI Cover Letter Generator from Your CV",
    "description": "Write a cover letter from your CV and the job post. Choose the tone, length and one of seven designs, edit the text and download a PDF.",
    "keywords": "professional cover letter generator, AI cover letter, cover letter builder, job application cover letter",
    "heading": "Cover letter generator",
    "points": [
      "Uses your uploaded CV and the job post",
      "Choose the tone, length and one of seven designs",
      "Edit the letter on the page and download a PDF"
    ]
  },
  "/latex-editor": {
    "title": "Online LaTeX Resume Editor with Jake's Resume",
    "description": "Edit and compile a LaTeX resume in the browser. Five templates including Jake's Resume, AltaCV and Awesome CV, with PDF preview. Nothing to install.",
    "keywords": "LaTeX resume editor, LaTeX CV builder, LaTeX resume templates, technical resume editor",
    "heading": "Online LaTeX resume editor",
    "points": [
      "Five templates: Jake's Resume, FAANG, AltaCV, Awesome CV and ModernCV",
      "Compile online and download the PDF",
      "Errors shown as a clear list"
    ]
  },
  "/steps": {
    "title": "How ATSForge Works",
    "description": "See the simple step-by-step workflow for building ATS-optimized resumes, cover letters, and job-search assets with ATSForge.",
    "keywords": "how ATS resume builder works, resume builder steps, ATSForge workflow",
    "heading": "How ATSForge works"
  },
  "/network-outreach": {
    "title": "Referral Email and LinkedIn Message Generator",
    "description": "Write a referral request email or LinkedIn message for a company and role, based on your resume. Short, medium or long, ready to edit and copy.",
    "keywords": "cold DM generator, cold email generator, personalized outreach, referral email generator, networking message generator",
    "heading": "Referral email and LinkedIn message generator",
    "points": [
      "A referral or cold email for one company and role",
      "A LinkedIn message in three lengths",
      "Edit the text and copy it"
    ]
  },
  "/privacy-policy": {
    "title": "Privacy Policy",
    "description": "Read the ATSForge Privacy Policy to understand how information is handled when using the resume builder, cover letter generator, LaTeX editor, and networking tools.",
    "keywords": "ATSForge privacy policy, privacy policy",
    "heading": "Privacy policy"
  },
  "/terms-and-conditions": {
    "title": "Terms and Conditions",
    "description": "Read the ATSForge Terms and Conditions for the resume builder, cover letter generator, LaTeX editor, networking features, and job portal resources.",
    "keywords": "ATSForge terms and conditions, terms and conditions",
    "heading": "Terms and conditions"
  }
};

const HOME = "https://atsforge.co.in/";
// Structured data for the homepage, used by the page itself and by the build.
export const HOME_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${HOME}#org`, name: "ATSForge", url: HOME, logo: `${HOME}icon-512.png`, founder: { "@type": "Person", name: "Anshu Prasad", url: "https://anshuprasad.atsforge.co.in/" } },
    { "@type": "WebSite", "@id": `${HOME}#website`, name: "ATSForge", url: HOME, inLanguage: "en", publisher: { "@id": `${HOME}#org` } },
    {
      "@type": "WebApplication", "@id": `${HOME}#app`, name: "ATSForge", url: HOME, applicationCategory: "BusinessApplication", operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: SEO_ROUTES["/"].description,
      featureList: ["ATS resume builder with a live score", "Resume and job description match", "Cover letter generator", "LaTeX resume editor", "Referral email and message writer", "Job portals by country"],
      publisher: { "@id": `${HOME}#org` },
    },
  ],
};
