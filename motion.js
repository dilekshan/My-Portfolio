const visual = document.querySelector(".visual");
const motionPreference = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
);

function resetTilt() {
  for (const property of ["--rx", "--ry", "--scene-x", "--scene-y", "--portrait-x", "--portrait-y"]) {
    visual.style.removeProperty(property);
  }
}

visual.addEventListener("pointermove", (event) => {
  if (!motionPreference.matches || event.pointerType !== "mouse") return;

  const bounds = visual.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  visual.style.setProperty("--scene-x", `${-x * 38}px`);
  visual.style.setProperty("--scene-y", `${-y * 30}px`);
  visual.style.setProperty("--portrait-x", `${x * 18}px`);
  visual.style.setProperty("--portrait-y", `${y * 14}px`);
  visual.style.setProperty("--rx", `${-y * 10}deg`);
  visual.style.setProperty("--ry", `${x * 10}deg`);
});

visual.addEventListener("pointerleave", resetTilt);
motionPreference.addEventListener("change", resetTilt);

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (!reduced.matches) {
  const opening = document.querySelector(".opening");
  const counter = opening.querySelector(".opening b");
  const shards = Array.from(opening.querySelectorAll(".opening-shard"));
  const crackPaths = [
    "M50 50 L45 46 L42 40 L37 36 L34 29 L29 24 L26 17 L20 12 L17 5 L13 0",
    "M50 50 L48 43 L52 37 L48 31 L51 25 L47 18 L50 11 L48 5 L50 0",
    "M50 50 L56 46 L59 40 L66 36 L70 30 L76 25 L81 18 L89 13 L94 5 L100 2",
    "M50 50 L57 49 L63 53 L70 50 L78 52 L84 48 L91 50 L100 47",
    "M50 50 L55 57 L62 61 L65 68 L72 73 L78 80 L84 84 L91 92 L96 100",
    "M50 50 L48 58 L52 64 L47 70 L51 78 L48 85 L53 92 L50 100",
    "M50 50 L44 56 L39 62 L33 65 L28 72 L22 76 L17 84 L10 88 L6 95 L0 100",
    "M50 50 L43 48 L36 52 L29 48 L22 51 L15 47 L8 50 L0 48",
    "M42 40 L35 40 L31 36 L26 37 L20 34",
    "M34 29 L36 23 L33 18 L35 12",
    "M52 37 L57 32 L56 26 L61 22 L60 16",
    "M48 31 L43 27 L44 21 L40 16",
    "M66 36 L71 39 L76 37 L82 40 L87 37",
    "M76 25 L74 18 L78 13 L77 8",
    "M63 53 L60 60 L63 66 L59 72",
    "M78 52 L80 58 L85 62 L84 67 L90 72",
    "M72 73 L67 78 L69 85 L65 90",
    "M84 84 L82 91 L86 96",
    "M52 64 L58 68 L56 75 L60 79",
    "M47 70 L42 76 L44 82 L39 87",
    "M33 65 L28 61 L23 63 L18 59 L13 60",
    "M22 76 L24 83 L19 88 L20 94",
    "M36 52 L33 58 L27 58 L23 54",
    "M29 48 L27 42 L23 39"
  ];
  const cracks = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  cracks.classList.add("opening-cracks");
  cracks.setAttribute("viewBox", "0 0 100 100");
  cracks.setAttribute("preserveAspectRatio", "none");
  crackPaths.forEach((data, index) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.classList.add("opening-crack");
    path.setAttribute("d", data);
    path.setAttribute("pathLength", "1");
    path.style.setProperty("--crack-delay", `${index * 4}ms`);
    cracks.append(path);
  });
  opening.querySelector(".opening-shards").append(cracks);
  const finishedShards = new Set();
  let finishedCracks = 0;
  document.documentElement.classList.add("js-opening");
  const start = performance.now();
  function count(now) {
    const progress = Math.min(1, (now - start) / 1450);
    counter.textContent = Math.round(progress * 100);
    if (progress < 1) {
      requestAnimationFrame(count);
    } else {
      opening.classList.add("is-cracking");
    }
  }
  requestAnimationFrame(count);
  cracks.addEventListener("animationend", event => {
    if (!event.target.classList.contains("opening-crack")) return;
    finishedCracks += 1;
    if (finishedCracks === crackPaths.length) {
      window.setTimeout(() => opening.classList.add("is-fading"), 150);
    }
  });
  counter.addEventListener("transitionend", event => {
    if (event.target === counter && event.propertyName === "opacity") {
      opening.classList.add("is-shattering");
    }
  });
  opening.addEventListener("transitionend", event => {
    if (!shards.includes(event.target) || event.propertyName !== "transform") return;
    finishedShards.add(event.target);
    if (finishedShards.size === shards.length) opening.remove();
  });

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle("reveal", entry.isIntersecting);
    }
  });
  document.querySelectorAll(".section > h2, .about > div, .project, .info-grid > article, .contact-links").forEach(el => observer.observe(el));

  const canvas = document.querySelector("#embers");
  const ctx = canvas.getContext("2d");
  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  const sparks = Array.from({length: 65}, () => ({
    x: Math.random(), y: Math.random(), size: .6 + Math.random() * 1.7
  }));
  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (reduced.matches) return;
    ctx.fillStyle = "rgba(255,60,78,.55)";
    for (const spark of sparks) {
      const x = spark.x * canvas.width + Math.sin(time / 2300 + spark.y * 30) * 16;
      const y = canvas.height - (spark.y * canvas.height + time * .014 * spark.size) % canvas.height;
      ctx.fillRect(x, y, spark.size, spark.size);
    }
    requestAnimationFrame(draw);
  }
  if (ctx) requestAnimationFrame(draw);
}

const menu = document.querySelector(".menu");
const navigation = document.querySelector("#navigation");
const mobile = matchMedia("(max-width: 700px)");
function syncMenu() {
  menu.hidden = !mobile.matches;
  menu.setAttribute("aria-expanded", "false");
}
syncMenu();
mobile.addEventListener("change", syncMenu);
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false"));
});
navigation.addEventListener("click", event => {
  const link = event.target.closest("a[href^='#']");
  if (!link) return;

  menu.setAttribute("aria-expanded", "false");
  pendingSection = document.getElementById(link.hash.slice(1));
  setActiveLink(link);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    menu.setAttribute("aria-expanded", "false");
    menu.focus();
  }
});

const navigationLinks = Array.from(navigation.querySelectorAll("a[href^='#']"));
const trackedSections = navigationLinks
  .map(link => document.getElementById(link.hash.slice(1)))
  .filter(Boolean);
const stickyHeader = document.querySelector(".top");
let pendingSection = null;
let scrollEndTimer = 0;

function setActiveLink(activeLink) {
  for (const link of navigationLinks) {
    if (link === activeLink) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function updateActiveLink() {
  if (!trackedSections.length) return;

  const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const threshold = Math.max(stickyHeader.getBoundingClientRect().height, scrollPadding);
  if (pendingSection && pendingSection.getBoundingClientRect().top > threshold) return;
  pendingSection = null;

  let activeSection = trackedSections[0];

  for (const section of trackedSections) {
    if (section.getBoundingClientRect().top > threshold) break;
    activeSection = section;
  }

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSection = trackedSections[trackedSections.length - 1];
  }

  const activeLink = navigationLinks.find(link => link.hash === `#${activeSection.id}`);
  if (activeLink) setActiveLink(activeLink);
}

let scrollSpyFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollSpyFrame) return;
  scrollSpyFrame = requestAnimationFrame(() => {
    updateActiveLink();
    scrollSpyFrame = 0;
  });
  if (pendingSection) {
    clearTimeout(scrollEndTimer);
    scrollEndTimer = window.setTimeout(() => {
      pendingSection = null;
      updateActiveLink();
    }, 350);
  }
}, { passive: true });
window.addEventListener("resize", updateActiveLink);
window.addEventListener("scrollend", () => {
  if (!pendingSection) return;
  pendingSection = null;
  updateActiveLink();
});
window.addEventListener("hashchange", () => {
  const targetLink = navigationLinks.find(link => link.hash === window.location.hash);
  if (targetLink) {
    pendingSection = document.getElementById(targetLink.hash.slice(1));
    setActiveLink(targetLink);
  }
});
updateActiveLink();
