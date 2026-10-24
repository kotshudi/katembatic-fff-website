import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db, isAdmin } from "./firebase.js";
import prepared from "./prepared-content.json";
import { escapeHtml as e } from "./render.js";
import { validateContent } from "./validation.js";
const $ = (id) => document.getElementById(id);
const sections = {
  profile: "Company & story",
  vision: "Vision",
  projects: "Projects",
  values: "Values",
  work: "Related work",
};
const labels = {
  name: "Name",
  tagline: "Company tagline",
  headline: "Headline",
  introduction: "Introduction",
  founder: "Founder",
  cofounder: "Co-founder",
  story: "Company story",
  location: "Location",
  email: "Public contact email",
  people: "People first",
  connection: "Connected work",
  growth: "Responsible growth",
  category: "Area",
  status: "Current stage",
  summary: "Short description",
  description: "Full description",
  progress: "What is ready / next",
  url: "Public website URL (optional)",
};
let draft = structuredClone(prepared),
  revision = 0,
  section = "profile",
  dirty = false,
  busy = false,
  connected = false,
  generation = 0;
const reference = doc(db, "companySite", "main");
function message(text, error = false) {
  $("message").textContent = text;
  $("message").classList.toggle("error", error);
}
function state() {
  $("draft-state").textContent = busy
    ? "Saving…"
    : dirty
      ? "Unsaved changes"
      : "No unsaved changes";
  $("save").disabled = busy || !connected || !dirty;
  $("editor-fields").disabled = busy;
  $("reload").disabled = busy;
  $("logout").disabled = busy;
  $("sections")
    .querySelectorAll("button")
    .forEach((b) => (b.disabled = busy));
}
function field(key, value, index) {
  const id = `field-${section}-${index ?? "main"}-${key}`;
  const long = [
    "story",
    "introduction",
    "people",
    "connection",
    "growth",
    "summary",
    "description",
    "progress",
  ].includes(key);
  const attrs = `id="${e(id)}" data-key="${e(key)}" ${index === undefined ? "" : `data-index="${index}"`} ${key === "url" ? "" : "required"}`;
  return `<label for="${e(id)}">${e(labels[key] || key)}${long ? `<textarea ${attrs}>${e(value)}</textarea>` : `<input ${attrs} type="${key === "email" ? "email" : key === "url" ? "url" : "text"}" value="${e(value)}">`}</label>`;
}
function render() {
  $("sections").innerHTML = Object.entries(sections)
    .map(
      ([key, title]) =>
        `<button type="button" data-section="${key}" aria-current="${section === key}">${e(title)}</button>`,
    )
    .join("");
  $("section-title").textContent = sections[section];
  const value = draft[section];
  $("editor-fields").innerHTML =
    `<legend class="sr-only">${e(sections[section])}</legend>` +
    (Array.isArray(value)
      ? value
          .map(
            (row, index) =>
              `<section class="entry"><div class="entry-header"><h3>${e(row.name || "Unsaved entry")}</h3><div class="entry-actions"><button class="secondary" type="button" data-action="up" data-index="${index}" aria-label="Move ${e(row.name || "entry")} up" ${index === 0 ? "disabled" : ""}>↑</button><button class="secondary" type="button" data-action="down" data-index="${index}" aria-label="Move ${e(row.name || "entry")} down" ${index === value.length - 1 ? "disabled" : ""}>↓</button><button class="secondary" type="button" data-action="remove" data-index="${index}" aria-label="Remove ${e(row.name || "entry")}">Remove</button></div></div>${Object.entries(
                row,
              )
                .filter(([key]) => key !== "id")
                .map(([key, v]) => field(key, v, index))
                .join("")}</section>`,
          )
          .join("") +
        `<button type="button" class="secondary add-entry" data-action="add">Add ${section === "projects" ? "project" : section === "values" ? "value" : "work item"}</button>`
      : Object.entries(value)
          .map(([key, v]) => field(key, v))
          .join(""));
  state();
}
async function load() {
  const current = ++generation;
  busy = true;
  connected = false;
  state();
  message("Loading company content…");
  try {
    const snapshot = await getDoc(reference);
    if (current !== generation) return;
    if (snapshot.exists()) {
      const data = snapshot.data();
      draft = structuredClone(validateContent(data.content));
      revision = data.revision;
      dirty = false;
      $("connection-status").textContent =
        "Connected · Published company content loaded";
    } else {
      draft = structuredClone(prepared);
      revision = 0;
      dirty = true;
      $("connection-status").textContent =
        "Connected · Prepared content awaits first publication";
    }
    connected = true;
    message(
      snapshot.exists()
        ? "Your saved content is ready to edit."
        : "Your authored company story and projects are ready. Review them, then Save & publish.",
    );
    render();
  } catch (error) {
    if (current !== generation) return;
    $("connection-status").textContent = "Company content could not be loaded";
    message(
      error.code === "permission-denied"
        ? "Company access is not enabled. Deploy this repository’s Firestore rules to moise-portefolio, then select Reload saved content. Your portfolio uses separate collections."
        : "Could not load company content. Check your connection and reload. Publishing is disabled until the saved version can be read.",
      true,
    );
    render();
  } finally {
    if (current === generation) {
      busy = false;
      state();
    }
  }
}
$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  button.disabled = true;
  message("Signing in…");
  try {
    await signInWithEmailAndPassword(
      auth,
      form.elements.email.value.trim(),
      form.elements.password.value,
    );
    form.elements.password.value = "";
  } catch {
    message(
      "Unable to sign in. Check your email, password and connection.",
      true,
    );
  } finally {
    button.disabled = false;
  }
});
onAuthStateChanged(auth, async (user) => {
  const current = ++generation;
  connected = false;
  state();
  $("studio").hidden = true;
  $("login").hidden = false;
  if (!user) return;
  try {
    if (!(await isAdmin(user))) {
      if (current !== generation) return;
      await signOut(auth);
      message(
        "Use the verified owner email or an account with an administrator claim. Verify the owner email before signing in.",
        true,
      );
      return;
    }
    if (current !== generation) return;
    $("login").hidden = true;
    $("studio").hidden = false;
    await load();
  } catch {
    message(
      "Could not verify administrator access. Try signing in again.",
      true,
    );
  }
});
$("sections").addEventListener("click", (event) => {
  const target = event.target.closest("button[data-section]");
  if (target && !busy) {
    section = target.dataset.section;
    render();
  }
});
$("editor-fields").addEventListener("input", (event) => {
  const target = event.target;
  if (!target.dataset.key || busy) return;
  const row =
    target.dataset.index === undefined
      ? draft[section]
      : draft[section][Number(target.dataset.index)];
  row[target.dataset.key] = target.value;
  dirty = true;
  state();
});
$("editor-fields").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || busy) return;
  const rows = draft[section];
  const index = Number(button.dataset.index);
  const action = button.dataset.action;
  if (action === "add") {
    const example = prepared[section][0];
    rows.push(
      Object.fromEntries(
        Object.keys(example).map((key) => [
          key,
          key === "id" ? crypto.randomUUID() : "",
        ]),
      ),
    );
  }
  if (action === "remove") {
    if (
      !window.confirm(
        `Remove “${rows[index].name || "this entry"}” from this draft? It stays public until you publish.`,
      )
    )
      return;
    rows.splice(index, 1);
  }
  if (action === "up" && index > 0)
    [rows[index - 1], rows[index]] = [rows[index], rows[index - 1]];
  if (action === "down" && index < rows.length - 1)
    [rows[index + 1], rows[index]] = [rows[index], rows[index + 1]];
  dirty = true;
  render();
});
$("editor-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy || !connected) return;
  try {
    validateContent(draft);
  } catch (error) {
    message(error.message, true);
    return;
  }
  busy = true;
  state();
  message("Publishing company content…");
  const content = structuredClone(draft);
  const expected = revision;
  try {
    if (!(await isAdmin(auth.currentUser)))
      throw new Error("Your administrator session has expired. Sign in again.");
    await runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(reference);
      const existing = snapshot.exists() ? snapshot.data() : null;
      if ((existing?.revision ?? 0) !== expected)
        throw new Error(
          "Another session published changes. Download your draft if needed, then reload the saved content before editing again.",
        );
      transaction.set(doc(db, "companyBackups", crypto.randomUUID()), {
        content: existing?.content ?? null,
        revision: expected,
        createdAt: serverTimestamp(),
        createdBy: auth.currentUser.uid,
      });
      transaction.set(reference, {
        content,
        revision: expected + 1,
        updatedAt: serverTimestamp(),
      });
    });
    revision = expected + 1;
    dirty = false;
    $("connection-status").textContent =
      "Connected · Company content published";
    message(
      "Published successfully. The public website reads this content. The previous edition was backed up.",
    );
  } catch (error) {
    message(
      error.code === "permission-denied"
        ? "Publishing was denied. Check your owner verification and the deployed company Firestore rules. Your edits remain here."
        : error.message || "Publishing failed. Your edits remain here.",
      true,
    );
  } finally {
    busy = false;
    state();
  }
});
$("reload").addEventListener("click", () => {
  if (
    !dirty ||
    window.confirm("Discard unsaved changes and reload the published content?")
  )
    void load();
});
$("logout").addEventListener("click", async () => {
  if (dirty && !window.confirm("Discard unsaved changes and sign out?")) return;
  try {
    await signOut(auth);
    dirty = false;
    draft = structuredClone(prepared);
    $("editor-fields").replaceChildren();
    message("Signed out.");
  } catch {
    message("Could not sign out. Please try again.", true);
  }
});
$("download").addEventListener("click", () => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "katembatic-content-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
window.addEventListener("beforeunload", (event) => {
  if (dirty) {
    event.preventDefault();
    event.returnValue = "";
  }
});
render();
