// Reads the rules tables that already live on the site's pages, so creature
// cards are always calculated from the same numbers players see.
// Pure functions only: they take the raw text of an .mdx page.

export interface MdTable {
  heading: string; // nearest heading above the table (e.g. "### Brawn")
  headers: string[];
  rows: string[][];
}

export interface GritStep {
  total?: number; // a plain number in the Grit column is the class's total Grit at that level (fixed Grit)
  count: number; // dice rolled at this level (0 from 10th level on)
  die: number; // die size, e.g. 8 for d8 (0 if none)
  flat: number; // flat bonus at this level
}

export interface ProgressionRow {
  level: number;
  grit: GritStep;
  combat: number;
  skill: number;
  saves: { doom: number; device: number; binding: number; breath: number; spell: number };
}

const clean = (cell: string) => cell.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();

/** Every markdown table on a page, with the heading it sits under. */
export function parseTables(raw: string): MdTable[] {
  const lines = raw.split(/\r?\n/);
  const tables: MdTable[] = [];
  let heading = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^#{1,6}\s/.test(line)) heading = line;
    const next = (lines[i + 1] ?? "").trim();
    if (line.startsWith("|") && /^\|[\s:|-]+\|$/.test(next)) {
      const split = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map(clean);
      const headers = split(line);
      const rows: string[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim().startsWith("|")) {
        rows.push(split(lines[j]));
        j++;
      }
      tables.push({ heading, headers, rows });
      i = j - 1;
    }
  }
  return tables;
}

/** "+3" -> 3, "-2" -> -2, "0" -> 0, "-" or "" -> 0. Ignores trailing words ("-4 EP", "+5 feet"). */
export function num(cell: string): number {
  const m = clean(cell).match(/^([+-]?\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

/** "8 - 12", "8-10" or "25" -> [low, high]. */
export function range(cell: string): [number, number] {
  const m = clean(cell).match(/^(\d+)\s*(?:-\s*(\d+))?$/);
  if (!m) throw new Error(`Can't read score range "${cell}"`);
  const lo = parseInt(m[1], 10);
  return [lo, m[2] ? parseInt(m[2], 10) : lo];
}

/** "29" -> total 29 (fixed Grit); "+1d8 + 3" -> {1, 8, 3}; "+3" -> {0, 0, 3} (gained at this level). */
export function gritStep(cell: string): GritStep {
  const c = clean(cell).replace(/\s/g, "");
  if (/^\d+$/.test(c)) return { total: parseInt(c, 10), count: 0, die: 0, flat: 0 };
  const dice = c.match(/^\+?(\d*)d(\d+)([+-]\d+)?$/i);
  if (dice) return { count: dice[1] ? parseInt(dice[1], 10) : 1, die: parseInt(dice[2], 10), flat: dice[3] ? parseInt(dice[3], 10) : 0 };
  const flat = c.match(/^[+-]?\d+$/);
  if (flat) return { count: 0, die: 0, flat: parseInt(c, 10) };
  throw new Error(`Can't read Grit "${cell}"`);
}

const col = (t: MdTable, name: string) => {
  const i = t.headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());
  if (i < 0) throw new Error(`Table under "${t.heading}" has no "${name}" column`);
  return i;
};

/** The level-by-level table under a page's "Class Table" heading (or the first table with a Level column). */
export function parseProgression(raw: string, source = "page"): ProgressionRow[] {
  const tables = parseTables(raw);
  const t =
    tables.find((x) => /class table/i.test(x.heading) && x.headers.some((h) => /^level$/i.test(h))) ??
    tables.find((x) => x.headers[0]?.toLowerCase() === "level" && x.headers.some((h) => /^grit$/i.test(h)));
  if (!t) throw new Error(`No class table found on ${source}`);
  const c = {
    level: col(t, "Level"), grit: col(t, "Grit"), combat: col(t, "Combat"), skill: col(t, "Skill"),
    doom: col(t, "Doom"), device: col(t, "Device"), binding: col(t, "Binding"), breath: col(t, "Breath"), spell: col(t, "Spell"),
  };
  return t.rows.map((r) => ({
    level: num(r[c.level]),
    grit: gritStep(r[c.grit]),
    combat: num(r[c.combat]),
    skill: num(r[c.skill]),
    saves: { doom: num(r[c.doom]), device: num(r[c.device]), binding: num(r[c.binding]), breath: num(r[c.breath]), spell: num(r[c.spell]) },
  }));
}

export type AttributeName = "Brawn" | "Heartiness" | "Agility" | "Precision" | "Logic" | "Reason" | "Savvy" | "Presence";

/** One attribute's table from the Attributes page, as { [column]: value } rows keyed by score range. */
export function parseAttribute(raw: string, attribute: AttributeName) {
  const t = parseTables(raw).find((x) => x.headers[0]?.toLowerCase() === `${attribute.toLowerCase()} score`);
  if (!t) throw new Error(`No table for ${attribute} on the Attributes page`);
  return t.rows.map((r) => ({ range: range(r[0]), values: Object.fromEntries(t.headers.slice(1).map((h, i) => [h, r[i + 1]])) }));
}

/** Look up one column of an attribute table for a score, e.g. lookup(brawn, 16, "Damage Rolls") -> "+1". */
export function lookup(table: ReturnType<typeof parseAttribute>, score: number, column: string): string {
  const row = table.find((r) => score >= r.range[0] && score <= r.range[1]);
  if (!row) throw new Error(`Score ${score} is outside the table`);
  if (!(column in row.values)) throw new Error(`No "${column}" column`);
  return row.values[column];
}

/** Total Grit from levels 1..level, with each die counted at its average rounded down at the end. */
export function averageGrit(rows: ProgressionRow[], level: number) {
  let dice = new Map<number, number>();
  let flat = 0;
  for (const r of rows.filter((x) => x.level <= level)) {
    if (r.grit.total !== undefined) { dice = new Map(); flat = r.grit.total; continue; }
    if (r.grit.count) dice.set(r.grit.die, (dice.get(r.grit.die) ?? 0) + r.grit.count);
    flat += r.grit.flat;
  }
  let avg = flat;
  const parts: string[] = [];
  for (const [die, count] of dice) {
    avg += (count * (die + 1)) / 2;
    parts.push(`${count}d${die}`);
  }
  return { formula: parts, flat, average: Math.floor(avg) };
}

/** One lesser class's row (1st level) from the Lesser Classes page's combined table. */
export function parseLesserRow(raw: string, classId: string): ProgressionRow {
  const t = parseTables(raw).find((x) => x.headers[0]?.toLowerCase() === "class" && x.headers.some((h) => /^grit$/i.test(h)));
  if (!t) throw new Error("No lesser classes table found");
  const r = t.rows.find((row) => row[0].toLowerCase().replace(/\s+/g, "-") === classId);
  if (!r) throw new Error(`No lesser class "${classId}" in the table`);
  const c = (name: string) => r[col(t, name)];
  return {
    level: 1,
    grit: gritStep(c("Grit")),
    combat: num(c("Combat")),
    skill: num(c("Skill")),
    saves: { doom: num(c("Doom")), device: num(c("Device")), binding: num(c("Binding")), breath: num(c("Breath")), spell: num(c("Spell")) },
  };
}
