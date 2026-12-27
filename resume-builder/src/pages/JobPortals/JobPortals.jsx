import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import SEOHead from "../../components/SEO/SEOHead.jsx";
import groups from "./portals.json";
import { portalPageMeta } from "./portalSeo.js";
import "./JobPortals.css";

const REGIONS = ["All", "Europe", "Asia", "Middle East", "North America", "Latin America", "Oceania", "Africa", "Global"];
const PAGE_SIZE = 48;

const ALL = groups.flatMap((group) => group.portals.map((portal) => ({ ...portal, country: group.name, slug: group.slug, cc: group.cc, flag: group.flag, region: group.region })));
const COUNTRY_COUNT = groups.filter((group) => group.region !== "Global" && group.cc !== "eu").length;

const plain = (value) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const ALIASES = { uk: "united kingdom", usa: "united states", us: "united states", uae: "united arab emirates" };
const wordsOf = (value) => plain(value).split(/[\s,]+/).filter(Boolean).map((word) => ALIASES[word] || word);
const byName = (a, b) => a.name.localeCompare(b.name);

const Flag = ({ cc, show }) => (show
  ? <img className="jp-flag" src={`/flags/${cc}.webp`} alt="" width="20" height="14" loading="lazy" />
  : (
    <svg className="jp-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </svg>
  ));

function PortalCard({ portal, showCountry }) {
  const [broken, setBroken] = useState(false);
  return (
    <a className="jp-card" href={portal.url} target="_blank" rel="noopener noreferrer">
      <span className="jp-card-top">
        <span className="jp-logo">
          {portal.logo && !broken
            ? <img src={`/portal-logos/${portal.logo}`} alt={`${portal.name} logo`} width="34" height="34" loading="lazy" onError={() => setBroken(true)} />
            : <span aria-hidden="true">{portal.name.charAt(0)}</span>}
        </span>
        <span className="jp-type">{portal.type}</span>
      </span>
      <span className="jp-name">{portal.name}</span>
      <span className="jp-domain">{portal.domain}</span>
      <span className="jp-card-foot">
        <span className="jp-country">{showCountry && <><Flag cc={portal.cc} show={portal.flag} />{portal.country}</>}</span>
        <span className="jp-visit">
          Visit
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
        </span>
      </span>
    </a>
  );
}

const CountryList = ({ items, slug }) => (
  <div className="jp-list">
    {items.map((group) => (
      <Link key={group.slug} to={`/job-portals/${group.slug}`} className={group.slug === slug ? "is-active" : ""} aria-current={group.slug === slug ? "page" : undefined}>
        <Flag cc={group.cc} show={group.flag} /><span>{group.name}</span><small>{group.portals.length}</small>
      </Link>
    ))}
  </div>
);

export default function JobPortals() {
  const { country: slug } = useParams();
  // The key resets search, filters and paging when the country changes.
  return <Portals key={slug || "all"} slug={slug} />;
}

function Portals({ slug }) {
  const current = slug ? groups.find((group) => group.slug === slug) : null;
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState(current?.region || "All");
  const [type, setType] = useState("All types");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const scoped = useMemo(() => {
    if (current) return ALL.filter((portal) => portal.slug === current.slug);
    return region === "All" ? ALL : ALL.filter((portal) => portal.region === region);
  }, [current, region]);

  const types = useMemo(() => {
    const counts = {};
    scoped.forEach((portal) => { counts[portal.type] = (counts[portal.type] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [scoped]);

  const words = useMemo(() => wordsOf(search), [search]);
  const searching = words.length > 0;

  // Searching always looks through every country, and every word has to match.
  const results = useMemo(() => (words.length ? ALL : scoped).filter((portal) => {
    const text = plain(`${portal.name} ${portal.domain} ${portal.country} ${portal.type}`);
    return (type === "All types" || portal.type === type) && words.every((word) => text.includes(word));
  }), [scoped, words, type]);

  if (slug && !current) return <Navigate to="/job-portals" replace />;

  const meta = portalPageMeta(current, groups);
  const found = searching ? groups.filter((group) => words.every((word) => plain(group.name).includes(word))).sort(byName) : [];
  const shownRegions = REGIONS.slice(1).filter((name) => region === "All" || name === region);

  const countryBrowser = (
    <>
      <div className="jp-tabs" role="group" aria-label="Region">
        {REGIONS.map((name) => (
          <button key={name} type="button" aria-pressed={region === name} className={region === name ? "is-active" : ""}
            onClick={() => { setRegion(name); setType("All types"); setLimit(PAGE_SIZE); }}>{name}</button>
        ))}
      </div>
      <nav className="jp-regions" aria-label="Countries">
        {shownRegions.map((name) => (
          <section key={name}>
            <h2>{name}</h2>
            <CountryList items={groups.filter((group) => group.region === name).sort(byName)} slug={slug} />
          </section>
        ))}
      </nav>
    </>
  );

  return (
    <main className="jp-page">
      <SEOHead {...meta} />

      <section className="jp-hero">
        {current && (
          <nav className="jp-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span>/</span><Link to="/job-portals">Job Portals</Link><span>/</span><span>{current.name}</span>
          </nav>
        )}
        <h1>{meta.heading}</h1>
        <label className="jp-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" value={search} placeholder="Search a portal, country or type" aria-label="Search job portals"
            onChange={(event) => { setSearch(event.target.value); setType("All types"); setLimit(PAGE_SIZE); }} />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>}
        </label>
        {!current && !searching && (
          <dl className="jp-stats">
            <div><dt>Portals</dt><dd>{ALL.length}</dd></div>
            <div><dt>Countries</dt><dd>{COUNTRY_COUNT}</dd></div>
            <div><dt>Government sites</dt><dd>{ALL.filter((portal) => portal.type === "Government").length}</dd></div>
          </dl>
        )}
      </section>

      <section className="jp-body">
        {!current && !searching && countryBrowser}
        {found.length > 0 && <div className="jp-found"><CountryList items={found} slug={slug} /></div>}

        <div className="jp-bar">
          <h2>{results.length} {results.length === 1 ? "portal" : "portals"}</h2>
          <select value={type} aria-label="Portal type" onChange={(event) => { setType(event.target.value); setLimit(PAGE_SIZE); }}>
            <option>All types</option>
            {types.map((name) => <option key={name}>{name}</option>)}
          </select>
        </div>

        {results.length === 0
          ? <p className="jp-empty">No portals match. Try a country, a job type or a shorter name.</p>
          : <div className="jp-grid">{results.slice(0, limit).map((portal) => <PortalCard key={portal.url} portal={portal} showCountry={!current || searching} />)}</div>}

        {results.length > limit && (
          <button type="button" className="jp-more" onClick={() => setLimit(limit + PAGE_SIZE)}>Show more</button>
        )}

        {current && !searching && <div className="jp-others">{countryBrowser}</div>}
      </section>
    </main>
  );
}
