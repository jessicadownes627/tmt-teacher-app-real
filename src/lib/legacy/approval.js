import { detectConcept, getTopicType } from '../cards/concepts'
import { filterForClassroomSafety, isHeadlineAllowedForMode } from '../cards/classroomSafety'
import { includesAnyTerm, normalizeHeadline, countWords } from '../cards/text'
import { legacyTopicsByMode } from './modeTopics'

const weakAnnouncementTerms = [
  'announces',
  'announcement',
  'launches',
  'launch',
  'unveils',
  'debuts',
  'earnings',
  'quarterly results',
  'ceo',
  'executive',
  'box office',
  'promo',
  'promotional',
]

const legacyApprovalTopics = {
  'Environment & Climate 🌍': {
    concepts: ['environmental change', 'science discovery'],
    positive: ['climate', 'weather', 'water', 'plastic', 'ocean', 'forest', 'earth', 'pollinator'],
    negative: ['policy', 'government', 'tariff', 'market'],
    clarity: ['water', 'plastic', 'weather', 'forest', 'ocean', 'earth'],
    discussion: ['change', 'protect', 'clean', 'future', 'help'],
    minScore: 2.5,
  },
  'Tech & Gadgets 💻': {
    concepts: ['new technology', 'creative invention'],
    positive: ['technology', 'tool', 'device', 'robot', 'computer', 'camera', 'app'],
    negative: ['promo', 'label', 'box office', 'earnings'],
    clarity: ['tool', 'device', 'robot', 'camera', 'app'],
    discussion: ['help', 'choice', 'future', 'use', 'design'],
    minScore: 2.5,
  },
  'AI & Future Tech 🤖': {
    concepts: ['new technology'],
    positive: ['ai', 'artificial intelligence', 'writing', 'robot', 'automation', 'future'],
    negative: ['promo', 'earnings', 'merger', 'acquisition'],
    clarity: ['ai', 'writing', 'robot'],
    discussion: ['fair', 'choice', 'future', 'help', 'students'],
    minScore: 2.5,
  },
  'Space & UFOs 🛸': {
    concepts: ['space discovery', 'science discovery'],
    positive: ['space', 'mars', 'moon', 'planet', 'telescope', 'nasa', 'astronaut'],
    negative: ['military', 'conflict', 'weapon'],
    clarity: ['space', 'mars', 'moon', 'planet', 'telescope', 'nasa'],
    discussion: ['explore', 'future', 'cost', 'discover'],
    minScore: 2.5,
  },
  'Wildcard 🃏': {
    concepts: ['animal behavior', 'human behavior', 'science discovery', 'creative invention'],
    positive: ['animal', 'focus', 'students', 'school', 'science', 'invent', 'build', 'help'],
    negative: ['celebrity', 'viral moment', 'red carpet', 'promo'],
    clarity: ['animal', 'school', 'students', 'focus', 'invent', 'build'],
    discussion: ['help', 'choice', 'change', 'protect', 'focus'],
    minScore: 2.25,
  },
}

const emotionallyHeavyTerms = [
  'crisis',
  'fear',
  'panic',
  'warning',
  'collapse',
  'disaster',
  'emergency',
]

function getAudienceMode(mode) {
  return mode === 'esl' ? '3-5' : mode
}

function getSupportedLegacyTopics(mode) {
  const topics = legacyTopicsByMode[mode] || legacyTopicsByMode['6-8']
  return topics.filter((topic) => legacyApprovalTopics[topic])
}

function getSourceApprovalBoost(item) {
  const source = item.source || ''

  if (
    source === 'NASA' ||
    source === 'ScienceDaily' ||
    source === 'Science News for Students' ||
    source === 'BBC Science & Environment' ||
    source === 'Science Journal for Kids'
  ) {
    return 1.5
  }

  if (source === 'KidsNews') {
    return 1
  }

  if (item.sourceType === 'discovery') {
    return -0.5
  }

  if (item.isFallback) {
    return 0.25
  }

  return 0
}

function headlineFeelsUseful(item) {
  const text = `${item.title || ''} ${item.description || ''}`.toLowerCase()
  const conceptKey = detectConcept(item.title || '')
  const topicType = getTopicType(item)

  if (!conceptKey) {
    return false
  }

  if (includesAnyTerm(text, weakAnnouncementTerms)) {
    return false
  }

  if (countWords(normalizeHeadline(item.title || '')) > 14) {
    return false
  }

  if (topicType === 'decisions' || topicType === 'technology' || topicType === 'discovery') {
    return true
  }

  return includesAnyTerm(text, ['school', 'students', 'focus', 'animal', 'space', 'water', 'weather', 'robot', 'ai'])
}

function getClarityBoost(text, config, mode) {
  const audienceMode = getAudienceMode(mode)
  let boost = 0

  if (countWords(normalizeHeadline(text)) <= 10) {
    boost += 0.5
  }

  if (includesAnyTerm(text, config.clarity || [])) {
    boost += audienceMode === '3-5' ? 1.25 : 0.75
  }

  if (audienceMode === '3-5' && includesAnyTerm(text, ['animal', 'water', 'school', 'students', 'space', 'weather', 'robot'])) {
    boost += 0.75
  }

  return boost
}

function getDiscussionValueBoost(text, config, mode) {
  let boost = 0

  if (includesAnyTerm(text, config.discussion || [])) {
    boost += mode === '6-8' ? 1.25 : 0.75
  }

  if (mode === '6-8' && includesAnyTerm(text, ['fair', 'choice', 'choices', 'future', 'should', 'change'])) {
    boost += 0.75
  }

  return boost
}

function getOpeningPenalty(text, mode) {
  let penalty = 0

  if (includesAnyTerm(text, emotionallyHeavyTerms)) {
    penalty += 1.5
  }

  if (getAudienceMode(mode) === '3-5' && includesAnyTerm(text, ['policy', 'market', 'system', 'economic', 'global'])) {
    penalty += 1.25
  }

  return penalty
}

function scoreHeadlineForLegacyTopic(item, topic, mode) {
  const config = legacyApprovalTopics[topic]
  const text = `${item.title || ''} ${item.description || ''} ${item.source || ''}`.toLowerCase()
  const conceptKey = detectConcept(item.title || '')

  if (!config || !conceptKey || !config.concepts.includes(conceptKey)) {
    return Number.NEGATIVE_INFINITY
  }

  if (!headlineFeelsUseful(item)) {
    return Number.NEGATIVE_INFINITY
  }

  let score = getSourceApprovalBoost(item)

  config.positive.forEach((keyword) => {
    if (text.includes(keyword)) {
      score += 1
    }
  })

  config.negative.forEach((keyword) => {
    if (text.includes(keyword)) {
      score -= 1.5
    }
  })

  if (includesAnyTerm(text, ['school', 'students', 'focus', 'choice', 'choices', 'future', 'change'])) {
    score += 0.75
  }

  score += getClarityBoost(text, config, mode)
  score += getDiscussionValueBoost(text, config, mode)
  score -= getOpeningPenalty(text, mode)

  return score
}

function suppressWeakRepeatedStories(items) {
  const seen = new Set()

  return items.filter((item) => {
    const key = normalizeHeadline(item.title || '').toLowerCase()
    if (!key || seen.has(key)) {
      return false
    }

    seen.add(key)
    return true
  })
}

function diversifyApprovedTopics(items, maxResults) {
  const selected = []
  const usedConcepts = new Set()
  const usedTopics = new Set()

  items.forEach((item) => {
    if (selected.length >= maxResults) {
      return
    }

    if (!usedConcepts.has(item.conceptKey) && !usedTopics.has(item.legacyTopic)) {
      selected.push(item)
      usedConcepts.add(item.conceptKey)
      usedTopics.add(item.legacyTopic)
    }
  })

  items.forEach((item) => {
    if (selected.length >= maxResults) {
      return
    }

    if (!selected.some((selectedItem) => selectedItem.title === item.title)) {
      selected.push(item)
    }
  })

  return selected
}

export function getTopLegacyFilteredHeadlines(items = [], mode = '6-8', maxPerTopic = 2, maxResults = 12) {
  const classroomSafeItems = filterForClassroomSafety(items).filter((item) =>
    isHeadlineAllowedForMode(item, mode)
  )
  const approvedTopics = getSupportedLegacyTopics(mode)
  const ranked = []

  approvedTopics.forEach((topic) => {
    const topicConfig = legacyApprovalTopics[topic]
    const refined = classroomSafeItems
      .map((item) => {
        const conceptKey = detectConcept(item.title || '')
        const legacyScore = scoreHeadlineForLegacyTopic(item, topic, mode)

        return {
          ...item,
          conceptKey,
          legacyTopic: topic,
          legacyScore,
        }
      })
      .filter((item) => item.legacyScore >= topicConfig.minScore)
      .sort((left, right) => right.legacyScore - left.legacyScore)
      .slice(0, maxPerTopic)

    ranked.push(...refined)
  })

  const deduped = suppressWeakRepeatedStories(
    ranked.sort((left, right) => right.legacyScore - left.legacyScore)
  )

  return diversifyApprovedTopics(deduped, maxResults)
}

export function getLegacyApprovalSummary() {
  return {
    supportedTopics: Object.keys(legacyApprovalTopics),
    weakAnnouncementTerms,
    emotionallyHeavyTerms,
  }
}
