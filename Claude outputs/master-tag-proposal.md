# Proposal: The Master Tag

*Draft for approval, 2026-11-21. Nothing has been changed in the project yet.*

## The change in one line

"Master" stops being a kind of Action and becomes a **tag** on activities and Reactions. Cost lines read **2 Actions · Phase 2 · Master**. The term "Master Action" is retired; "Master Reaction" stays.

Why retire "Master Action" entirely: if it survives as the name of the once-per-round limit, every "1 Master Action" in the book still reads as a cost, which is the confusion we're fixing. Prose uses **Master activity** and **Master Reaction** instead.

---

## 1. New Combat chapter text

### Replaces `## Master Actions` (lines 390–396)

> ## Master Activities
>
> Some activities are tagged **Master**. These are the most impactful things you can do in a round. Attacking with a weapon and casting a spell are almost always Master activities.
>
> Each round, you can use only **one** activity or Reaction tagged Master. The tag does not change what an activity costs: a Master activity that costs 2 Actions spends 2 Actions, and afterward you can still spend your remaining Actions on other activities in later phases. A Master activity does not use your Reaction.
>
> If a Master activity is interrupted, fails, or otherwise has no effect, it still counts as your Master activity for the round.
>
> ### Reading an Activity
>
> Activities list their cost on a single line, giving the Actions spent, the earliest phase, and the Master tag if the activity has one:
>
> **2 Actions · Phase 2 · Master**
>
> Reactions list Reaction in place of an Action cost:
>
> **Reaction · Master**
>
> Features and spells written as prose say the same thing in words: "As a Master activity costing 2 Actions, starting in Phase 2, you can…"

### Replaces `### Master Reactions` (line 435)

> ### Master Reactions
>
> A Reaction tagged Master is a **Master Reaction**. It uses your Reaction and counts as your one Master use for the round: you cannot use it if you have already used a Master activity that round, and after using it you cannot use a Master activity later in the round. It does not spend any of your Actions unless its rules say otherwise.

### Other Combat lines

| Line | Current | Proposed |
|---|---|---|
| 38 | Some features may simply say they require an *Action* or *Master Action* without listing a phase. | Some features give an Action cost, with or without the Master tag, but no phase. |
| 299 | Throwing the axe spends 1 Action and uses his *Master Action* for the round… | Throwing the axe is a Master activity costing 1 Action. It is his one Master activity for the round, but he may still spend his remaining Actions in later phases. |
| 332 | Your Reaction, and the number of Master Actions you can perform, are unaffected. | Your Reaction and your one Master use per round are unaffected. |
| 334 | …they never grant additional Master Actions or Reactions. | …they never grant an additional Master use or Reaction. |
| 338 | While you are Faltering, each Master Action you perform costs 1 additional Action, so a Master Action that normally costs 3 Actions cannot be performed at all. … Most weapon attacks and spells are Master Actions… | While you are Faltering, each Master activity you perform costs 1 additional Action, so one that normally costs 3 Actions cannot be performed at all. … Most weapon attacks and spells are Master activities… |
| 340 | If another effect makes your Master Actions cost 1 fewer Action… | If another effect makes your Master activities cost 1 fewer Action… |
| 382 | There is no set phase list for actions and master actions. | There is no set phase list for activities. |
| 404 | Using a Master Action does not prevent you from using your Reaction later… | Using a Master activity does not prevent you from using your Reaction later… |
| 454 | A Combat Maneuver is a Master Action used to Grapple, Disarm, or Trip… | A Combat Maneuver is a Master activity used to Grapple, Disarm, or Trip… *(cost line to come with the action cards)* |

---

## 2. Spells

### Casting field format

`casting: 1 Master Action; Phase 4` → `casting: 1 Action · Phase 4 · Master`

I recommend keeping `casting` as one text field for now. The format is consistent enough to convert to separate fields later if you ever want symbols. The SpellCard fit check handles the slightly longer string.

| Spells | Current | Proposed |
|---|---|---|
| 64 spells + Remove Fear's `reverseCasting` | `1 Master Action; Phase 4` (or Phase 2/3) | `1 Action · Phase 4 · Master` |
| Counterspell, Greater Counterspell | `1 Master Reaction` | `Reaction · Master` |
| 7 cantrips (Candle Light, Flyting, Steadying Prayer, Whisper, Watchful Sign, Minor Healing, Weoca) | `1 Action; Phase 4` | `1 Action · Phase 4` — **see question 1** |
| Song of Courage | `3 Actions; Phase 2` | `3 Actions · Phase 2` or `· Master` — **see question 2** |
| Magic Missile, Marvelous Magic Missile Storm | `Special; see spell description` | `1 Action · Phase 4 · Master`, so the casting is clear; the description keeps the bolt-launching rules |
| Set Bone, Predict Weather, Find Steed, Augury, Magic Strike, Conjure Magic Arrow, Running Reload, Sacred Smite | rituals, minutes, Weapon, Special | unchanged |

### Spell text

| File | Current | Proposed |
|---|---|---|
| Spellcasting, line 74 | Casting a spell is normally a Master Action. See the combat chapter for rules governing Actions, Master Actions, Phases, and Channeling. | Casting a spell is normally a Master activity. See Chapter 08: Combat for Actions, the Master tag, Phases, and Channeling. |
| Spellcasting, line 224 | …the countered caster's Actions and Master Action for the round are spent. | …the countered caster's Actions and Master activity for the round are spent. |
| Magic Missile, Marvelous Storm | To cast this spell, spend 1 Master Action beginning on Phase 4. | When you cast this spell, you conjure… *(the cost moves to the casting field)* |
| Command | …including at least one Master Action. | …including at least one Master activity. |
| Haste, Mass Haste: Extra Action | This never grants additional Master Actions or Reactions. | This never grants an additional Master use or Reaction. |
| Haste, Mass Haste: Effortless | Its Master Actions cost 1 fewer Action… | Its Master activities cost 1 fewer Action… |
| Slow, Mass Slow: Faltering | Its Master Actions cost 1 additional Action… | Its Master activities cost 1 additional Action… |

---

## 3. Classes and features

| File | Current | Proposed |
|---|---|---|
| Cleric, Paladin: Turn Undead | **Turn Undead** requires **1 Master Action** and may be performed beginning in **Phase 1**. | Cost line under the heading: **1 Action · Phase 1 · Master** |
| Druid: Contemplation of the Illuminated | …if you spend 1 Master Action gazing at a target… | …as a Master activity costing 1 Action, you can gaze at a target… *(also fixes "it's true form", "it being affected")* |
| Ranger, Ulfhednar: Surprise feature | …the one Action you are allowed that round can be a Master Action. | …the one Action you are allowed that round can be spent on a Master activity. |
| Berserkir, Jofurr, Ulfhednar trances; Skald's Stirring the Blood | As an activity costing 2 Actions, starting in Phase 2… | Cost line: **2 Actions · Phase 2** (or **· Master**) — **see question 3** |

---

## 4. Conditions, afflictions and items

| File | Current | Proposed |
|---|---|---|
| Surprised: Flat-Footed | You cannot React, and you cannot take Master Actions. | You cannot React or use Master activities. |
| Entangled, Ghoul's Touch: Faltering | Your Master Actions cost 1 additional Action… | Your Master activities cost 1 additional Action… |
| Prone: Standing Up | …you can rise carefully as a Master Action costing 1 Action… | …you can rise carefully as a Master activity costing 1 Action… *(already the right shape)* |
| Flask of Oil | A creature can use a Master Action to wipe the oil… | A creature can wipe the oil from itself or an adjacent creature as a Master activity costing 1 Action. |
| Aspergillum (2 places) | As a Master Action in Miscellaneous Phase (4)… | As a Master activity costing 1 Action, starting in Phase 4… *(also drops the old phase names; the Dexterity save problem stays on the known-issues list)* |

## 5. Technical manual

`05-adding-spells.mdx`: update the example spell's text and the `casting` row of the field table to `"1 Action · Phase 3 · Master"`, and add a line explaining the format.

---

## Questions for you

1. **Cantrips.** Seven cantrips cost 1 Action with no Master tag, while Spellcasting says casting is "normally" Master. As written, you could cast Minor Healing and attack in the same round. Is that intended (cantrips as minor utility), or should they be Master?
2. **Song of Courage** (3 Actions, Phase 2). Master or not? A 3-Action Master spell can't be cast at all while Faltering.
3. **Trances** (Berserker Fury, Pack Fury, Svinfylking, Stirring the Blood). Not Master as written, so you can enter a trance and attack in the same round. Intended?
4. **Produce Flame.** Directing the flame is "an Action," so not Master. That's 3d8 fire damage (with a save) that doesn't use your Master activity, and you can still attack in the same round. I think this one should be Master, or the damage should come down.
5. **Separator.** Is the middle dot ( · ) fine everywhere, including frontmatter? It's what Struggle Forward already uses.

## Out of scope, noticed while auditing

- Flask of Oil still uses "Vulnerable 5 (Fire)", which is old notation and conflicts with the current resistance/vulnerability rules.
