import fs from 'node:fs';
import path from 'node:path';

// Data-driven cards that support the toc attribute. Each entry maps a card
// component and its list component to the folder holding their data files.
const DATA_CARDS = {
  conditions: {
    dir: path.resolve(process.cwd(), 'src/content/data/conditiondata'),
    card: 'ConditionCard',
    list: 'ConditionList',
  },
  afflictions: {
    dir: path.resolve(process.cwd(), 'src/content/data/afflictiondata'),
    card: 'AfflictionCard',
    list: 'AfflictionList',
  },
  downtimeEvents: {
    dir: path.resolve(process.cwd(), 'src/content/data/downtimedata'),
    card: 'DowntimeEventCard',
    list: 'DowntimeEventList',
  },
  injuries: {
    dir: path.resolve(process.cwd(), 'src/content/data/injurydata/injuries'),
    card: 'InjuryCard',
    list: 'InjuryList',
  },
  actions: {
    dir: path.resolve(process.cwd(), 'src/content/data/actiondata'),
    card: 'ActionCard',
    list: 'ActionList',
  },
};

// Creature cards (Folio of Fiends) always get a table-of-contents entry, no
// toc attribute needed, so every foe on a family page shows in the right sidebar.
const CREATURE_DIR = path.resolve(process.cwd(), 'src/content/data/creaturedata');

function expandCreatureCard(child) {
  const id = getStringAttribute(child, 'id');
  if (!id) return undefined;
  const file = path.join(CREATURE_DIR, `${id}.mdx`);
  if (!fs.existsSync(file)) return undefined;
  // Follow "extends" for a title and level the variant doesn't set itself.
  let fileTitle, fileLevel, current = id;
  for (let hops = 0; current && hops < 10; hops += 1) {
    const f = path.join(CREATURE_DIR, `${current}.mdx`);
    if (!fs.existsSync(f)) break;
    const fm = fs.readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    fileTitle ??= fm.match(/^title:\s*["']?(.*?)["']?\s*$/m)?.[1];
    const lv = fm.match(/^level:\s*(\d+)/m)?.[1];
    if (fileLevel === undefined && lv) fileLevel = Number(lv);
    current = fm.match(/^extends:\s*["']?(.*?)["']?\s*$/m)?.[1];
  }
  fileTitle ??= id;
  fileLevel ??= 1;
  const title = getStringAttribute(child, 'title') ?? fileTitle;
  const isVariant = Boolean(getAttribute(child, 'level') || getAttribute(child, 'class') || getAttribute(child, 'title'));
  const level = getPositiveIntegerAttribute(child, 'level', fileLevel);
  const anchorId = isVariant ? `${id}-${level}` : id;
  child.attributes = child.attributes.filter((a) => a.name !== 'anchor' && a.name !== 'toc');
  child.attributes.push(stringAttribute('anchor', 'false'));
  return [tocHeading(title, getNumericAttribute(child, 'tocDepth', 2), anchorId), child];
}

function dataCardFor(name) {
  return Object.values(DATA_CARDS).find((config) => config.card === name || config.list === name);
}

// Reads title and tags from each data file's frontmatter. Read fresh on every
// page so edits to the data show up without restarting the dev server.
function readEntries(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => {
      const id = file.replace(/\.mdx$/, '');
      const text = fs.readFileSync(path.join(dir, file), 'utf8');
      const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
      const title = frontmatter.match(/^title:\s*["']?(.*?)["']?\s*$/m)?.[1] ?? id;
      const tagBlock = frontmatter.match(/^tags:\s*\n((?:\s+-\s*.*\n?)*)/m)?.[1] ?? '';
      const tags = [...tagBlock.matchAll(/-\s*["']?(.*?)["']?\s*$/gm)].map((m) => m[1]);
      return { id, title, tags };
    });
}

function tocHeading(title, depth, id) {
  return {
    type: 'heading',
    depth,
    children: [{ type: 'text', value: title }],
    data: {
      hProperties: {
        className: ['gameplay-card-toc-heading'],
        ...(id ? { id } : {}),
      },
    },
  };
}

function stringAttribute(name, value) {
  return { type: 'mdxJsxAttribute', name, value };
}

// <ConditionCard id="x" toc /> gets a hidden heading whose id is the entry id,
// so Link anchors still work. The card itself then skips its own anchor.
function expandDataCard(child, entries, prefix = '') {
  const id = getStringAttribute(child, 'id');
  const condition = entries.find((entry) => entry.id === id);
  if (!condition) return undefined;
  const depth = getNumericAttribute(child, 'tocDepth', 3);
  child.attributes = child.attributes.filter((a) => a.name !== 'anchor' && a.name !== 'toc');
  child.attributes.push(stringAttribute('anchor', 'false'));
  return [tocHeading(condition.title, depth, prefix + condition.id), child];
}

// <ConditionList toc /> becomes one hidden heading plus one single-entry
// list per entry, so each entry appears in the table of contents.
function expandDataList(child, all, prefix = '') {
  const tag = getStringAttribute(child, 'tag');
  const kind = getStringAttribute(child, 'kind');
  const depth = getNumericAttribute(child, 'tocDepth', 3);
  const entries = all
    .filter((entry) => !tag || entry.tags.includes(tag))
    .sort((a, b) => a.title.localeCompare(b.title));
  if (entries.length === 0) return undefined;
  return entries.flatMap((entry) => [
    tocHeading(entry.title, depth, prefix + entry.id),
    {
      type: 'mdxJsxFlowElement',
      name: child.name,
      attributes: [
        stringAttribute('id', entry.id),
        stringAttribute('anchor', 'false'),
        ...(kind ? [stringAttribute('kind', kind)] : []),
      ],
      children: [],
    },
  ]);
}

function getAttribute(node, name) {
  return node.attributes?.find((attribute) => attribute.type === 'mdxJsxAttribute' && attribute.name === name);
}

function getStringAttribute(node, name) {
  const attribute = getAttribute(node, name);
  return typeof attribute?.value === 'string' ? attribute.value : undefined;
}

function hasTruthyAttribute(node, name) {
  const attribute = getAttribute(node, name);
  if (!attribute) return false;
  if (attribute.value === null || attribute.value === undefined) return true;
  if (typeof attribute.value === 'string') return attribute.value !== 'false';
  if (attribute.value.type === 'mdxJsxAttributeValueExpression') {
    return attribute.value.value !== 'false';
  }
  return true;
}

function getNumericAttribute(node, name, fallback) {
  const attribute = getAttribute(node, name);
  if (!attribute) return fallback;

  const rawValue =
    typeof attribute.value === 'string'
      ? attribute.value
      : attribute.value?.type === 'mdxJsxAttributeValueExpression'
        ? attribute.value.value
        : undefined;

  const value = Number(rawValue);
  return Number.isInteger(value) && value >= 2 && value <= 4 ? value : fallback;
}

function getPositiveIntegerAttribute(node, name, fallback) {
  const attribute = getAttribute(node, name);
  if (!attribute) return fallback;

  const rawValue =
    typeof attribute.value === 'string'
      ? attribute.value
      : attribute.value?.type === 'mdxJsxAttributeValueExpression'
        ? attribute.value.value
        : undefined;

  const value = Number(rawValue);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

function ordinal(value) {
  const remainder = value % 100;
  if (remainder >= 11 && remainder <= 13) return `${value}th`;

  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

const reusableTocDetails = {
  KeywordFeatureCard: { title: 'Keyword Feature', level: 4, levelAttribute: 'level' },
  OrderFeatureCard: { title: 'Order', level: 1, levelAttribute: 'level' },
  Establishment: { title: 'Establishment', level: 10 },
};

function getTocTitle(child) {
  if (child.name === 'GameplayCard') {
    const title = getStringAttribute(child, 'title');
    const subeyebrow = getStringAttribute(child, 'subeyebrow');
    const levelMatch = subeyebrow?.match(/^\s*(\d+)(st|nd|rd|th)\s+level\b/i);

    if (title && levelMatch) {
      const level = `${levelMatch[1]}${levelMatch[2].toLowerCase()} Level`;
      return `${level}: ${title}`;
    }

    return title;
  }

  const explicitTitle = getStringAttribute(child, 'tocTitle') ?? getStringAttribute(child, 'title');
  if (explicitTitle) return explicitTitle;

  const reusableDetails = reusableTocDetails[child.name];
  if (!reusableDetails) return undefined;

  const level = reusableDetails.levelAttribute
    ? getPositiveIntegerAttribute(child, reusableDetails.levelAttribute, reusableDetails.level)
    : reusableDetails.level;

  return `${ordinal(level)} Level: ${reusableDetails.title}`;
}

function visitChildren(parent) {
  if (!Array.isArray(parent.children)) return;

  for (let index = 0; index < parent.children.length; index += 1) {
    const child = parent.children[index];

    if (child.type === 'mdxJsxFlowElement' && child.name === 'CreatureCard' && getStringAttribute(child, 'toc') !== 'false') {
      const replacement = expandCreatureCard(child);
      if (replacement) {
        parent.children.splice(index, 1, ...replacement);
        index += replacement.length - 1;
        continue;
      }
    }

    const dataCard = child.type === 'mdxJsxFlowElement' ? dataCardFor(child.name) : undefined;
    if (dataCard && hasTruthyAttribute(child, 'toc')) {
      const entries = readEntries(dataCard.dir);
      const prefix = '';
      const replacement =
        child.name === dataCard.card
          ? expandDataCard(child, entries, prefix)
          : expandDataList(child, entries, prefix);
      if (replacement) {
        parent.children.splice(index, 1, ...replacement);
        index += replacement.length - 1;
        continue;
      }
    }

    if (child.type === 'mdxJsxFlowElement' && hasTruthyAttribute(child, 'toc')) {
      const title = getTocTitle(child);

      if (title) {
        parent.children.splice(index, 0, {
          type: 'heading',
          depth: getNumericAttribute(child, 'tocDepth', 3),
          children: [{ type: 'text', value: title }],
          data: {
            hProperties: {
              className: ['gameplay-card-toc-heading'],
            },
          },
        });
        index += 1;
      }
    }

    visitChildren(child);
  }
}

export default function remarkGameplayCardToc() {
  return (tree) => {
    visitChildren(tree);
  };
}
