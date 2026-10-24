import { a as e, d as t, p as n, r, t as i } from "./shared-CbVQgBGb.js";
// script.js
var a = document.querySelector(".nav-toggle"), o = document.querySelector(".main-nav");
function s(e, t = !1) {
	a && o && (a.setAttribute("aria-expanded", String(e)), a.setAttribute("aria-label", e ? "Close menu" : "Open menu"), o.classList.toggle("open", e), t && a.focus());
}
a?.addEventListener("click", () => s(a.getAttribute("aria-expanded") !== "true")), o?.querySelectorAll("a").forEach((e) => e.addEventListener("click", () => s(!1))), document.addEventListener("keydown", (e) => {
	e.key === "Escape" && a?.getAttribute("aria-expanded") === "true" && s(!1, !0);
}), document.addEventListener("click", (e) => {
	e.target instanceof Node && !o?.contains(e.target) && !a?.contains(e.target) && s(!1);
}), window.matchMedia("(min-width: 1001px)").addEventListener("change", (e) => {
	e.matches && s(!1);
});
var c = document.getElementById("year");
c && (c.textContent = String((/* @__PURE__ */ new Date()).getFullYear()));
function l() {
	let e = document.querySelector(".directory-controls"), t = document.getElementById("project-search"), n = document.getElementById("project-category"), r = [...document.querySelectorAll(".branch-card")], i = document.querySelector(".directory-status"), a = document.querySelector(".no-projects");
	if (e && t && n && i && a) {
		e.hidden = !1, i.hidden = !1;
		let o = (e) => e.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
		function s() {
			let e = o(t.value.trim()), s = 0;
			r.forEach((t) => {
				let r = o(t.textContent).includes(e) && (n.value === "all" || t.dataset.category === n.value);
				t.hidden = !r, r && s++;
			}), i.textContent = s === r.length ? "Showing all projects" : s ? "Showing matching projects" : "No matching projects", a.hidden = s !== 0;
		}
		t.addEventListener("input", s), n.addEventListener("change", s), e.addEventListener("submit", (e) => e.preventDefault()), s();
	}
	if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		let e = new IntersectionObserver((t) => {
			t.forEach((t) => {
				t.isIntersecting && (t.target.classList.add("visible"), e.unobserve(t.target));
			});
		}, { threshold: .08 });
		document.querySelectorAll(".reveal").forEach((t) => {
			t.classList.add("motion-ready"), e.observe(t);
		});
	}
}
l(), t(n(e, "companySite", "main"), (e) => {
	if (e.exists()) try {
		let t = i(e.data().content), n = document.getElementById("project-search")?.value || "", a = document.getElementById("project-category")?.value || "all";
		document.getElementById("main-content").innerHTML = r(t), document.title = `${t.profile.name} | ${t.profile.tagline}`, document.querySelector("meta[name=\"description\"]")?.setAttribute("content", t.profile.introduction), document.querySelectorAll("[data-company-name]").forEach((e) => e.textContent = t.profile.name), document.querySelectorAll("[data-company-tagline]").forEach((e) => e.textContent = t.profile.tagline), l();
		let o = document.getElementById("project-search"), s = document.getElementById("project-category");
		o.value = n, [...s.options].some((e) => e.value === a) && (s.value = a), o.dispatchEvent(new Event("input"));
	} catch (e) {
		console.warn("Saved company content could not be displayed.", e.message);
	}
}, (e) => console.warn("Using the authored website edition; live content is unavailable.", e.code));
