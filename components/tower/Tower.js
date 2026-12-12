"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import GameDialog from "./GameDialog";
import FilmDialog from "./FilmDialog";

const NOTELY_URL = "https://notely-edu.vercel.app/";

const SKILLS = [
  ["AI and automation", "AI agents, workflow design, webhooks and integrations, Cal.com and CRM automation"],
  ["AI models", "Google Gemini, Anthropic, OpenAI"],
  ["Games", "Godot, game mechanics, level design, interface design"],
  ["Animation", "Motion graphics, video editing, sound design, Three.js"],
  ["Web and mobile", "React, Next.js, Node.js, Express, React Native, Expo"],
];

const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";

function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;
  if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView();
}

export default function Tower() {
  const stage = useRef(null);
  const story = useRef(null);
  const tower = useRef(null);
  const [view, setView] = useState("loading"); // loading | ready | still
  const [dialog, setDialog] = useState(null); // null | game | film

  useEffect(() => {
    let gone = false;
    let made = null;
    const stops = [...story.current.querySelectorAll("[data-stop]")];

    // The camera rests while a section fills the screen and moves while the next one scrolls in.
    function getProgress() {
      const h = window.innerHeight;
      const rects = stops.map((s) => s.getBoundingClientRect());
      for (let i = 0; i < rects.length - 1; i++) {
        const left = rects[i + 1].top;
        if (left > 0) return i + Math.min(1, Math.max(0, 1 - left / h));
      }
      return rects.length - 1;
    }

    // Text fades out before it reaches the navigation.
    let queued = false;
    function fade() {
      queued = false;
      const h = window.innerHeight;
      stops.forEach((s) => {
        const body = s.firstElementChild;
        const r = body.getBoundingClientRect();
        const out = (r.bottom - h * 0.12) / (h * 0.22);
        const into = (h * 0.98 - r.top) / (h * 0.22);
        body.style.opacity = Math.min(1, Math.max(0, Math.min(out, into))).toFixed(3);
      });
    }
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(fade);
      }
    };
    const onTheme = () => made?.setNight(isDark());
    fade();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("themechange", onTheme);

    import("./scene")
      .then(({ createTower }) => {
        if (gone) return;
        made = createTower(stage.current, {
          getProgress,
          calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          night: isDark(),
          onPick: (name) => (name === "notely" ? window.open(NOTELY_URL, "_blank", "noopener") : setDialog(name)),
        });
        tower.current = made;
        setView("ready");
      })
      .catch(() => {
        if (!gone) setView("still");
      });

    return () => {
      gone = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("themechange", onTheme);
      made?.destroy();
      tower.current = null;
    };
  }, []);

  // Give the whole computer to the game or film while one is open.
  useEffect(() => {
    tower.current?.setPaused(dialog !== null);
    if (dialog) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [dialog]);

  return (
    <>
      <div className="sky" aria-hidden="true" />
      <div ref={stage} className={`tower-stage is-${view}`} aria-hidden="true" />

      <div ref={story} className="story">
        <section id="hero" data-stop>
          <div className="story-text">
            <h1>
              Edu Nitre
              <br />
              AI Specialist
            </h1>
            <p>I build AI automations, games and animation.</p>
            <div className="row">
              <button type="button" className="btn" onClick={() => scrollToId("projects")}>
                See my work
              </button>
              <Link href="/contact" className="btn btn-line">
                Send a message
              </Link>
            </div>
          </div>
        </section>

        <div id="projects">
          <section data-stop>
            <div className="story-text">
              <h2>AI that clears the inbox</h2>
              <p>
                It reads every email, answers the simple ones in seconds and passes the hard ones to a person. Good
                leads get a booked call, and the rest get a follow-up.
              </p>
              <p className="made-with">Made with AI agents, OpenAI, Gmail, Cal.com and Google Sheets.</p>
            </div>
          </section>

          <section data-stop>
            <div className="story-text">
              <h2>Notely</h2>
              <p>
                Upload a long video or PDF and get study notes back, sorted by topic, with key points and definitions. I
                built the whole app alone, and it is live.
              </p>
              <p className="made-with">Made with React, Node.js, Google Gemini and Docker.</p>
              <div className="row">
                <a href={NOTELY_URL} target="_blank" rel="noopener noreferrer" className="btn">
                  Open Notely
                </a>
              </div>
            </div>
          </section>

          <section data-stop>
            <div className="story-text">
              <h2>Tower of Knowledge</h2>
              <p>
                A 2D game that teaches programming through battles. I made the mechanics, levels and interface on my
                own. It was a Top 5 capstone project.
              </p>
              <p className="made-with">Made with Godot. The first tower plays right here.</p>
              <div className="row">
                <button type="button" className="btn" onClick={() => setDialog("game")}>
                  Play the game
                </button>
              </div>
            </div>
          </section>

          <section data-stop>
            <div className="story-text">
              <h2>Animation</h2>
              <p>Motion pieces I made about what I do, from the first drawn eye to the final logo.</p>
              <div className="row">
                <button type="button" className="btn" onClick={() => setDialog("film")}>
                  Watch with sound
                </button>
              </div>
            </div>
          </section>
        </div>

        <section id="skills" data-stop>
          <div className="story-text">
            <h2>What I work with</h2>
            <dl className="skills">
              {SKILLS.map(([name, list]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{list}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="message" data-stop>
          <div className="story-text">
            <h2>What do you still do by hand?</h2>
            <p>Tell me what it is. I will tell you honestly if AI can take it over.</p>
            <div className="row">
              <Link href="/contact" className="btn">
                Send a message
              </Link>
            </div>
          </div>
        </section>
      </div>

      {dialog === "game" && <GameDialog onClose={() => setDialog(null)} />}
      {dialog === "film" && <FilmDialog onClose={() => setDialog(null)} />}
    </>
  );
}
