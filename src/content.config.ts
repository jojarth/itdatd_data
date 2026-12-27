import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

const data = defineCollection({
  schema: z.object({
    datatype: z.literal("spell"),
    title: z.string(),
    reverseTitle: z.string().optional(),
    reverseShortDescription: z.string().optional(),
    reverseCasting: z.string().optional(),
    reverseRange: z.string().optional(),
    reverseDuration: z.string().optional(),
    counters: z.array(z.string()).optional(),
    dispels: z.array(z.string()).optional(),
    reverseCounters: z.array(z.string()).optional(),
    reverseDispels: z.array(z.string()).optional(),
    kitUses: z.number().optional(),
    reverseKitUses: z.number().optional(),
    level: z.number(),
    school: z.string().optional(),
    casting: z.string(),
    range: z.string().optional(),
    duration: z.string().optional(),
    classes: z.array(z.string()).optional(),
    shortDescription: z.string().optional(),
    excerpt: z.string().optional(),
  }),
  loader: glob({
    pattern: "src/content/data/spelldata/spell_list/**/[^_]*.{md,mdx}",
  }),
});

const preserveMdxId = ({ entry }: { entry: string }) =>
  entry.replace(/\.mdx?$/, "");

const weaponFeatures = defineCollection({
  schema: z.object({
    datatype: z.literal("weapon_feature"),
    title: z.string(),
    shortDescription: z.string(),
  }),
  loader: glob({
    base: "./src/content/data/weapondata/weapon_features",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const weaponProperties = defineCollection({
  schema: z.object({
    datatype: z.literal("weapon_property"),
    title: z.string(),
    shortDescription: z.string(),
  }),
  loader: glob({
    base: "./src/content/data/weapondata/weapon_properties",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const weapons = defineCollection({
  schema: z.object({
    datatype: z.literal("weapon"),
    title: z.string(),
    group: z.string(),
    cost: z.string(),
    ep: z.union([z.number(), z.string()]),
    damage: z.string(),
    speed: z.number(),
    range: z.string(),
    properties: z.array(reference("weaponProperties")),
    proficient: z.array(reference("weaponFeatures")),
    skilled: z.array(reference("weaponFeatures")),
    expert: z.array(reference("weaponFeatures")),
    master: z.array(reference("weaponFeatures")),
    grandmaster: z.array(reference("weaponFeatures")),
    crossTrainedFrom: z.array(z.object({
      type: z.enum(["group", "exotic"]),
      name: z.string(),
    })).optional(),
    crossTrainsWith: z.array(z.object({
      type: z.enum(["group", "exotic"]),
      name: z.string(),
    })).optional(),
  }),
  loader: glob({
    base: "./src/content/data/weapondata/weapon_list",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const armors = defineCollection({
  schema: z.object({
    datatype: z.literal("armor"),
    title: z.string(),
    type: z.enum(["None", "Light", "Medium", "Heavy", "Plate"]),
    grade: z.enum(["Fitted", "Munition"]).optional(),
    ac: z.number(),
    epEquipped: z.union([z.number(), z.string()]),
    epPacked: z.union([z.number(), z.string()]),
    cost: z.string(),
  }),
  loader: glob({
    base: "./src/content/data/armordata/armorlist",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const encumbranceSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("fixed"),
    value: z.number(),
  }),
  z.object({
    type: z.literal("bundle"),
    quantity: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("states"),
    values: z.record(z.string(), z.union([z.number(), z.string()])),
  }),
  z.object({
    type: z.literal("assumed"),
  }),
]);

const shields = defineCollection({
  schema: z.object({
    datatype: z.literal("shield"),
    title: z.string(),
    category: z.enum(["Buckler", "Small Shield", "Medium Shield", "Body Shield"]),
    material: z.enum(["Wood", "Reinforced", "Metal"]),
    cost: z.string(),
    encumbrance: encumbranceSchema,
    acBonus: z.number(),
    blockValue: z.number(),
    breakDie: z.string(),
    breakChance: z.number(),
    checkPenalty: z.number(),
  }),
  loader: glob({
    base: "./src/content/data/shielddata/shield_list",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const items = defineCollection({
  schema: z.object({
    datatype: z.literal("item"),
    title: z.string(),
    category: z.enum([
      "Ammunition",
      "Containers",
      "Exploration Gear",
      "Food and Drink",
      "Light Sources",
      "Religious Gear",
      "Spellcasting Gear",
      "Tools",
      "Restraints",
      "Mount and Transport Gear",
      "Miscellaneous",
    ]),
    cost: z.string(),
    encumbrance: encumbranceSchema,
    consumable: z.boolean().optional(),
    notes: z.string().optional(),
    sortOrder: z.number().optional(),
  }),
  loader: glob({
    base: "./src/content/data/itemdata/item_list",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const keywordFeatures = defineCollection({
  schema: z.object({
    datatype: z.literal("keyword_feature"),
    title: z.string(),
    shortDescription: z.string(),
    keywords: z.array(z.string()).min(1),
    otherPrerequisites: z.string().optional(),
  }),
  loader: glob({
    base: "./src/content/data/keywordfeaturedata/keyword_features",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

// How multiple instances of a condition combines.
const stackingSchema = z
  .enum(["highest", "stacks", "exclusive"])
  .optional();

const conditions = defineCollection({
  schema: z.object({
    datatype: z.literal("condition"),
    title: z.string(),
    shortDescription: z.string(),
    // Whether the condition takes a value, such as Exhausted (3).
    valued: z.boolean().default(false),
    stacking: stackingSchema,
    // Positive conditions help you; negative conditions harm you.
    polarity: z.enum(["positive", "negative"]),
    // Whether this condition imposes a rest penalty (see Rest and Recovery).
    impairsRest: z.boolean().default(false),
    tags: z.array(z.string()).optional(),
  }),
  loader: glob({
    base: "./src/content/data/conditiondata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const downtimeEvents = defineCollection({
  schema: z.object({
    datatype: z.literal("downtime_event"),
    title: z.string(),
    shortDescription: z.string(),
    // How long the event takes, e.g. "1 Downtime Week".
    time: z.string(),
    requirements: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
  loader: glob({
    base: "./src/content/data/downtimedata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const afflictions = defineCollection({
  schema: z.object({
    datatype: z.literal("affliction"),
    title: z.string(),
    shortDescription: z.string(),
    // Poisons and diseases move up and down by saves; curses never regress.
    type: z.enum(["poison", "disease", "curse"]),
    save: z.enum(["Doom", "Device", "Binding", "Breath", "Spell"]),
    // Penalty to the exposure save only, for a potent dose (e.g. 2 means -2).
    exposurePenalty: z.number().optional(),
    // Virulent: roll every stage save twice; both must succeed.
    virulent: z.boolean().default(false),
    // How the affliction is caught, e.g. ["Injury", "Ingested"].
    exposure: z.array(z.string()),
    onset: z.string(),
    maxDuration: z.string().optional(),
    // How the affliction can be ended besides its stages (mainly curses).
    remedy: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
  loader: glob({
    base: "./src/content/data/afflictiondata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const injuries = defineCollection({
  schema: z.object({
    datatype: z.literal("injury"),
    title: z.string(),
    shortDescription: z.string(),
    // How much the injury lowers maximum Hit Points until it heals.
    maxHitPointReduction: z.number(),
    // How many points the injury's Mending Track needs before it heals.
    mending: z.number(),
    // What treatment the injury needs before it begins to mend, if any.
    treatment: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
  loader: glob({
    base: "./src/content/data/injurydata/injuries",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const injuryTables = defineCollection({
  schema: z.object({
    datatype: z.literal("injury_table"),
    title: z.string(),
    // Which kinds of damage roll on this table.
    appliesTo: z.string(),
    tags: z.array(z.string()).optional(),
    rows: z.array(z.object({
      roll: z.number().int().min(1).max(12),
      // The id of an injury in injurydata/injuries. Leave out while undecided.
      injury: z.string().optional(),
    })),
  }),
  loader: glob({
    base: "./src/content/data/injurydata/tables",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

const actions = defineCollection({
  schema: z.object({
    datatype: z.literal("action"),
    title: z.string(),
    shortDescription: z.string(),
    // What kind of activity this is; shown as the card's tag.
    type: z.enum(["Activity", "Combat Maneuver", "Reaction"]),
    // Cost line, e.g. "2 Actions · Master · Phase 8".
    cost: z.string(),
    requirements: z.string().optional(),
    // For Reactions: what lets you take it.
    trigger: z.string().optional(),
    // Cards sort by this, then alphabetically. Use multiples of 10 so new
    // cards can slot in between (e.g. 25 between 20 and 30).
    sortOrder: z.number().optional(),
    tags: z.array(z.string()).optional(),
  }),
  loader: glob({
    base: "./src/content/data/actiondata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});


// Creature traits: written once, called by id from creature cards (Folio of Fiends).
// cardText is the line printed on a creature's card; the body holds the full rules.
// xp is the trait's experience percentage (e.g. 10 or -10), added to the
// creature's other percentages. effects are what the card calculates from.
const creatureTraits = defineCollection({
  schema: z.object({
    datatype: z.literal("creature-trait"),
    title: z.string(),
    cardText: z.string(),
    xp: z.number().default(0),
    // Which creatures may take it, in plain words.
    validFor: z.string().optional(),
    // Essence traits: every creature with one of these Essence keywords has the
    // trait automatically. It adds no XP. Don't list it on the creature.
    essences: z.array(z.enum(["Aeon", "Animus", "Cosmic", "Fey", "Construct", "Elemental", "Necros", "Umbra"])).optional(),
    effects: z
      .object({
        noPresenceGrit: z.boolean().optional(),
        speed: z.number().optional(),
        earliestPhase: z.number().optional(),
        resist: z.array(z.string()).optional(),
        immune: z.array(z.string()).optional(),
        conditionImmunities: z.array(reference("conditions")).optional(),
        moraleNA: z.boolean().optional(),
        heroic: z.boolean().optional(), // Health on the card counts Hit Points as well as Grit
      })
      .optional(),
    sortOrder: z.number().optional(),
    tags: z.array(z.string()).optional(),
  }),
  loader: glob({
    base: "./src/content/data/creaturetraitdata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

// Natural attacks shared by many creatures (Bite, Claw, Slam, Gore).
// The card adds the creature's Combat Bonus and attribute bonus, and sets the
// number of dice from its Combat Bonus, as for a weapon. Natural attacks always
// count as Familiar.
const creatureAttacks = defineCollection({
  schema: z.object({
    datatype: z.literal("creature-attack"),
    title: z.string(),
    kind: z.enum(["Melee", "Ranged"]),
    die: z.string().regex(/^d\d+$/),
    damageType: z.string(),
    speed: z.number(),
    reach: z.string().optional(),
    range: z.string().optional(),
    ability: z.enum(["Brawn", "Precision"]).default("Brawn"),
    actions: z.number().int().min(1).max(3).default(1), // how many Actions it costs
    // Short rider printed on the attack card, if any.
    cardText: z.string().optional(),
    sortOrder: z.number().optional(),
  }),
  loader: glob({
    base: "./src/content/data/creatureattackdata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});


// Creatures (Folio of Fiends). A creature file says what the creature is;
// <CreatureCard id="..."/> calculates the rest from the class tables, the
// Attributes page, and the weapon, armor, shield and trait data.
const attackNumberMods = {
  toHit: z.number().optional(), // added to the calculated to-hit
  die: z.string().regex(/^d\d+$/).optional(), // replaces the die type
  dice: z.number().optional(), // added to the number of dice
  damage: z.number().optional(), // added to the flat damage bonus
  ability: z.enum(["Brawn", "Precision"]).optional(), // overrides the attribute used
  name: z.string().optional(), // shown instead of the weapon or attack name
  note: z.string().optional(), // a short line printed on the attack card
  // Prints a line on the attack with a feature's Ambush damage worked in, e.g. { feature: Lesser Backstab, dice: 1d2 }.
  // A Treacherous weapon's own die goes up 1 step in that line.
  ambush: z.object({ feature: z.string(), dice: z.string().regex(/^\d+d\d+$/) }).optional(),
};
const creatureAttack = z.union([
  z.object({
    weapon: z.string(),
    rank: z.enum(["Familiar", "Proficient", "Skilled", "Expert", "Master", "Grand Master"]).optional(),
    ...attackNumberMods,
  }),
  z.object({ attack: reference("creatureAttacks"), ...attackNumberMods }),
  z.object({
    custom: z.object({
      title: z.string(),
      kind: z.enum(["Melee", "Ranged"]),
      cost: z.string(),
      toHit: z.number(),
      damage: z.string(),
      reach: z.string().optional(),
      range: z.string().optional(),
      text: z.string().optional(),
    }),
  }),
]);
const creatures = defineCollection({
  // Every field is optional here so a variant can list only what changes.
  // A creature file with "extends: goblin" starts from the goblin and replaces
  // what it lists: attributes merge score by score, lists (attacks, traits...)
  // replace the whole list, and a value of null removes it (e.g. shield: null).
  // The card checks that the finished creature has every required field.
  schema: z.object({
    datatype: z.literal("creature"),
    extends: z.string().optional(),
    title: z.string().optional(),
    level: z.number().int().min(1).optional(),
    size: z.enum(["Fine", "Diminutive", "Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan", "Colossal"]).optional(),
    // A class page id (fighter, magic-user...), a lesser class (footman, skulker,
    // hedge-wizard, hedge-priest), or beast, monster, commoner, journeyman.
    class: z.string().optional(),
    keywords: z.array(z.string()).optional(),
    attributes: z
      .object({
        brawn: z.number(), heartiness: z.number(), agility: z.number(), precision: z.number(),
        logic: z.number(), reason: z.number(), savvy: z.number(), presence: z.number(),
      })
      .partial()
      .optional(),
    speed: z.number().optional(),
    otherSpeeds: z.string().nullable().optional(), // e.g. "climb 20 ft"
    vision: z.string().optional(),
    languages: z.string().optional(),
    morale: z.union([z.number(), z.literal("N/A")]).nullable().optional(),
    armor: z.string().nullable().optional(), // armor id, e.g. munition-light-armor
    shield: z.string().nullable().optional(), // shield id, e.g. metal-medium-shield
    naturalArmor: z.number().nullable().optional(), // base AC instead of 8 when unarmored (hide, scales)
    acBonus: z.number().nullable().optional(),
    hpBonus: z.number().nullable().optional(), // e.g. Tough to Kill
    traits: z.array(reference("creatureTraits")).optional(),
    resist: z.array(z.string()).optional(),
    immune: z.array(z.string()).optional(),
    vulnerable: z.array(z.string()).optional(),
    attacks: z.array(creatureAttack).optional(),
    // Actions that aren't attacks, printed after the attacks under Actions.
    actions: z.array(z.object({ title: z.string(), cost: z.string(), text: z.string(), tag: z.string().default("Special") })).optional(),
    // Class features or one-off abilities printed under Traits.
    features: z.array(z.object({ title: z.string(), text: z.string(), tag: z.string().default("Class Feature") })).optional(),
    xpMod: z.number().optional(), // extra XP percentage
    numberAppearing: z.string().nullable().optional(),
    treasure: z.string().nullable().optional(),
    showGearValue: z.boolean().optional(),
    // Replace any calculated value outright.
    overrides: z
      .object({
        ac: z.number(), grit: z.number(), hp: z.number(), xp: z.number(), combat: z.number(), skill: z.number(),
      })
      .partial()
      .optional(),
  }),
  loader: glob({
    base: "./src/content/data/creaturedata",
    pattern: "**/*.mdx",
    generateId: preserveMdxId,
  }),
});

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        spellcasting: z.object({
          type: z.enum(["Theurgy", "Sorcery"]),
          method: z.enum(["Free-Hand", "Devotional"]),
        }).optional(),
        classSummary: z.object({
          role: z.string(),
          armor: z.string(),
        }).optional(),
      }),
    }),
  }),
  data,
  weaponFeatures,
  weaponProperties,
  weapons,
  armors,
  shields,
  items,
  keywordFeatures,
  conditions,
  afflictions,
  downtimeEvents,
  injuries,
  injuryTables,
  actions,
  creatureTraits,
  creatureAttacks,
  creatures,
};
