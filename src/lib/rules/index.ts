// Loads the rules tables from the site's own pages at build time.
// Classes: any page with a "Class Table" heading in the class folders, plus the
// Folio's appendix tables (Commoner, and later Beast and Monster).
// The id is the page's file name, e.g. "fighter", "magic-user", "01-commoners-and-journeymen".
import { parseProgression, parseLesserRow, parseAttribute, parseTables, num, type AttributeName, type ProgressionRow } from "./tables";

const classPages = import.meta.glob(
  [
    "/src/content/docs/playersguide/05-classes/*.mdx",
    "/src/content/docs/worldofcerrix/**/classes_of_aslund_and_deinland/*.mdx",
    "/src/content/docs/foliooffiends/appendix-a-building-creatures/*.mdx",
  ],
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

const attributesPage = import.meta.glob("/src/content/docs/playersguide/02-character_creation/01-attributes.mdx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const idOf = (path: string) => path.split("/").pop()!.replace(/\.mdx$/, "");

// Friendly names creature files can use for the non-class tables.
const CLASS_ALIASES: Record<string, string> = {
  beast: "03-beasts",
  monster: "04-monsters",
  commoner: "01-commoners-and-journeymen",
  journeyman: "01-commoners-and-journeymen",
};
// Lesser classes share one table on the Lesser Classes page, one row per class (1st level only).
const LESSER = ["footman", "skulker", "hedge-wizard", "hedge-priest"];

const progressions = new Map<string, ProgressionRow[]>();
export function getProgression(name: string): ProgressionRow[] {
  const classId = CLASS_ALIASES[name] ?? name;
  if (LESSER.includes(classId)) {
    if (!progressions.has(classId)) {
      const path = Object.keys(classPages).find((p) => idOf(p) === "02-lesser-classes");
      if (!path) throw new Error("Lesser Classes page not found");
      progressions.set(classId, [parseLesserRow(classPages[path], classId)]);
    }
    return progressions.get(classId)!;
  }
  if (!progressions.has(classId)) {
    const path = Object.keys(classPages).find((p) => idOf(p) === classId);
    if (!path) throw new Error(`No class page found for "${classId}". Known: ${Object.keys(classPages).map(idOf).join(", ")}`);
    progressions.set(classId, parseProgression(classPages[path], path));
  }
  return progressions.get(classId)!;
}

export function getLevelRow(classId: string, level: number): ProgressionRow {
  if (classId === "commoner" && level !== 1) throw new Error(`Commoners are 1st level only (asked for level ${level}). Use journeyman, or a class.`);
  const row = getProgression(classId).find((r) => r.level === level);
  if (!row) throw new Error(`${classId} has no level ${level}${LESSER.includes(classId) ? " (lesser classes are 1st level only)" : ""}`);
  return row;
}

const attributeTables = new Map<AttributeName, ReturnType<typeof parseAttribute>>();
export function getAttributeTable(name: AttributeName) {
  if (!attributeTables.has(name)) {
    const raw = Object.values(attributesPage)[0];
    if (!raw) throw new Error("Attributes page not found");
    attributeTables.set(name, parseAttribute(raw, name));
  }
  return attributeTables.get(name)!;
}

/** What a creature's size changes, from the Size table on the Building Creatures page. */
export function getSizeRow(size: string) {
  const path = Object.keys(classPages).find((p) => p.endsWith("/appendix-a-building-creatures/index.mdx"));
  const t = path && parseTables(classPages[path]).find((x) => x.headers[0]?.toLowerCase() === "size");
  if (!t) throw new Error("No Size table found on the Building Creatures page");
  const row = t.rows.find((r) => r[0].toLowerCase() === size.toLowerCase());
  if (!row) throw new Error(`No size "${size}" in the Size table on the Building Creatures page`);
  const cell = (name: string) => {
    const i = t.headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
    if (i < 0) throw new Error(`The Size table has no "${name}" column`);
    return num(row[i].replace("\u2212", "-"));
  };
  return { grit: cell("Grit"), hp: cell("Hit Points"), steps: cell("Damage Dice"), evade: cell("Evadable Saves"), xp: cell("Experience") };
}

export * from "./tables";
