export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
const e = escapeHtml;
const paragraphs = (text) =>
  String(text)
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p) => `<p>${e(p)}</p>`)
    .join("");
export function renderContent(c) {
  const p = c.profile;
  const email = `mailto:${encodeURIComponent(p.email)}`;
  return `<section class="hero section-shell"><div class="hero-copy"><p class="eyebrow">${e(p.tagline)}</p><h1>${e(p.headline)}</h1><p class="hero-lead">${e(p.introduction)}</p><div class="hero-actions"><a class="button" href="#ecosystem">Explore our projects <span aria-hidden="true">→</span></a><a class="text-link" href="#story">Read our story →</a></div><div class="hero-proof"><div><strong>Learn</strong><span>Build skills</span></div><div><strong>Build</strong><span>Create opportunity</span></div><div><strong>Serve</strong><span>Grow together</span></div></div></div><div class="hero-visual"><div class="orbit orbit-one" aria-hidden="true"></div><div class="orbit orbit-two" aria-hidden="true"></div><div class="logo-stage"><img src="assets/katembatic-fff-logo.png" alt="${e(p.name)}" fetchpriority="high"></div></div></section>
 <section class="section-shell story-section" id="story"><div class="section-heading"><p class="eyebrow">Our story</p><h2>A family vision.<br><em>Practical work.</em></h2></div><div class="story-grid"><div>${paragraphs(p.story)}</div><aside class="story-note"><p class="eyebrow">Leadership</p><h3>${e(p.founder)}</h3><p>Founder</p><h3>${e(p.cofounder)}</h3><p>Co-founder</p><hr><p>${e(p.location)}</p></aside></div></section>
 <section class="section-shell vision" id="vision"><div class="section-heading"><p class="eyebrow">Our vision</p><h2>${e(c.vision.headline)}</h2></div><div class="vision-grid"><p class="vision-intro">${e(c.vision.introduction)}</p><div class="vision-points">${[
   ["People first", c.vision.people],
   ["Connected work", c.vision.connection],
   ["Responsible growth", c.vision.growth],
 ]
   .map(
     ([title, body]) => `<article><h3>${title}</h3><p>${e(body)}</p></article>`,
   )
   .join("")}</div></div></section>
 <section class="ecosystem" id="ecosystem"><div class="section-shell"><div class="section-heading ecosystem-heading"><div><p class="eyebrow light">Our project directory</p><h2>Different projects.<br><em>A shared foundation.</em></h2></div><p>Branches, practical tools and ideas in development. Each project explains its purpose and current stage.</p></div>
 <form class="directory-controls" role="search" hidden><label for="project-search">Find a project<input id="project-search" type="search" autocomplete="off"></label><label for="project-category">Area<select id="project-category"><option value="all">All areas</option>${[...new Set(c.projects.map((p) => p.category))].map((cat) => `<option>${e(cat)}</option>`).join("")}</select></label></form><p class="directory-status" role="status" hidden></p><div class="branch-grid">${c.projects.map((project) => `<article class="branch-card" id="project-${e(project.id)}" data-category="${e(project.category)}"><p class="branch-type">${e(project.category)}</p><p class="project-stage">${e(project.status)}</p><h3>${e(project.name)}</h3><p>${e(project.summary)}</p><details><summary>About this project</summary>${paragraphs(project.description)}${paragraphs(project.progress)}${safeUrl(project.url) ? `<a class="branch-link" href="${e(safeUrl(project.url))}" target="_blank" rel="noopener noreferrer">Visit project ↗</a>` : ""}<a class="branch-link" href="${email}?subject=${encodeURIComponent("Enquiry about " + project.name)}">Ask about this project ↗</a></details></article>`).join("")}</div><p class="no-projects" hidden>No matching projects. Try another search or choose All areas.</p></div></section>
 <section class="section-shell pillars" id="pillars"><div class="section-heading centered"><p class="eyebrow">What grounds us</p><h2>Our shared values.</h2></div><div class="pillar-grid">${c.values.map((v) => `<article class="pillar"><h3>${e(v.name)}</h3><p>${e(v.description)}</p></article>`).join("")}</div></section>
 <section class="section-shell delivery-section" id="work"><div class="section-heading"><p class="eyebrow">Related development work</p><h2>Putting the skills <em>to work.</em></h2></div><div class="work-grid">${c.work.map((w) => `<article><h3>${e(w.name)}</h3>${paragraphs(w.description)}${safeUrl(w.url) ? `<a class="text-link" href="${e(safeUrl(w.url))}" target="_blank" rel="noopener noreferrer">View the current website ↗</a>` : ""}</article>`).join("")}</div></section>
 <section class="impact-banner section-shell" id="contact"><div><p class="eyebrow light">Build with us</p><h2>Let’s discuss <em>your next step.</em></h2><p class="contact-location">${e(p.location)}</p></div><a class="button button-light" href="${email}">Start a conversation →</a></section>`;
}
