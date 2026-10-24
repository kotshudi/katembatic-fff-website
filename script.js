const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".main-nav");
function setMenu(open, restoreFocus = false) {
  if (!toggle || !nav) return;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
  if (restoreFocus) toggle.focus();
}
toggle?.addEventListener("click", () =>
  setMenu(toggle.getAttribute("aria-expanded") !== "true"),
);
nav
  ?.querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    toggle?.getAttribute("aria-expanded") === "true"
  )
    setMenu(false, true);
});
document.addEventListener("click", (event) => {
  if (
    event.target instanceof Node &&
    !nav?.contains(event.target) &&
    !toggle?.contains(event.target)
  )
    setMenu(false);
});
window.matchMedia("(min-width: 1001px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
export function enhanceContent() {
  const controls = document.querySelector(".directory-controls");
  const search = document.getElementById("project-search");
  const category = document.getElementById("project-category");
  const cards = [...document.querySelectorAll(".branch-card")];
  const status = document.querySelector(".directory-status");
  const empty = document.querySelector(".no-projects");
  if (controls && search && category && status && empty) {
    controls.hidden = false;
    status.hidden = false;
    const normalise = (value) =>
      value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    function filterProjects() {
      const query = normalise(search.value.trim());
      let shown = 0;
      cards.forEach((card) => {
        const matches =
          normalise(card.textContent).includes(query) &&
          (category.value === "all" ||
            card.dataset.category === category.value);
        card.hidden = !matches;
        if (matches) shown++;
      });
      status.textContent =
        shown === cards.length
          ? "Showing all projects"
          : shown
            ? "Showing matching projects"
            : "No matching projects";
      empty.hidden = shown !== 0;
    }
    search.addEventListener("input", filterProjects);
    category.addEventListener("change", filterProjects);
    controls.addEventListener("submit", (event) => event.preventDefault());
    filterProjects();
  }
  // Content is visible by default. Motion enhances it only when supported.
  if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((element) => {
      element.classList.add("motion-ready");
      observer.observe(element);
    });
  }
}
