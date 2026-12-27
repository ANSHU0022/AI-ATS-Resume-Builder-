import { useEffect, useRef, useState } from "react";
import "./LaunchVideo.css";

const PHONE = "(max-width: 700px)";
const WIDE = { video: "/videos/atsforge-launch.mp4", cover: "/videos/atsforge-launch.webp" };
const TALL = { video: "/videos/atsforge-launch-mobile.mp4", cover: "/videos/atsforge-launch-mobile.webp" };

export default function LaunchVideo() {
  // The film is fetched only after the click, so the page itself stays light.
  const [film, setFilm] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!film) return;
    videoRef.current?.focus({ preventScroll: true });
    videoRef.current?.play().catch(() => undefined);
  }, [film]);

  const start = () => setFilm(window.matchMedia(PHONE).matches ? TALL : WIDE);

  return (
    <section className="lv-section" id="launch-video">
      <h2>See ATSForge in action</h2>
      <div className={`lv-frame${film ? (film === TALL ? " is-tall" : " is-wide") : ""}`}>
        {film ? (
          <video ref={videoRef} src={film.video} poster={film.cover} controls playsInline preload="auto" aria-label="ATSForge launch video" />
        ) : (
          <button type="button" onClick={start} aria-label="Play the ATSForge launch video">
            <picture>
              <source media={PHONE} srcSet={TALL.cover} />
              <img src={WIDE.cover} alt="" loading="lazy" />
            </picture>
            <span className="lv-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.6c0-1 1.1-1.6 1.9-1.1l9.6 6.3c.8.5.8 1.7 0 2.2l-9.6 6.4c-.8.5-1.9-.1-1.9-1.1z" /></svg>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
