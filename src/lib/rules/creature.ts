// Helpers for calculating creature cards (Folio of Fiends).

/** Base creature XP by level (approved 2026-12-09; lives in claude/gm-guide-drafts.md until the GM's Guide page exists). */
export const BASE_XP: Record<number, number> = {
  1: 5, 2: 10, 3: 20, 4: 30, 5: 60, 6: 110, 7: 210, 8: 400, 9: 450, 10: 500, 11: 550, 12: 800, 13: 1200,
  14: 1600, 15: 2000, 16: 2500, 17: 3000, 18: 4000, 19: 5000, 20: 6000,
};

/** Base XP for a creature: its level for Commoners and Journeymen, the table above for everything else. */
export function baseXp(level: number, cls: string): number {
  const base = ["commoner", "journeyman"].includes(cls) ? level : BASE_XP[level];
  if (base === undefined) throw new Error(`No base XP for level ${level}`);
  return base;
}

/** Final XP: base × (1 + percentages), capped at ×3, rounded to the nearest 5 below 100 and the nearest 50 from 100. */
export function creatureXp(level: number, percent: number, cls: string): number {
  const base = baseXp(level, cls);
  const mult = Math.min(3, Math.max(0, 1 + percent / 100));
  const raw = base * mult;
  const step = raw < 100 ? 5 : 50;
  return Math.round(raw / step) * step;
}

/** Number of damage dice for a Combat Bonus (Chapter 02, Weapon Damage and Damage Dice). */
export function diceForCombatBonus(cb: number): number {
  if (cb >= 8) return 3;
  if (cb >= 4) return 2;
  return 1;
}

/** "7 Gold" -> 700, "25 Silver" -> 25, "1 Copper" -> 0.1 (in silver). */
export function toSilver(cost: string): number {
  const m = cost.trim().match(/^([\d,.]+)\s*(gold|silver|copper)/i);
  if (!m) return 0;
  const n = parseFloat(m[1].replace(/,/g, ""));
  const unit = m[2].toLowerCase();
  return unit === "gold" ? n * 100 : unit === "copper" ? n / 10 : n;
}

/** Gear value when sold: a quarter of list price; whole silver below 100, nearest 10 below that point upward. */
export function gearValue(silver: number): number {
  const q = silver / 4;
  return q >= 100 ? Math.floor(q / 10) * 10 : Math.floor(q);
}

/** "d6 S or P" -> { die: "d6", type: "slashing or piercing" } */
export function parseWeaponDamage(damage: string) {
  const m = damage.trim().match(/^(d\d+)\s+(.+)$/i);
  if (!m) throw new Error(`Can't read weapon damage "${damage}"`);
  return { die: m[1], type: expandDamageType(m[2]) };
}

const TYPE_NAMES: Record<string, string> = { S: "slashing", P: "piercing", B: "bludgeoning" };
export function expandDamageType(t: string): string {
  return t.replace(/\b([SPB])\b/g, (x) => TYPE_NAMES[x] ?? x);
}

export const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
export const plusFlat = (n: number) => (n === 0 ? "" : n > 0 ? ` + ${n}` : ` − ${Math.abs(n)}`);

/** A creature's total XP percentage: traits, +5% per resistance or immunity, -5% per vulnerability, and xpMod. */
export function creatureXpPercent(d: { class: string; resist: string[]; immune: string[]; vulnerable: string[]; xpMod: number }, traitXp: number[], sizeXp = 0): number {
  return traitXp.reduce((a, b) => a + b, 0) + 5 * (d.resist.length + d.immune.length) - 5 * d.vulnerable.length + d.xpMod + sizeXp;
}

/** Moves a die along the damage dice steps (Chapter 08, Damage). Steps past either end are lost. "1" means a flat 1 per die. */
const DIE_STEPS = ["1", "d2", "d4", "d6", "d8", "d10", "d12"];
export function stepDie(die: string, steps: number): string {
  const i = DIE_STEPS.indexOf(die);
  if (i < 0 || !steps) return die;
  return DIE_STEPS[Math.min(DIE_STEPS.length - 1, Math.max(0, i + steps))];
}

export const ESSENCES = ["Aeon", "Animus", "Cosmic", "Fey", "Construct", "Elemental", "Necros", "Umbra"];
export const FORMS = ["Humanoid", "Beast", "Monstrosity", "Plant", "Amorphous", "Swarm", "Incorporeal", "Object"];
