import { buildSimpleTopic, detectConcept } from '../cards/concepts'
import { includesAnyTerm, normalizeHeadline } from '../cards/text'
import { SUPPORTED_PROMPT_TYPES } from './briefingSchema'
import { detectStoryHook } from './storyHooks'

function getPromptRouting(story) {
  const conceptKey = detectConcept(story.title || '')
  const hook = detectStoryHook(story, conceptKey)

  if (!conceptKey) {
    return {
      conceptKey: null,
      hook,
      discussionMode: hook.discussionMode || 'general',
      focus: normalizeHeadline(story.title || '').toLowerCase(),
    }
  }

  return {
    conceptKey,
    hook,
    discussionMode: hook.discussionMode || 'general',
    focus: hook.focus || buildSimpleTopic(story, conceptKey).toLowerCase(),
  }
}

function getFocusLabel(focus) {
  return focus.replace(/^(a|an|the)\s+/i, '')
}

function getDeterministicIndex(seedText, length) {
  const seed = String(seedText || '')
  const value = Array.from(seed).reduce((total, character) => {
    return (total * 31 + character.charCodeAt(0)) % 2147483647
  }, 7)

  return length ? value % length : 0
}

function getDiscussionEnergy(story, focus, hook) {
  if (hook?.energy) {
    return hook.energy
  }

  const text = `${story.title || ''} ${story.source || ''} ${focus}`.toLowerCase()

  if (includesAnyTerm(text, ['ai', 'fair', 'choice', 'tradeoff', 'robot'])) {
    return 'debate'
  }

  if (includesAnyTerm(text, ['plastic', 'cleanup', 'solution', 'shade', 'route', 'garden', 'pollinator'])) {
    return 'practical'
  }

  if (includesAnyTerm(text, ['mars', 'planet', 'space', 'telescope'])) {
    return 'curious'
  }

  if (includesAnyTerm(text, ['school', 'community', 'focus', 'habit'])) {
    return 'community'
  }

  return 'general'
}

function buildReasoningPrompt(focus, mode, discussionMode, seed) {
  const label = getFocusLabel(focus)

  if (discussionMode === 'observation' && includesAnyTerm(label, ['snake', 'snakes', 'limbs'])) {
    const variants = mode === '3-5'
      ? [
          `Why might people be so interested in how snakes climb without limbs?`,
          `Why might how snakes climb without limbs seem surprising to people?`,
        ]
      : [
          `Why might how snakes climb without limbs matter to people designing new tools?`,
          `Why might people keep studying how snakes climb without limbs?`,
        ]
    return variants[getDeterministicIndex(`${seed}-reasoning`, variants.length)]
  }

  if (discussionMode === 'exploratory' && includesAnyTerm(label, ['mars'])) {
    const variants = mode === '3-5'
      ? [
          `Why might people care so much about exploring mars?`,
          `Why might exploring mars keep people's attention?`,
        ]
      : [
          `Why might exploring mars matter beyond space science?`,
          `Why might people keep investing in exploring mars?`,
        ]
    return variants[getDeterministicIndex(`${seed}-reasoning`, variants.length)]
  }

  const variantsByMode = {
    '3-5': {
      curious: [
        `Why might people care about ${label}?`,
        `Why might ${label} catch people's attention?`,
      ],
      observation: [
        `Why might people want to understand ${label} better?`,
        `Why might ${label} stand out to careful observers?`,
      ],
      practical: [
        `Why might ${label} matter in real life?`,
        `Why might people care about ${label}?`,
      ],
      reflective: [
        `Why might ${label} matter in everyday routines?`,
        `Why might people notice ${label} more over time?`,
      ],
      imaginative: [
        `Why might ${label} make people imagine new possibilities?`,
        `Why might ${label} feel worth improving or redesigning?`,
      ],
      exploratory: [
        `Why might people want to keep exploring ${label}?`,
        `Why might ${label} keep pulling people forward?`,
      ],
      community: [
        `Why might ${label} matter to a community?`,
        `Why might people nearby care about ${label}?`,
      ],
      debate: [
        `Why might people disagree about ${label}?`,
        `Why might ${label} matter enough to debate?`,
      ],
      general: [
        `Why might people care about ${label}?`,
        `Why might ${label} matter over time?`,
      ],
    },
    '6-8': {
      curious: [
        `Why might ${label} matter over time?`,
        `Why could ${label} become more important later on?`,
      ],
      observation: [
        `Why might people want to understand ${label} more clearly?`,
        `Why might ${label} be worth studying closely?`,
      ],
      practical: [
        `Why might ${label} matter in everyday life?`,
        `Why might ${label} matter once people start using it more often?`,
      ],
      reflective: [
        `Why might ${label} matter in daily routines people barely notice?`,
        `Why might people start noticing ${label} more over time?`,
      ],
      imaginative: [
        `Why might ${label} lead people to imagine better designs?`,
        `Why might ${label} feel worth rethinking from the ground up?`,
      ],
      exploratory: [
        `Why might people keep exploring ${label}?`,
        `Why might ${label} matter long before we know the full answer?`,
      ],
      community: [
        `Why might ${label} matter in a local community?`,
        `Why could ${label} matter to people nearby?`,
      ],
      debate: [
        `Why might ${label} matter enough for people to argue about it?`,
        `Why might people see ${label} in very different ways?`,
      ],
      general: [
        `Why might ${label} matter over time?`,
        `Why could ${label} end up mattering more than it first seems?`,
      ],
    },
  }

  const variants =
    variantsByMode[mode]?.[discussionMode] || variantsByMode[mode]?.general || []
  return variants[getDeterministicIndex(`${seed}-reasoning`, variants.length)]
}

function buildPredictionPrompt(focus, mode, discussionMode, seed) {
  const label = getFocusLabel(focus)

  if (discussionMode === 'observation' && includesAnyTerm(label, ['snake', 'snakes', 'limbs'])) {
    const variants = mode === '3-5'
      ? [
          `What might people try next after learning more about how snakes climb?`,
          `What might scientists study next about how snakes move?`,
        ]
      : [
          `What could people try next after learning more about how snakes climb without limbs?`,
          `What might engineers or scientists test next after studying how snakes climb?`,
        ]
    return variants[getDeterministicIndex(`${seed}-prediction`, variants.length)]
  }

  if (discussionMode === 'practical' && includesAnyTerm(label, ['route', 'shade', 'safer'])) {
    const variants = mode === '3-5'
      ? [
          `What might happen next if more places try fixes like this?`,
          `What could change next if a neighborhood adds more shade like this?`,
        ]
      : [
          `What might happen next if more neighborhoods try solutions like this?`,
          `What could change next if local leaders keep improving routes like this?`,
        ]
    return variants[getDeterministicIndex(`${seed}-prediction`, variants.length)]
  }

  const variantsByMode = {
    '3-5': {
      curious: [
        `What might happen next as ${label} keeps changing?`,
        `What could happen next as ${label} keeps changing?`,
      ],
      observation: [
        `What might people notice next as they keep studying ${label}?`,
        `What could scientists learn next by watching ${label} more closely?`,
      ],
      practical: [
        `What might happen next if people keep using ${label} in the same way?`,
        `What might change next if ${label} keeps spreading?`,
      ],
      reflective: [
        `What might change next if people pay closer attention to ${label}?`,
        `What could happen next if routines like ${label} keep spreading?`,
      ],
      imaginative: [
        `What might people create next after working with ${label}?`,
        `What could change next if someone redesigns ${label}?`,
      ],
      exploratory: [
        `What might happen next as people keep exploring ${label}?`,
        `What could the next step be once people learn more about ${label}?`,
      ],
      community: [
        `What might happen next if more places try ${label}?`,
        `What could change next if a community keeps using ${label}?`,
      ],
      debate: [
        `What might happen next if people cannot agree about ${label}?`,
        `What could happen next if more people start questioning ${label}?`,
      ],
      general: [
        `What might happen next if ${label} keeps moving in the same direction?`,
        `What could happen next if ${label} keeps moving in the same direction?`,
      ],
    },
    '6-8': {
      curious: [
        `What might happen next as people learn more about ${label}?`,
        `What could happen next as people learn more about ${label}?`,
      ],
      observation: [
        `What might people notice next if they keep studying ${label} closely?`,
        `What could scientists learn next by looking more carefully at ${label}?`,
      ],
      practical: [
        `What might happen next if people keep using ${label} in the same way?`,
        `What could change next if ${label} keeps showing up in daily life?`,
      ],
      reflective: [
        `What might change next if more people pay attention to ${label}?`,
        `What could happen next if routines like ${label} keep shaping daily life?`,
      ],
      imaginative: [
        `What might people design next after working with ${label}?`,
        `What could change next if someone rethinks ${label} from the start?`,
      ],
      exploratory: [
        `What might happen next as people keep exploring ${label}?`,
        `What could the next step be once people know more about ${label}?`,
      ],
      community: [
        `What might happen next if more communities try ${label}?`,
        `What could change next if people nearby keep using ${label}?`,
      ],
      debate: [
        `What might happen next if people stay divided about ${label}?`,
        `What could happen next if more people push back on ${label}?`,
      ],
      general: [
        `What might happen next if people keep using ${label} in the same way?`,
        `What could happen next if people keep using ${label} in the same way?`,
      ],
    },
  }

  const variants =
    variantsByMode[mode]?.[discussionMode] || variantsByMode[mode]?.general || []
  return variants[getDeterministicIndex(`${seed}-prediction`, variants.length)]
}

function buildInterpretationPrompt(focus, mode, discussionMode, seed) {
  const label = getFocusLabel(focus)

  if (discussionMode === 'observation' && includesAnyTerm(label, ['snake', 'snakes', 'limbs'])) {
    const variants = mode === '3-5'
      ? [
          `What does this story show about how animals can solve tricky movement problems?`,
          `What does this story show about how nature works in unexpected ways?`,
        ]
      : [
          `What does this story suggest about what people can learn from animal movement?`,
          `What does this story show about why unusual animal movement can matter beyond nature?`,
        ]
    return variants[getDeterministicIndex(`${seed}-interpretation`, variants.length)]
  }

  if (discussionMode === 'practical' && includesAnyTerm(label, ['route', 'shade', 'safer'])) {
    const variants = mode === '3-5'
      ? [
          `What does this story show about how people solve everyday problems nearby?`,
          `What does this story show about how design can make daily life safer?`,
        ]
      : [
          `What does this story suggest about what communities notice first when heat affects daily routines?`,
          `What does this story show about how local design choices can shape everyday life?`,
        ]
    return variants[getDeterministicIndex(`${seed}-interpretation`, variants.length)]
  }

  const variantsByMode = {
    '3-5': {
      curious: [
        `What does this story show about how people learn from ${label}?`,
        `What does this story show about how people respond to ${label}?`,
      ],
      observation: [
        `What does this story show about what people notice when they look closely at ${label}?`,
        `What does this story show about how careful observation changes understanding?`,
      ],
      practical: [
        `What does this story show about the choices people make around ${label}?`,
        `What does this story show about how people respond when ${label} affects daily life?`,
      ],
      reflective: [
        `What does this story show about habits people may not notice right away?`,
        `What does this story show about how daily routines shape behavior?`,
      ],
      imaginative: [
        `What does this story show about how people turn ideas into new designs?`,
        `What does this story show about how imagination can shape a practical idea?`,
      ],
      exploratory: [
        `What does this story show about why people keep exploring ${label}?`,
        `What does this story show about how exploration can raise new questions?`,
      ],
      community: [
        `What does this story show about how people care for shared spaces?`,
        `What does this story show about how people respond to local problems like ${label}?`,
      ],
      debate: [
        `What does this story show about why people see ${label} differently?`,
        `What does this story show about the tradeoffs people notice in ${label}?`,
      ],
      general: [
        `What does this story show about how people respond to ${label}?`,
        `What does this story show about the choices people make around ${label}?`,
      ],
    },
    '6-8': {
      curious: [
        `What does this story suggest about how people learn from ${label}?`,
        `What does this story show about how people respond to new information about ${label}?`,
      ],
      observation: [
        `What does this story suggest about what people learn by observing ${label} closely?`,
        `What does this story show about how close observation can change understanding?`,
      ],
      practical: [
        `What does this story show about how people make choices around ${label}?`,
        `What does this story suggest about what people value when ${label} affects daily life?`,
      ],
      reflective: [
        `What does this story suggest about routines people may not notice at first?`,
        `What does this story show about how everyday habits shape bigger patterns?`,
      ],
      imaginative: [
        `What does this story suggest about how people turn ideas into workable designs?`,
        `What does this story show about what imagination can add to a practical problem?`,
      ],
      exploratory: [
        `What does this story suggest about why people keep exploring ${label}?`,
        `What does this story show about how exploration keeps opening new questions?`,
      ],
      community: [
        `What does this story show about how communities respond to problems like ${label}?`,
        `What does this story suggest about what people notice first in shared spaces?`,
      ],
      debate: [
        `What does this story show about why people may disagree about ${label}?`,
        `What does this story suggest about the tradeoffs built into ${label}?`,
      ],
      general: [
        `What does this story show about how people make choices around ${label}?`,
        `What does this story suggest about how people respond to ${label}?`,
      ],
    },
  }

  const variants =
    variantsByMode[mode]?.[discussionMode] || variantsByMode[mode]?.general || []
  return variants[getDeterministicIndex(`${seed}-interpretation`, variants.length)]
}

function buildConnectionPrompt(focus, mode, discussionMode, seed) {
  const label = getFocusLabel(focus)

  if (discussionMode === 'observation' && includesAnyTerm(label, ['snake', 'snakes', 'limbs'])) {
    const variants = mode === '3-5'
      ? [
          `Where might students notice animals solving tricky movement problems in nature?`,
          `Where could students spot body designs that help animals move in unusual ways?`,
        ]
      : [
          `Where might people notice designs inspired by nature in everyday life?`,
          `Where could people run into a problem where movement matters as much as it does here?`,
        ]
    return variants[getDeterministicIndex(`${seed}-connection`, variants.length)]
  }

  const variantsByMode = {
    '3-5': {
      curious: [
        `Where might students notice something like ${label} in real life?`,
        `Where could students spot something like ${label} outside school?`,
      ],
      observation: [
        `Where might students notice something worth watching closely, like ${label}?`,
        `Where could students spot unusual movement or patterns like ${label}?`,
      ],
      practical: [
        `Where might students notice something like ${label} in daily life or in their own community?`,
        `Where could students see ${label} show up in a practical way?`,
      ],
      reflective: [
        `Where might students notice routines like ${label} in everyday life?`,
        `Where could students spot patterns like ${label} during a normal day?`,
      ],
      imaginative: [
        `Where might students notice a design idea like ${label} in real life?`,
        `Where could students imagine improving something by using ${label}?`,
      ],
      exploratory: [
        `Where might students notice questions like ${label} in science or discovery?`,
        `Where could students picture exploration challenges like ${label}?`,
      ],
      community: [
        `Where might students see something like ${label} nearby?`,
        `Where could students notice ${label} in their own community?`,
      ],
      debate: [
        `Where might students see people making different choices about ${label}?`,
        `Where could students notice disagreement about something like ${label}?`,
      ],
      general: [
        `Where might students notice something like ${label} in daily life?`,
        `Where could students spot something like ${label} nearby?`,
      ],
    },
    '6-8': {
      curious: [
        `Where might people notice something like ${label} outside school or in their own community?`,
        `Where could people run into something like ${label} in real life?`,
      ],
      observation: [
        `Where might people notice patterns or movement like ${label} in real life?`,
        `Where could people spot something worth observing more closely, like ${label}?`,
      ],
      practical: [
        `Where might people notice something like ${label} outside school or in their own community?`,
        `Where could ${label} show up in an everyday setting?`,
      ],
      reflective: [
        `Where might people notice routines or patterns like ${label} in daily life?`,
        `Where could people see something like ${label} shaping an ordinary day?`,
      ],
      imaginative: [
        `Where might people notice designs or inventions shaped by ideas like ${label}?`,
        `Where could people imagine using something like ${label} in a new way?`,
      ],
      exploratory: [
        `Where might people notice exploration challenges like ${label} beyond this story?`,
        `Where could people run into questions similar to ${label} in real life?`,
      ],
      community: [
        `Where might people notice something like ${label} nearby?`,
        `Where could a community run into a problem like ${label}?`,
      ],
      debate: [
        `Where might people notice competing views about ${label}?`,
        `Where could people run into tradeoffs like the ones in ${label}?`,
      ],
      general: [
        `Where might people notice something like ${label} outside school or in their own community?`,
        `Where could people see ${label} show up in real life?`,
      ],
    },
  }

  const variants =
    variantsByMode[mode]?.[discussionMode] || variantsByMode[mode]?.general || []
  return variants[getDeterministicIndex(`${seed}-connection`, variants.length)]
}

function buildImaginationPrompt(focus, mode, discussionMode, seed) {
  const label = getFocusLabel(focus)

  if (discussionMode === 'observation' && includesAnyTerm(label, ['snake', 'snakes', 'limbs'])) {
    const variants = mode === '3-5'
      ? [
          `What would you build if you borrowed an idea from how snakes climb?`,
          `If you copied one part of how snakes move, what would you try making?`,
        ]
      : [
          `What would you design if you borrowed an idea from how snakes climb without limbs?`,
          `If engineers copied one part of how snakes move, what might they build?`,
        ]
    return variants[getDeterministicIndex(`${seed}-imagination`, variants.length)]
  }

  const variantsByMode = {
    '3-5': {
      curious: [
        `If you could change one part of ${label}, what would you try?`,
        `What would you improve about ${label} first?`,
      ],
      observation: [
        `If you could study one part of ${label} more closely, what would you watch first?`,
        `What would you want to look at more carefully about ${label}?`,
      ],
      practical: [
        `What would you change or improve about ${label} to make it work better for people?`,
        `If you could fix one part of ${label}, what would you change?`,
      ],
      reflective: [
        `What would you change about ${label} if you wanted daily life to go more smoothly?`,
        `If you could improve one routine connected to ${label}, what would you try first?`,
      ],
      imaginative: [
        `What would you create if you used ${label} as your starting idea?`,
        `If you could redesign ${label}, what new version would you try?`,
      ],
      exploratory: [
        `If you were leading the next step in ${label}, what would you want to explore?`,
        `What would you want to find out next about ${label}?`,
      ],
      community: [
        `What would you change about ${label} to help people nearby?`,
        `If your community could improve ${label}, what should come first?`,
      ],
      debate: [
        `If you could redesign ${label}, what would you change first?`,
        `What would you improve about ${label} if you wanted fewer tradeoffs?`,
      ],
      general: [
        `What would you change or improve about ${label}?`,
        `If you could redesign ${label}, what would you change first?`,
      ],
    },
    '6-8': {
      curious: [
        `If you could redesign ${label}, what would you change first?`,
        `What would you improve about ${label} if you wanted to learn even more from it?`,
      ],
      observation: [
        `If you could observe one part of ${label} more closely, what would you focus on?`,
        `What would you want to study more carefully about ${label}?`,
      ],
      practical: [
        `What would you change or improve about ${label} if you could redesign it from the start?`,
        `If ${label} had to work better for people, what would you change first?`,
      ],
      reflective: [
        `What would you change about ${label} if you wanted daily routines to work better?`,
        `If people could rethink one routine tied to ${label}, what should change first?`,
      ],
      imaginative: [
        `What would you design if you used ${label} as your starting point?`,
        `If you could turn ${label} into a new idea, what would you make?`,
      ],
      exploratory: [
        `If you were planning the next step in ${label}, what would you explore first?`,
        `What would you want to investigate next about ${label}?`,
      ],
      community: [
        `What would you change about ${label} if you wanted it to work better in a community?`,
        `If people nearby could improve ${label}, what should they change first?`,
      ],
      debate: [
        `What would you change about ${label} if you wanted fewer tradeoffs?`,
        `If you could redesign ${label}, what would you improve before more people used it?`,
      ],
      general: [
        `What would you change or improve about ${label} if you could redesign it from the start?`,
        `If you could make ${label} work better, what would you change first?`,
      ],
    },
  }

  const variants =
    variantsByMode[mode]?.[discussionMode] || variantsByMode[mode]?.general || []
  return variants[getDeterministicIndex(`${seed}-imagination`, variants.length)]
}

const promptBuilders = {
  reasoning: buildReasoningPrompt,
  prediction: buildPredictionPrompt,
  interpretation: buildInterpretationPrompt,
  connection: buildConnectionPrompt,
  imagination: buildImaginationPrompt,
}

export function generateDiscussionPrompts(story, mode = '6-8') {
  const { hook, focus, discussionMode } = getPromptRouting(story)
  const seed = `${story.source || ''}-${story.title || focus}`

  return SUPPORTED_PROMPT_TYPES.map((type) => ({
    type,
    prompt: promptBuilders[type](focus, mode, discussionMode, seed),
  }))
}
