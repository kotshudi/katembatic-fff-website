const required = (value, label) => {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${label} is required.`);
  if (value.length > 20000) throw new Error(`${label} is too long.`);
};
export function validateContent(content) {
  if (!content || typeof content !== "object")
    throw new Error("Content is missing.");
  for (const [group, fields] of Object.entries({
    profile: [
      "name",
      "tagline",
      "headline",
      "introduction",
      "founder",
      "cofounder",
      "story",
      "location",
      "email",
    ],
    vision: ["headline", "introduction", "people", "connection", "growth"],
  })) {
    for (const key of fields)
      required(content[group]?.[key], `${group}: ${key}`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.profile.email))
    throw new Error("Enter a valid public contact email.");
  for (const [group, fields] of Object.entries({
    projects: [
      "id",
      "category",
      "name",
      "status",
      "summary",
      "description",
      "progress",
    ],
    values: ["id", "name", "description"],
    work: ["id", "name", "description"],
  })) {
    if (!Array.isArray(content[group]) || content[group].length > 100)
      throw new Error(`${group} must be a list of no more than 100 entries.`);
    const ids = new Set();
    for (const row of content[group]) {
      for (const key of fields) required(row[key], `${group}: ${key}`);
      if (!/^[a-zA-Z0-9_-]+$/.test(row.id) || ids.has(row.id))
        throw new Error(
          `${group}: entry identifiers must be unique and URL-safe.`,
        );
      ids.add(row.id);
      if (row.url) {
        let parsed;
        try {
          parsed = new URL(row.url);
        } catch {
          throw new Error(
            `${row.name}: enter a full website URL or leave it empty.`,
          );
        }
        if (!["https:", "http:"].includes(parsed.protocol))
          throw new Error(`${row.name}: only HTTPS or HTTP links are allowed.`);
      }
    }
  }
  if (JSON.stringify(content).length > 400000)
    throw new Error(
      "Content is too large to publish. Shorten the descriptions.",
    );
  return content;
}
