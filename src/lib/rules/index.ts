// Loads the rules tables from the site's own pages at build time.
// Classes: any page with a "Class Table" heading in the class folders, plus the
// Folio's appendix tables (Commoner, and later Beast and Monster).
// The id is the page's file name, e.g. "fighter", "magic-user", "01-commoners-and-journeymen".
import { parseProgression, parseLesserRow, parseAttribute, type AttributeName, type ProgressionRow } from "./tables";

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

export * from "./tables";
