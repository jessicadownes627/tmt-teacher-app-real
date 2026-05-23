import { buildSimpleTopic, detectConcept, getTopicType } from '../cards/concepts'
import { getCurriculumMatch } from '../cards/curriculum'
import { includesAnyTerm, normalizeHeadline } from '../cards/text'
import { createBriefingSkeleton } from './briefingSchema'
import { generateDiscussionPrompts } from './generateDiscussionPrompts'
import { detectStoryHook } from './storyHooks'
import {
  assertValidBriefing,
  getBriefingQualityWarnings,
} from './validation'

const conceptVocabulary = {
  'space discovery': [
    {
      term: 'mission',
      studentFriendlyDefinition: 'a planned job or goal people work on together',
      whyItMatters: 'It helps students explain what people are trying to do.',
    },
    {
      term: 'telescope',
      studentFriendlyDefinition: 'a tool people use to look at faraway things in space',
      whyItMatters: 'It gives students language for how discoveries happen.',
    },
  ],
  'animal behavior': [
    {
      term: 'habitat',
      studentFriendlyDefinition: 'the place where an animal lives and finds what it needs',
      whyItMatters: 'It helps students connect the story to real places.',
    },
    {
      term: 'behavior',
      studentFriendlyDefinition: 'the way a person or animal acts',
      whyItMatters: 'It supports clear discussion about patterns and choices.',
    },
    {
      term: 'limb',
      studentFriendlyDefinition: 'an arm or leg that helps a body move or hold on',
      whyItMatters: 'It helps students explain what makes the movement surprising.',
    },
    {
      term: 'grip',
      studentFriendlyDefinition: 'the way something holds on tightly to a surface',
      whyItMatters: 'It gives students language for how movement works.',
    },
  ],
  'environmental change': [
    {
      term: 'pollution',
      studentFriendlyDefinition: 'harmful material that makes land, air, or water less healthy',
      whyItMatters: 'It helps students explain the problem clearly.',
    },
    {
      term: 'protect',
      studentFriendlyDefinition: 'to keep something safe from harm',
      whyItMatters: 'It supports discussions about solutions and responsibility.',
    },
    {
      term: 'pollinator',
      studentFriendlyDefinition: 'an animal that helps plants grow by moving pollen',
      whyItMatters: 'It helps students understand why gardens and habitats matter.',
    },
    {
      term: 'shade',
      studentFriendlyDefinition: 'an area protected from direct sunlight',
      whyItMatters: 'It keeps practical community solutions easy to picture.',
    },
    {
      term: 'route',
      studentFriendlyDefinition: 'the path people use to get from one place to another',
      whyItMatters: 'It helps students connect the story to everyday travel and routines.',
    },
    {
      term: 'canopy',
      studentFriendlyDefinition: 'a cover that gives shade or shelter',
      whyItMatters: 'It gives students a visual word for a practical design idea.',
    },
  ],
  'new technology': [
    {
      term: 'tool',
      studentFriendlyDefinition: 'something people use to help do a job',
      whyItMatters: 'It keeps the story practical instead of abstract.',
    },
    {
      term: 'design',
      studentFriendlyDefinition: 'the way something is planned or made',
      whyItMatters: 'It supports discussion about improving ideas.',
    },
    {
      term: 'trust',
      studentFriendlyDefinition: 'belief that something is honest, safe, or reliable',
      whyItMatters: 'It helps students talk clearly about doubt and confidence.',
    },
    {
      term: 'system',
      studentFriendlyDefinition: 'parts that work together to do a job',
      whyItMatters: 'It keeps technology talk concrete and practical.',
    },
  ],
  'science discovery': [
    {
      term: 'evidence',
      studentFriendlyDefinition: 'facts or details that help show something is true',
      whyItMatters: 'It helps students explain their reasoning.',
    },
    {
      term: 'observe',
      studentFriendlyDefinition: 'to watch or notice something carefully',
      whyItMatters: 'It supports close reading and interpretation.',
    },
  ],
  default: [
    {
      term: 'detail',
      studentFriendlyDefinition: 'a small but important part of something',
      whyItMatters: 'It helps students point to evidence in the story.',
    },
    {
      term: 'impact',
      studentFriendlyDefinition: 'the effect something has on people or places',
      whyItMatters: 'It keeps discussion focused on why the story matters.',
    },
  ],
}

const conversationSparks = {
  weirdNature: {
    '3-5': [
      'Ask students which part of the movement feels hardest to explain.',
      'See which detail students most want to figure out.',
    ],
    '6-8': [
      'Pause on the strange detail and invite possible explanations.',
      'Ask what people might learn from watching this closely.',
    ],
    support: [
      'Invite students to point to the part that surprises them most.',
      'See if students can describe one detail they notice first.',
    ],
  },
  exploration: {
    '3-5': [
      'Ask students what part of this mission they would want to see up close.',
      'See which part of the journey feels most exciting to imagine.',
    ],
    '6-8': [
      'Pause before the result and invite students to predict the next challenge.',
      'Ask which part of the mission feels most worth the risk.',
    ],
    support: [
      'Invite students to name one part they would want to explore more.',
      'See if students can picture one part of the journey.',
    ],
  },
  surprisingDiscovery: {
    '3-5': [
      'Ask students which detail feels most surprising.',
      'See what part students most want explained.',
    ],
    '6-8': [
      'Pause before the explanation and invite students to interpret the evidence.',
      'Ask which new detail changes the story the most.',
    ],
    support: [
      'Invite students to name one surprising detail.',
      'See if students can connect this to something they have already heard about.',
    ],
  },
  localProblemSolving: {
    '3-5': [
      'Ask students which fix seems most helpful right away.',
      'See if students can picture where this solution would matter most.',
    ],
    '6-8': [
      'Invite students to compare which fix seems most useful first.',
      'Ask which improvement seems most realistic to try nearby.',
    ],
    support: [
      'Invite students to name one useful change.',
      'See if students can connect this to a place they know.',
    ],
  },
  communityChange: {
    '3-5': [
      'Ask students where they could imagine this change near school.',
      'See which local benefit feels easiest to picture.',
    ],
    '6-8': [
      'Invite students to compare how this could change a shared space.',
      'Ask what local effect students would notice first.',
    ],
    support: [
      'Invite students to connect this to a nearby place.',
      'See if students can name one change they would notice quickly.',
    ],
  },
  debateTopic: {
    '3-5': [
      'Ask which choice sounds fairest and why.',
      'Invite students to compare two different responses.',
    ],
    '6-8': [
      'Pause before the takeaway and invite students to choose a side.',
      'Ask which tradeoff feels most important here.',
    ],
    support: [
      'Invite students to compare two choices.',
      'Ask which response sounds stronger to them.',
    ],
  },
  futureTech: {
    '3-5': [
      'Ask students where this tool might help most.',
      'See which part of the design students would change first.',
    ],
    '6-8': [
      'Ask which part of the design feels most useful in real life.',
      'Invite students to compare what this tool improves and what it changes.',
    ],
    support: [
      'Invite students to name one part that seems useful.',
      'See if students can picture where this tool might show up.',
    ],
  },
  general: {
    '3-5': [
      'Ask students which part feels easiest to picture.',
      'See which detail students want to talk about first.',
    ],
    '6-8': [
      'Invite students to start with the detail that seems most important.',
      'Ask which part of the story feels most worth discussing first.',
    ],
    support: [
      'Invite students to point to one detail they notice.',
      'See if students can name one part that stands out.',
    ],
  },
  curious: {
    '3-5': [
      'Ask students which part feels most surprising.',
      'See which detail students want to understand better.',
    ],
    '6-8': [
      'Pause before revealing the outcome and invite predictions.',
      'See which detail students want to question first.',
    ],
    support: [
      'Invite students to connect this to something they already know.',
      'See if students can name one part that feels familiar.',
    ],
  },
  practical: {
    '3-5': [
      'Ask students which part feels most realistic.',
      'See if students can picture where this would matter most.',
    ],
    '6-8': [
      'Invite students to compare different possible solutions.',
      'Ask which response seems most workable right now.',
    ],
    support: [
      'See if students can connect this to something nearby.',
      'Invite students to name one place this could matter.',
    ],
  },
  community: {
    '3-5': [
      'See if students can connect this to something nearby.',
      'Ask students where this might show up in their own community.',
    ],
    '6-8': [
      'Invite students to compare this to something in their own community.',
      'Ask where people nearby might see a similar issue.',
    ],
    support: [
      'Invite students to compare this to something nearby.',
      'See if students can name one local example.',
    ],
  },
  imaginative: {
    '3-5': [
      'Ask students what they would change first.',
      'Invite students to imagine a better version of the idea.',
    ],
    '6-8': [
      'Invite students to redesign one part of the idea.',
      'Ask what they would improve before the idea spreads further.',
    ],
    support: [
      'Invite students to say one thing they would change.',
      'See if students can imagine a simpler version.',
    ],
  },
  debate: {
    '3-5': [
      'Ask which choice sounds strongest and why.',
      'Invite students to compare two possible responses.',
    ],
    '6-8': [
      'Pause before the conclusion and invite students to take a side.',
      'Ask which tradeoff feels hardest to ignore here.',
    ],
    support: [
      'Invite students to compare two choices.',
      'Ask which option sounds stronger to them.',
    ],
  },
  solution: {
    '3-5': [
      'Ask students which solution feels most doable.',
      'Invite students to think about one practical change.',
    ],
    '6-8': [
      'Invite students to compare different possible solutions.',
      'Ask which improvement seems most realistic to try first.',
    ],
    support: [
      'See if students can name one helpful solution.',
      'Invite students to suggest one simple improvement.',
    ],
  },
}

function compressHeadline(headline) {
  return normalizeHeadline(headline || '').replace(/\.$/, '')
}

function getDeterministicIndex(seedText, length) {
  const seed = String(seedText || '')
  const value = Array.from(seed).reduce((total, character) => {
    return (total * 31 + character.charCodeAt(0)) % 2147483647
  }, 7)

  return length ? value % length : 0
}

function getDiscussionEnergy(story, conceptKey) {
  const hook = detectStoryHook(story, conceptKey)
  if (hook?.energy && hook.key !== 'general') {
    return hook.energy
  }

  const text = `${story.title || ''} ${story.source || ''}`.toLowerCase()

  if (conceptKey === 'new technology') {
    return includesAnyTerm(text, ['ai', 'fair', 'choice', 'tradeoff'])
      ? 'debate'
      : 'practical'
  }

  if (conceptKey === 'environmental change') {
    return includesAnyTerm(text, ['plastic', 'cleanup', 'protect'])
      ? 'solution'
      : 'community'
  }

  if (conceptKey === 'space discovery' || conceptKey === 'science discovery') {
    return 'curious'
  }

  if (conceptKey === 'animal behavior') {
    return 'community'
  }

  if (conceptKey === 'human behavior') {
    return 'practical'
  }

  return 'imaginative'
}

function getTeacherSummary(story, conceptKey) {
  const headline = compressHeadline(story.title || '')
  const hook = detectStoryHook(story, conceptKey)

  if (hook.key === 'weirdNature') {
    return `${headline}. A strange nature story about movement, design, and close observation.`
  }

  if (hook.key === 'exploration') {
    return `${headline}. A future-facing exploration story with imagination and real tradeoffs built in.`
  }

  if (hook.key === 'surprisingDiscovery') {
    return `${headline}. A discovery story with a clear visual hook and a big question behind it.`
  }

  if (hook.key === 'localProblemSolving') {
    return `${headline}. A practical local story about a visible problem and a concrete fix.`
  }

  if (hook.key === 'communityChange') {
    return `${headline}. A local improvement story about cooler spaces and healthier habitats.`
  }

  if (hook.key === 'debateTopic') {
    return `${headline}. A current technology story that opens trust, tradeoffs, and design choices.`
  }

  if (hook.key === 'futureTech') {
    return `${headline}. A future-tech story that feels close enough to imagine in everyday life.`
  }

  if (hook.summaryCue) {
    return `${headline}. ${hook.summaryCue}`
  }

  return `${headline}. A clear real-world story that can open reasoning and connection.`
}

function getWhyThisWorksInClass(story, conceptKey, topicType) {
  const hook = detectStoryHook(story, conceptKey)
  const energy = getDiscussionEnergy(story, conceptKey)

  if (hook.key === 'weirdNature') {
    return 'It gives students a vivid image and a concrete puzzle to explain.'
  }

  if (hook.key === 'exploration') {
    return 'It opens prediction, planning, and what-comes-next thinking right away.'
  }

  if (hook.key === 'surprisingDiscovery') {
    return 'It gives students something surprising to picture and interpret quickly.'
  }

  if (hook.key === 'debateTopic') {
    return 'It gives students a live issue with more than one reasonable response.'
  }

  if (hook.key === 'futureTech') {
    return 'It gives students a concrete design idea to question or improve.'
  }

  if (hook.key === 'localProblemSolving') {
    return 'It connects to places, routines, and fixes students can picture right away.'
  }

  if (energy === 'community') {
    return 'It connects to places and choices students can picture without much setup.'
  }

  if (energy === 'solution') {
    return 'It opens practical talk about what people could change or improve.'
  }

  if (topicType === 'discovery') {
    return 'It supports observation, interpretation, and prediction without much setup.'
  }

  return 'It gives the class a shared reference point and a clear place to begin.'
}

function getVocabulary(story, conceptKey) {
  const text = `${story.title || ''} ${story.source || ''}`.toLowerCase()
  const hook = detectStoryHook(story, conceptKey)
  const candidates = conceptVocabulary[conceptKey] || conceptVocabulary.default

  const matching = candidates.filter((entry) => text.includes(entry.term.toLowerCase()))
  if (matching.length >= 2) {
    return matching.slice(0, 2)
  }

  if (hook.vocabularyTerms.length) {
    const prioritized = [
      ...hook.vocabularyTerms.map((term) => {
        return candidates.find((entry) => entry.term === term)
      }).filter(Boolean),
      ...matching,
      ...candidates.filter(
        (entry) =>
          !matching.includes(entry) && !hook.vocabularyTerms.includes(entry.term)
      ),
    ]

    const unique = prioritized.filter(
      (entry, index) =>
        prioritized.findIndex((candidate) => candidate.term === entry.term) === index
    )

    if (unique.length >= 2) {
      return unique.slice(0, 2)
    }
  }

  if (conceptKey === 'environmental change' && includesAnyTerm(text, ['garden', 'pollinator'])) {
    return candidates.filter((entry) =>
      ['pollinator', 'shade', 'protect'].includes(entry.term)
    ).slice(0, 2)
  }

  if (conceptKey === 'environmental change' && includesAnyTerm(text, ['shade', 'hotter', 'route', 'bus stop', 'canopy'])) {
    return candidates.filter((entry) =>
      ['shade', 'route', 'canopy'].includes(entry.term)
    ).slice(0, 2)
  }

  return [...matching, ...candidates.filter((entry) => !matching.includes(entry))].slice(0, 2)
}

function getGradeBandAdaptation(story, conceptKey) {
  const topicLabel = buildSimpleTopic(story, conceptKey).toLowerCase()
  const hook = detectStoryHook(story, conceptKey)
  const energy = getDiscussionEnergy(story, conceptKey)
  const sparkRoute = hook.key === 'general' ? energy : hook.key
  const sparkBank = conversationSparks[sparkRoute] || conversationSparks[energy]
  const bandThreeFiveOptions = sparkBank['3-5']
  const bandSixEightOptions = sparkBank['6-8']
  const supportOptions = sparkBank.support
  const seed = story.title || topicLabel

  return {
    '3-5': {
      promptAdjustments: [
        'Keep the opening discussion focused on one clear example.',
        `Use familiar language before asking students to explain ${topicLabel}.`,
      ],
      vocabularySupport: ['Preview one or two key words before discussion starts.'],
      conversationSpark:
        bandThreeFiveOptions[getDeterministicIndex(`${seed}-35`, bandThreeFiveOptions.length)],
    },
    '6-8': {
      promptAdjustments: [
        `Invite students to compare more than one possible response to ${topicLabel}.`,
        'Ask for evidence before moving into prediction or critique.',
      ],
      vocabularySupport: ['Ask students to use one key term when they explain their reasoning.'],
      conversationSpark:
        bandSixEightOptions[getDeterministicIndex(`${seed}-68`, bandSixEightOptions.length)],
    },
    support: {
      sentenceStarters: [
        'One important detail is...',
        'This might matter because...',
        'I would change...',
      ],
      conversationSpark:
        supportOptions[getDeterministicIndex(`${seed}-support`, supportOptions.length)],
    },
  }
}

function getExtensionActivity(story, conceptKey) {
  if (conceptKey === 'new technology') {
    return 'Have students sketch one improvement that would make the idea more helpful in daily life.'
  }

  if (conceptKey === 'environmental change') {
    return 'Ask students to list one local place where this issue could show up.'
  }

  if (conceptKey === 'space discovery') {
    return 'Invite students to write one new question they would want scientists to investigate next.'
  }

  if (conceptKey === 'animal behavior') {
    return 'Ask students to describe one change people could make to share space more safely.'
  }

  return null
}

function getTopicTags(story, conceptKey, curriculumCategory) {
  const hook = detectStoryHook(story, conceptKey)
  const tags = [conceptKey, curriculumCategory, hook.key]

  if (includesAnyTerm(story.title || '', ['ai', 'robot', 'technology'])) {
    tags.push('technology')
  }

  if (includesAnyTerm(story.title || '', ['water', 'climate', 'weather', 'plastic'])) {
    tags.push('environment')
  }

  if (includesAnyTerm(story.title || '', ['students', 'school', 'focus'])) {
    tags.push('classroom connection')
  }

  return Array.from(new Set(tags.filter(Boolean)))
}

function getUsefulnessScore(story) {
  const rawScore =
    story.finalScore ?? story.classroomScore ?? story.legacyScore ?? 0

  return Math.max(1, Math.round(rawScore * 10) / 10)
}

export function buildTeacherBriefing(story, mode = '6-8') {
  const conceptKey = story.conceptKey || detectConcept(story.title || '')
  const topicType = getTopicType(story)
  const { curriculumCategory } = getCurriculumMatch(story, mode)
  const discussionPrompts = generateDiscussionPrompts(story, mode)
  const articleLink = story.link || story.url || 'first-five://built-in-topic'

  const briefing = createBriefingSkeleton({
    headline: normalizeHeadline(story.title || ''),
    source: story.source || 'Live feed',
    articleLink,
    teacherSummary: getTeacherSummary(story, conceptKey),
    whyThisWorksInClass: getWhyThisWorksInClass(story, conceptKey, topicType),
    vocabulary: getVocabulary(story, conceptKey),
    discussionPrompts,
    gradeBandAdaptation: getGradeBandAdaptation(story, conceptKey),
    extensionActivity: getExtensionActivity(story, conceptKey),
    topicTags: getTopicTags(story, conceptKey, curriculumCategory),
    classroomUsefulnessScore: getUsefulnessScore(story),
  })

  return assertValidBriefing(briefing)
}

export function buildTeacherBriefingResult(story, mode = '6-8') {
  try {
    const briefing = buildTeacherBriefing(story, mode)

    return {
      briefing,
      validationErrors: [],
      qualityWarnings: getBriefingQualityWarnings(briefing),
    }
  } catch (error) {
    return {
      briefing: null,
      validationErrors: [error instanceof Error ? error.message : String(error)],
      qualityWarnings: [],
    }
  }
}
