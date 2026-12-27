// Resolves a creature file into a finished creature: follows "extends",
// merges the variant over its base, applies defaults, and checks that every
// required field is present. Used by CreatureCard and CreatureIndex.
import { getEntry } from "astro:content";

const DEFAULTS = {
  vision: "Normal",
  languages: "None",
  traits: [],
  resist: [],
  immune: [],
  vulnerable: [],
  attacks: [],
  actions: [],
  features: [],
  xpMod: 0,
  showGearValue: true,
};
const REQUIRED = ["title", "level", "size", "class", "keywords", "attributes", "speed"];
const ATTRIBUTES = ["brawn", "heartiness", "agility", "precision", "logic", "reason", "savvy", "presence"];

async function rawChain(id: string, seen: string[] = []): Promise<any> {
  if (seen.includes(id)) throw new Error(`Creature "${id}" extends itself through ${seen.join(" → ")}.`);
  const entry = await getEntry("creatures", id);
  if (!entry) throw new Error(`No creature "${id}" in src/content/data/creaturedata${seen.length ? ` (extended by ${seen[seen.length - 1]})` : ""}.`);
  const own = entry.data as any;
  if (!own.extends) return { ...own };
  const base = await rawChain(own.extends, [...seen, id]);
  const merged: any = { ...base };
  for (const [key, value] of Object.entries(own)) {
    if (key === "extends" || value === undefined) continue;
    if (key === "attributes" && value) merged.attributes = { ...(base.attributes ?? {}), ...(value as object) };
    else if (key === "overrides" && value) merged.overrides = { ...(base.overrides ?? {}), ...(value as object) };
    else merged[key] = value; // lists replace; null removes
  }
  return merged;
}

export async function resolveCreature(id: string) {
  const entry = await getEntry("creatures", id);
  if (!entry) throw new Error(`No creature "${id}" in src/content/data/creaturedata.`);
  const merged = await rawChain(id);
  const d: any = { ...DEFAULTS };
  for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== null) d[k] = v;
  const missing = REQUIRED.filter((k) => d[k] === undefined);
  if (missing.length) throw new Error(`Creature "${id}" is missing ${missing.join(", ")} (set them in the file or in the creature it extends).`);
  const noScore = ATTRIBUTES.filter((a) => typeof d.attributes[a] !== "number");
  if (noScore.length) throw new Error(`Creature "${id}" has no score for ${noScore.join(", ")}.`);
  return { entry, data: d };
}
