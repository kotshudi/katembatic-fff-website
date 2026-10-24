import { onSnapshot, doc } from "firebase/firestore";
import { db } from "./firebase.js";
import { renderContent } from "./render.js";
import { validateContent } from "./validation.js";
import { enhanceContent } from "../script.js";
enhanceContent();
// The authored HTML remains readable if Firebase or JavaScript is unavailable.
onSnapshot(
  doc(db, "companySite", "main"),
  (snapshot) => {
    if (!snapshot.exists()) return;
    try {
      const content = validateContent(snapshot.data().content);
      const query = document.getElementById("project-search")?.value || "";
      const area = document.getElementById("project-category")?.value || "all";
      document.getElementById("main-content").innerHTML =
        renderContent(content);
      document.title = `${content.profile.name} | ${content.profile.tagline}`;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", content.profile.introduction);
      document
        .querySelectorAll("[data-company-name]")
        .forEach((node) => (node.textContent = content.profile.name));
      document
        .querySelectorAll("[data-company-tagline]")
        .forEach((node) => (node.textContent = content.profile.tagline));
      enhanceContent();
      const search = document.getElementById("project-search");
      const category = document.getElementById("project-category");
      search.value = query;
      if ([...category.options].some((o) => o.value === area))
        category.value = area;
      search.dispatchEvent(new Event("input"));
    } catch (error) {
      console.warn(
        "Saved company content could not be displayed.",
        error.message,
      );
    }
  },
  (error) =>
    console.warn(
      "Using the authored website edition; live content is unavailable.",
      error.code,
    ),
);
