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
  document.documentElement.classList.add("js-opening");
  const start = performance.now();
  function count(now) {
    const progress = Math.min(1, (now - start) / 1450);
    opening.querySelector("b").textContent = Math.round(progress * 100);
    if (progress < 1) requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
  opening.addEventListener("animationend", () => opening.remove(), { once: true });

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
