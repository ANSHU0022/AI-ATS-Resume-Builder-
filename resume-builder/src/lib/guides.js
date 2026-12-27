// The guide pages (/guides/...): plain text pages for search engines and AI assistants.
// Written to HTML by seoPages.js during the build. Only write things here that are true of the app.
// Weights below come from src/pages/ResumeBuilder/scoring/index.js; change both together.

// Listed as government jobs in the directory, but run by private companies.
const PRIVATE = ["Sarkari Result", "FreeJobAlert", "ClearanceJobs", "GovernmentJobs", "EU Training", "Concorsi Pubblici", "Convocatorias de Trabajo"];

const byType = (groups, types, skip = []) => groups.flatMap((group) => group.portals
  .filter((portal) => types.includes(portal.type) && !skip.includes(portal.name))
  .map((portal) => [
    { text: group.name, href: `/job-portals/${group.slug}` },
    { text: portal.name, href: portal.url },
    ...(types.length > 1 ? [portal.type] : []),
  ]));

export function getGuides(groups) {
  const government = byType(groups, ["Government"], PRIVATE);
  const abroad = byType(groups, ["English-speaking", "Relocation"]);
  const countries = (rows) => new Set(rows.map((row) => row[0].text).filter((name) => !["Worldwide", "Pan-Europe"].includes(name))).size;

  return [
    {
      slug: "ats-resume-score",
      title: "What Is a Good ATS Score? How It Is Calculated",
      heading: "What is a good ATS score?",
      description: "There is no official ATS score. See what resume scores measure, the exact weights ATSForge uses, and which changes raise a score the most.",
      answer: "There is no official ATS score. Every checker uses its own formula, and employers do not see it. In ATSForge, 85 or more is Excellent, 70 to 84 is Strong, 50 to 69 is Fair, and below 50 needs work. Treat the score as a checklist for a clear, complete resume, not as a promise of an interview.",
      sections: [
        { title: "What the ATSForge score measures", table: { head: ["Part", "Weight", "What it checks"], rows: [
          ["Proof of results", "26%", "Bullets with numbers, action verbs and outcomes"],
          ["Complete sections", "22%", "Contact details, summary, skills, experience, education, projects, certifications"],
          ["Keywords in use", "18%", "Skills that also appear in your experience or projects"],
          ["Safe to read", "18%", "Consistent dates, clear headings, working links, sensible length"],
          ["Clear language", "16%", "Specific wording without repeated phrases"],
        ] } },
        { title: "How to raise the score", list: [
          "Fill in name, email, phone, LinkedIn and location.",
          "Keep the summary between 40 and 90 words.",
          "Put a real number in at least four bullets: a percentage, a count or time saved.",
          "Start bullets with a verb such as Built, Led or Automated.",
          "Use each key skill in the skills list and again in a job or project.",
          "Keep the whole resume between 350 and 900 words.",
        ] },
      ],
      faqs: [
        ["Do employers see my ATS score?", "No. The score comes from the tool you use. An employer's own system stores and searches your application in its own way."],
        ["Is a score of 100 needed?", "No. Once the resume is complete and clear, matching the job description matters more than the last few points."],
        ["Can I check my score without an account?", "Yes. ATSForge scores a resume in the browser as a guest. An account is only needed to save it."],
      ],
      tool: ["Check your resume", "/ats-resume-builder"],
    },
    {
      slug: "match-resume-to-job-description",
      title: "How to Match Your Resume to a Job Description",
      heading: "How to match your resume to a job description",
      description: "A five-step way to tailor a resume to a job post: find the must-have skills, compare, add only what is true, and check the match again.",
      answer: "Read the job post and list its must-have skills, compare them with your resume, then add the ones you truly have, using the same words as the post. Put them in your skills and prove them in a job or project. Never add a skill you cannot talk about in an interview.",
      sections: [
        { title: "Five steps", ordered: [
          "Copy the full job description, not only the title.",
          "Separate must-have skills from nice-to-have ones.",
          "Mark each skill as present, related or missing in your resume.",
          "Add missing skills that you really have, in the same words as the post.",
          "Check the match again and read the resume once as a person would.",
        ] },
        { title: "How ATSForge calculates the match", table: { head: ["Part", "Weight"], rows: [
          ["Keywords from the job post found in the resume", "50%"],
          ["Related skills", "20%"],
          ["Job title match", "15%"],
          ["Critical requirements covered", "15%"],
        ] }, text: "AI reads the job post and lists the requirements. Fixed rules then give the score: a must-have skill counts three times as much as a nice-to-have, and a preferred skill counts twice as much." },
      ],
      faqs: [
        ["Should I change my resume for every job?", "Change the summary, the order of skills and a few bullets. The jobs, dates and facts stay the same."],
        ["What is a good match score?", "In ATSForge, 85 or more is an Excellent Match, 70 or more is Strong and 50 or more is Decent."],
        ["Is keyword stuffing a good idea?", "No. A person reads the resume in the end, and a list of unproven skills is easy to spot."],
      ],
      tool: ["Match your resume", "/jd-match"],
    },
    {
      slug: "ats-friendly-resume-format",
      title: "ATS-Friendly Resume Format: A Simple Checklist",
      heading: "ATS-friendly resume format",
      description: "A simple checklist for a resume that software and people can both read: headings, order, dates, fonts, file type and what to avoid.",
      answer: "An ATS-friendly resume uses real, selectable text, common headings such as Experience and Education, one date style, and a simple layout. Save it as a PDF with real text unless the employer asks for Word. Avoid text inside pictures, because software may not read it.",
      sections: [
        { title: "Checklist", list: [
          "Name, phone, email and location as text at the top of the page.",
          "Common headings: Summary, Skills, Experience, Education, Projects.",
          "Newest job first, with title, company, place and dates.",
          "One date style everywhere, for example Jul 2024 - Present.",
          "Short bullets that start with a verb and end with a result.",
          "No text inside images, and no skill bars or star ratings.",
        ] },
        { title: "A quick test", text: "Open the PDF, select all the text, copy it and paste it into a plain text editor. If the order is right and nothing is missing, software can read it too." },
      ],
      faqs: [
        ["Is PDF or Word better for an ATS?", "Follow the job post first. If it does not say, a PDF with real text keeps the layout the same everywhere."],
        ["Can I use two columns?", "Many systems read two columns well, but some mix up the order. One column is the safer choice."],
        ["How long should a resume be?", "One page suits most people early in their career. Two pages are fine with more experience."],
      ],
      tool: ["Build a resume", "/ats-resume-builder"],
    },
    {
      slug: "latex-resume-online",
      title: "LaTeX Resume Online: Jake's Resume and 4 More Templates",
      heading: "Make a LaTeX resume online",
      description: "Edit and compile a LaTeX resume in the browser with Jake's Resume, FAANG, AltaCV, Awesome CV or ModernCV. Nothing to install.",
      answer: "You can write a LaTeX resume without installing anything: open an online editor, choose a template, replace the sample text and compile it to PDF. ATSForge has five templates ready: Jake's Resume, FAANG, AltaCV, Awesome CV and ModernCV.",
      sections: [
        { title: "Which template to choose", table: { head: ["Template", "Good for"], rows: [
          ["Jake's Resume", "Software and data roles, one simple column"],
          ["FAANG", "Technical roles with short, dense bullets"],
          ["AltaCV", "A two-column look for a varied background"],
          ["Awesome CV", "A designed look with colour accents"],
          ["ModernCV", "Academic and European-style CVs"],
        ] } },
        { title: "Steps", ordered: [
          "Open the editor and choose a template.",
          "Replace the sample name, jobs and education with yours.",
          "Compile. If there is an error, the list shows what went wrong.",
          "Download the PDF.",
        ] },
      ],
      faqs: [
        ["Is a LaTeX resume ATS-friendly?", "It can be. A simple one-column template such as Jake's Resume produces real text. Test it by copying the text out of the PDF."],
        ["Do I need to know LaTeX?", "Not much. Most changes only replace the text between the braces. A form-based builder is easier if you have never seen LaTeX."],
        ["Why does my LaTeX resume not compile?", "The usual reasons are an unescaped %, & or # and a missing closing brace. Write \\%, \\& and \\# instead."],
      ],
      tool: ["Open the LaTeX editor", "/latex-editor"],
    },
    {
      slug: "government-job-portals-by-country",
      title: `Government Job Portals by Country: ${government.length} Links`,
      heading: "Government job portals by country",
      description: `${government.length} government and public employment websites in ${countries(government)} countries, with direct links: USAJOBS, Job Bank, Find a Job, Arbeitsagentur, NCS and more.`,
      answer: `Most countries run a public website for job seekers. This list links to ${government.length} government and public employment sites in ${countries(government)} countries, such as USAJOBS in the United States, Job Bank in Canada, Find a Job in the United Kingdom, Bundesagentur für Arbeit in Germany and National Career Service in India.`,
      sections: [{ title: "The full list", table: { head: ["Country", "Website"], rows: government } }],
      faqs: [
        ["Do government job portals list private jobs too?", "Many do. National employment services usually list private vacancies, while civil service sites list only public jobs."],
        ["Can foreigners use these websites?", "Anyone can usually search. Applying may need an account, a local ID or the right to work in that country, and many civil service jobs need citizenship."],
        ["How do I avoid fake government job sites?", "Check the web address, and be careful with any site that asks for money to apply."],
      ],
      tool: ["See all job portals", "/job-portals"],
    },
    {
      slug: "job-sites-for-foreigners",
      title: `Job Sites for Foreigners: ${abroad.length} English and Relocation Portals`,
      heading: "Job sites for foreigners",
      description: `${abroad.length} job sites for people moving abroad: English-speaking jobs and relocation portals in Germany, the Netherlands, the Nordics, Japan and more.`,
      answer: `If you want to work abroad, start with sites made for international applicants. This list has ${abroad.length} of them: job boards for English speakers, such as EnglishJobs.de and Undutchables, and relocation portals, such as Make it in Germany and Work in Denmark.`,
      sections: [
        { title: "The list", table: { head: ["Country", "Website", "Type"], rows: abroad } },
        { title: "Before you apply", list: [
          "Check the visa rules on the country's official immigration website.",
          "Search for the words relocation or visa sponsorship in the job post.",
          "Follow the local CV style: length and photo customs differ by country.",
          "Never pay anyone for a job offer.",
        ] },
      ],
      faqs: [
        ["Can I find a job in Germany without German?", "Yes, mostly in technology, research and international companies. EnglishJobs.de and Arbeitnow are good places to start. Many other jobs do need German."],
        ["Does an English job post mean visa sponsorship?", "No. The language of the post and visa support are separate. Ask the employer before the interview."],
      ],
      tool: ["Find portals by country", "/job-portals"],
    },
  ];
}
