// Titles, descriptions and structured data for the job portal pages.
// Used by the page itself and by the build step that writes static HTML.
export function portalPageMeta(group, groups) {
  const total = groups.reduce((sum, item) => sum + item.portals.length, 0);
  const countries = groups.filter((item) => item.region !== "Global" && item.cc !== "eu").length;
  const portals = group ? group.portals : groups.find((item) => item.slug === "worldwide").portals;
  const names = portals.slice(0, 3).map((portal) => portal.name).join(", ");

  const labels = { remote: "Remote job boards", freelance: "Freelance job sites", "un-and-ngo": "UN and NGO job sites", worldwide: "Worldwide job portals", "pan-europe": "Europe-wide job portals" };
  const the = ["united-kingdom", "united-states", "united-arab-emirates", "netherlands", "philippines", "dominican-republic"].includes(group?.slug) ? "the " : "";
  const heading = group ? (labels[group.slug] || `Job portals in ${the}${group.name}`) : "Job portals in every country";
  const path = group ? `/job-portals/${group.slug}` : "/job-portals";
  const count = portals.length;

  return {
    heading,
    path,
    title: group ? `${heading}: ${count} ${count === 1 ? "site" : "sites"} to apply on` : `${total} Job Portals in ${countries} Countries`,
    description: group
      ? `${heading}: ${names}${count > 3 ? ` and ${count - 3} more` : ""}. Direct links to local, government and specialist job sites.`
      : `Browse ${total} job portals across ${countries} countries: local job boards, government job sites, remote, tech, student and NGO portals, with direct links.`,
    intro: group
      ? `${count} ${count === 1 ? "site" : "sites"} to search and apply on.`
      : `${total} job sites across ${countries} countries, each linked directly.`,
    keywords: group ? `job portals ${group.name}, job sites ${group.name}, jobs in ${group.name}` : "job portals, job sites by country, European job portals, remote job boards, government job sites",
    schema: getSchema(heading, path, portals, group),
  };
}

// Plain sentences built from the list itself, for the HTML that search engines and AI assistants read.
export function portalAnswers(group, groups) {
  const names = (items) => items.map((portal) => portal.name).join(", ");
  if (!group) return [`The largest lists are ${[...groups].filter((item) => item.region !== "Global").sort((a, b) => b.portals.length - a.portals.length).slice(0, 5).map((item) => `${item.name} (${item.portals.length})`).join(", ")}.`];
  const pick = (type) => group.portals.filter((portal) => portal.type === type);
  const lines = [["General", "General job sites"], ["Government", "Government and public-sector job sites"], ["Tech", "Technology jobs"], ["English-speaking", "Jobs for English speakers"], ["Relocation", "Moving from abroad"], ["Students", "Students and graduates"], ["Remote", "Remote work"]];
  return lines.map(([type, label]) => [label, pick(type)]).filter(([, items]) => items.length).map(([label, items]) => `${label}: ${names(items)}.`);
}

const cache = {};
function getSchema(name, path, portals, group) {
  // Keep one object per page so SEOHead's effect does not rerun on every render.
  cache[path] ||= {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name,
        numberOfItems: portals.length,
        itemListElement: portals.map((portal, index) => ({ "@type": "ListItem", position: index + 1, name: portal.name, url: portal.url })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://atsforge.co.in/" },
          { "@type": "ListItem", position: 2, name: "Job Portals", item: "https://atsforge.co.in/job-portals" },
          ...(group ? [{ "@type": "ListItem", position: 3, name: group.name, item: `https://atsforge.co.in${path}` }] : []),
        ],
      },
    ],
  };
  return cache[path];
}
