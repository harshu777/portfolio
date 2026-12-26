import "./style.css";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS, DSO_METRICS, PROFILE } from "./data/careerLedger.js";
import { ScrollConductor } from "./world/scrollConductor.js";
import { JourneyWorld } from "./world/JourneyWorld.js";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
const characterTest = new URLSearchParams(window.location.search).get("character") === "1";
const useCustom = new URLSearchParams(window.location.search).get("model") !== "rpm";

if (characterTest) {
  document.documentElement.classList.add("is-character-test");
}

const storyMount = document.getElementById("storyMount");
const chapterDock = document.getElementById("chapterDock");
const webglStage = document.getElementById("webglStage");
const hudActiveRole = document.getElementById("hudActiveRole");
const hudEraTag = document.getElementById("hudEraTag");
const hudZReadout = document.getElementById("hudZReadout");

// 1. Render semantic DOM story chapters & timeline dock
if (storyMount) {
  storyMount.innerHTML = CHAPTERS.map((ch, idx) => {
    const HeadingTag = idx === 0 ? "h1" : "h2";
    const dsoBlock =
      ch.id === "devops"
        ? `
      <div class="dso-panel">
        <div class="dso-metrics">
          ${DSO_METRICS.map(
            (m) => `
            <div class="dso-metric">
              <strong>${m.value}</strong>
              <span>${m.label}</span>
            </div>
          `
          ).join("")}
        </div>
        <a class="dso-cta" href="${PROFILE.dsoUrl}" target="_blank" rel="noopener noreferrer">
          Launch dso.harshal.cloud &rarr;
        </a>
      </div>`
        : "";

    const companyLine = ch.company
      ? `<p class="chapter-company">@ ${ch.company}</p>`
      : "";

    const highlightsBlock = ch.highlights?.length
      ? `<div class="chapter-highlights">${ch.highlights
          .map((h) => `<span class="highlight-pill">${h}</span>`)
          .join("")}</div>`
      : "";

    const bootHint =
      idx === 0
        ? `<p class="boot-hint">[SCROLL DOWN TO WALK FORWARD · CLICK TIMELINE OR <a class="boot-resume-link" href="${PROFILE.resumeUrl}" target="_blank" rel="noopener noreferrer">RESUME PDF ↓</a>]</p>`
        : "";

    return `
      <section
        class="chapter-step chapter-step--${ch.align} ${idx === 0 ? "is-active" : ""}"
        id="chapter-${ch.id}"
        data-chapter-section="${idx}"
        style="--chapter-accent: ${ch.world.accent}; --chapter-secondary: ${ch.world.secondary};"
        aria-labelledby="heading-${ch.id}"
      >
        <article class="chapter-card">
          <div class="chapter-meta">
            <span class="chapter-badge">${ch.badge}</span>
            <span class="chapter-era">${ch.era}</span>
          </div>
          <${HeadingTag} id="heading-${ch.id}">${ch.role}</${HeadingTag}>
          <p class="chapter-sub">${ch.subtitle}</p>
          ${companyLine}
          ${highlightsBlock}
          <p class="chapter-summary">${ch.summary}</p>
          <div class="chapter-stack">
            ${ch.stack.map((item) => `<span class="stack-chip">${item}</span>`).join("")}
          </div>
          ${dsoBlock}
          ${bootHint}
        </article>
      </section>
    `;
  }).join("");
}

if (chapterDock) {
  chapterDock.innerHTML = CHAPTERS.map(
    (ch, idx) => `
    <button
      class="dock-btn ${idx === 0 ? "is-active" : ""}"
      type="button"
      data-jump-chapter="${idx}"
      aria-current="${idx === 0 ? "step" : "false"}"
    >
      <span>[${ch.code}]</span>
      <span>${ch.navLabel}</span>
    </button>
  `
  ).join("");
}

// 2. Smooth inertial scrolling (Lenis + GSAP ScrollTrigger)
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({
    lerp: 0.055,
    smoothWheel: true,
    wheelMultiplier: 0.44,
    touchMultiplier: 0.80,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// 3. Deterministic Scroll Conductor + 3D Persistent World
const sections = [...document.querySelectorAll("[data-chapter-section]")];
const dockButtons = [...document.querySelectorAll("[data-jump-chapter]")];

const conductor = new ScrollConductor(CHAPTERS, { reducedMotion });
conductor.measureAnchors(sections);

const syncActiveChapterUI = (activeIdx) => {
  const ch = CHAPTERS[activeIdx] || CHAPTERS[0];
  document.documentElement.style.setProperty("--accent", ch.world.accent);
  document.documentElement.style.setProperty("--secondary", ch.world.secondary);

  if (hudActiveRole) hudActiveRole.textContent = `> ${ch.role.toUpperCase()}`;
  if (hudEraTag) hudEraTag.textContent = `ERA: ${ch.era}`;

  sections.forEach((sec, idx) => {
    sec.classList.toggle("is-active", idx === activeIdx);
  });

  dockButtons.forEach((btn, idx) => {
    const active = idx === activeIdx;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-current", active ? "step" : "false");
  });
};

const scrollToChapter = (index) => {
  const targetY = conductor.scrollTargetForChapter(index);
  if (lenis) {
    lenis.scrollTo(targetY, { duration: 1.15 });
  } else {
    window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
  }
};

const world = new JourneyWorld(webglStage, conductor, {
  reducedMotion,
  isTouch,
  characterTest,
  useCustom,
  onChapterSelect: scrollToChapter,
  onActiveChapterChange: syncActiveChapterUI,
});

// Wire timeline scrubber buttons
dockButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = parseInt(btn.dataset.jumpChapter || "0", 10);
    scrollToChapter(idx);
  });
});

// Live Z telemetry updates during native scroll
const updateTelemetry = () => {
  conductor.update(1 / 60);
  const { a, b, t, nearestIndex } = conductor.segmentState(conductor.targetProgress);
  const z = a.characterZ + (b.characterZ - a.characterZ) * t;
  if (hudZReadout) {
    hudZReadout.textContent = `Z: ${z.toFixed(1).padStart(6, " ")}`;
  }
  if (!world.available || reducedMotion) {
    syncActiveChapterUI(nearestIndex);
    world.snapToScroll();
  }
};

window.addEventListener("scroll", updateTelemetry, { passive: true });
window.addEventListener("resize", () => {
  conductor.measureAnchors(sections);
  updateTelemetry();
});
window.addEventListener("load", () => {
  conductor.measureAnchors(sections);
  ScrollTrigger.refresh();
  updateTelemetry();
});

// Subtle card entrance motion when scrolling cleanly into chapter
if (!reducedMotion) {
  sections.forEach((sec) => {
    const card = sec.querySelector(".chapter-card");
    if (!card) return;
    gsap.fromTo(
      card,
      { y: 24, opacity: 0.72 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sec,
          start: "top 80%",
          once: true,
        },
      }
    );
  });
}

// Pause WebGL render loop cleanly when tab is hidden
document.addEventListener("visibilitychange", () => {
  if (!world.available || reducedMotion) return;
  if (document.hidden) {
    world.renderer?.setAnimationLoop(null);
  } else {
    world.renderer?.setAnimationLoop(() => world.tick());
  }
});

// Initial sync
syncActiveChapterUI(0);
