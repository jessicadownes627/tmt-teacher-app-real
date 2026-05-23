import { filterForClassroomRelevance } from '../cards/classroomRelevance'
import { filterForClassroomSafety, isHeadlineAllowedForMode } from '../cards/classroomSafety'
import { getCurriculumMatch } from '../cards/curriculum'
import { includesAnyTerm, normalizeHeadline } from '../cards/text'
import { detectConcept } from '../cards/concepts'
import { getTopLegacyFilteredHeadlines, getLegacyApprovalSummary } from '../legacy/approval'

const sourcePriority = {
  NASA: 5,
  ScienceDaily: 5,
  'Science News for Students': 5,
  'BBC Science & Environment': 5,
  'Science Journal for Kids': 5,
  KidsNews: 4,
  'Google News Science': 1,
  'Google News World': 1,
  'First Five': 3,
}

const highValueSources = new Set([
  'NASA',
  'ScienceDaily',
  'Science News for Students',
  'BBC Science & Environment',
  'Science Journal for Kids',
  'KidsNews',
])

const lowValueSourceTerms = [
  'celebrity',
  'music business',
  'album rollout',
  'label',
  'promo',
  'promotional',
  'box office',
  'tour struggles',
  'viral moment',
  'streaming',
  'industry gossip',
]

const recentHeadlineWindowMs = 48 * 60 * 60 * 1000
const recentConceptWindowMs = 24 * 60 * 60 * 1000
const recentHeadlineMap = new Map()
const recentConceptMap = new Map()

function pruneRecentHeadlineMemory(now = Date.now()) {
  for (const [key, timestamp] of recentHeadlineMap.entries()) {
    if (timestamp < now - recentHeadlineWindowMs) {
      recentHeadlineMap.delete(key)
    }
  }
}

function pruneRecentConceptMemory(now = Date.now()) {
  for (const [key, timestamp] of recentConceptMap.entries()) {
    if (timestamp < now - recentConceptWindowMs) {
      recentConceptMap.delete(key)
    }
  }
}

function getHeadlineMemoryKey(title = '') {
  return normalizeHeadline(title).toLowerCase()
}

function getConceptFamily(conceptKey = '') {
  if (conceptKey === 'space discovery' || conceptKey === 'science discovery') {
    return 'science-space'
  }

  if (conceptKey === 'new technology' || conceptKey === 'creative invention') {
    return 'technology'
  }

  if (conceptKey === 'environmental change') {
    return 'environment'
  }

  if (conceptKey === 'animal behavior') {
    return 'animals'
  }

  if (conceptKey === 'human behavior') {
    return 'human'
  }

  if (conceptKey === 'sports moment') {
    return 'sports'
  }

  if (conceptKey === 'pop culture trend') {
    return 'culture'
  }

  return conceptKey || 'general'
}

function getSourceQualityScore(item) {
  const source = item.source || ''
  const sourceText = `${item.source || ''} ${item.title || ''}`.toLowerCase()

  if (highValueSources.has(source)) {
    return 1.5
  }

  if (lowValueSourceTerms.some((term) => sourceText.includes(term))) {
    return -1
  }

  if (item.sourceType === 'discovery') {
    return -0.25
  }

  return 0
}

function getClassroomRelevanceScore(item) {
  const title = (item.title || '').toLowerCase()
  let score = 0

  score += sourcePriority[item.source] || 1
  score += getSourceQualityScore(item)

  if (title.includes('ai') || title.includes('robot')) score += 2
  if (title.includes('space') || title.includes('mars') || title.includes('planet') || title.includes('telescope')) score += 1.5
  if (title.includes('plastic') || title.includes('water') || title.includes('climate') || title.includes('weather')) score += 1.25
  if (title.includes('school') || title.includes('students') || title.includes('focus') || title.includes('brain break')) score += 1
  if (item.isFallback) score += 0.5

  return score
}

function applyRecentHeadlineSuppression(items, minCount = 4) {
  pruneRecentHeadlineMemory()

  const freshItems = items.filter((item) => !recentHeadlineMap.has(getHeadlineMemoryKey(item.title || '')))

  if (freshItems.length >= minCount) {
    return freshItems
  }

  return freshItems.length ? [...freshItems, ...items.filter((item) => recentHeadlineMap.has(getHeadlineMemoryKey(item.title || '')))] : items
}

function applyRecentConceptSuppression(items, minCount = 4) {
  pruneRecentConceptMemory()

  const freshItems = items.filter((item) => !recentConceptMap.has(getConceptFamily(item.conceptKey || detectConcept(item.title || ''))))

  if (freshItems.length >= minCount) {
    return freshItems
  }

  return freshItems.length ? [...freshItems, ...items.filter((item) => recentConceptMap.has(getConceptFamily(item.conceptKey || detectConcept(item.title || ''))))] : items
}

function getCurriculumBoost(item, mode) {
  const { curriculumCategory, curriculumMatches } = getCurriculumMatch(item, mode)
  const boost = curriculumMatches >= 2 ? 1.5 : curriculumMatches >= 1 ? 0.75 : 0

  return {
    curriculumCategory,
    curriculumMatches,
    curriculumBoost: boost,
  }
}

export function suppressDuplicateHeadlines(items) {
  const deduped = new Map()

  items.forEach((item) => {
    const key = normalizeHeadline(item.title || '').toLowerCase()
    const existing = deduped.get(key)

    if (!existing) {
      deduped.set(key, item)
      return
    }

    const existingScore = existing.finalScore || existing.classroomScore || 0
    const nextScore = item.finalScore || item.classroomScore || 0

    if (nextScore > existingScore) {
      deduped.set(key, item)
    }
  })

  return Array.from(deduped.values())
}

function suppressDuplicateTopics(items) {
  const selected = []
  const usedFamilies = new Set()

  items.forEach((item) => {
    const family = getConceptFamily(item.conceptKey)
    if (family && !usedFamilies.has(family)) {
      selected.push(item)
      usedFamilies.add(family)
    }
  })

  items.forEach((item) => {
    if (!selected.some((selectedItem) => selectedItem.title === item.title)) {
      selected.push(item)
    }
  })

  return selected
}

function balanceSources(items) {
  const selected = []
  const usedSources = new Set()

  items.forEach((item) => {
    if (!usedSources.has(item.source)) {
      selected.push(item)
      usedSources.add(item.source)
    }
  })

  items.forEach((item) => {
    if (!selected.some((selectedItem) => selectedItem.title === item.title)) {
      selected.push(item)
    }
  })

  return selected
}

function isStrongerTopPick(item, mode) {
  if (mode === '3-5' || mode === 'esl') {
    return (
      item.curriculumCategory === 'science' ||
      item.curriculumCategory === 'generalKnowledge' ||
      item.conceptKey === 'animal behavior' ||
      item.conceptKey === 'space discovery'
    )
  }

  return (
    item.curriculumCategory === 'technology' ||
    item.curriculumCategory === 'socialStudies' ||
    item.conceptKey === 'new technology'
  )
}

function openingCardFeelsConcrete(item) {
  const text = `${item.title || ''} ${item.source || ''}`.toLowerCase()
  return (
    item.conceptKey === 'animal behavior' ||
    item.conceptKey === 'space discovery' ||
    item.conceptKey === 'environmental change' ||
    includesAnyTerm(text, ['animal', 'water', 'weather', 'space', 'mars', 'planet', 'school', 'students', 'robot'])
  )
}

function openingCardFeelsAbstract(item) {
  const text = `${item.title || ''} ${item.source || ''}`.toLowerCase()
  return includesAnyTerm(text, ['policy', 'system', 'economic', 'global', 'market', 'institution'])
}

function openingCardFeelsHeavy(item) {
  const text = `${item.title || ''} ${item.source || ''}`.toLowerCase()
  return includesAnyTerm(text, ['crisis', 'panic', 'warning', 'collapse', 'emergency', 'disaster'])
}

function openingCardFeelsDebateReady(item) {
  const text = `${item.title || ''} ${item.source || ''}`.toLowerCase()
  return (
    item.conceptKey === 'new technology' ||
    includesAnyTerm(text, ['should', 'fair', 'choice', 'choices', 'future', 'change', 'help'])
  )
}

function getOpeningCardScore(item, mode) {
  let score = item.finalScore || 0

  if (mode === '3-5' || mode === 'esl') {
    if (openingCardFeelsConcrete(item)) score += 2
    if (item.curriculumCategory === 'science' || item.curriculumCategory === 'generalKnowledge') score += 1.5
    if (openingCardFeelsAbstract(item)) score -= 2
    if (openingCardFeelsHeavy(item)) score -= 2.5
  } else {
    if (openingCardFeelsDebateReady(item)) score += 2
    if (item.curriculumCategory === 'technology' || item.curriculumCategory === 'socialStudies') score += 1.5
    if (openingCardFeelsHeavy(item)) score -= 1.5
  }

  return score
}

function sequenceForVariety(items) {
  const remaining = [...items]
  const ordered = []

  while (remaining.length) {
    const lastFamily = ordered.length
      ? getConceptFamily(ordered[ordered.length - 1].conceptKey)
      : ''

    const nextIndex = remaining.findIndex((item) => getConceptFamily(item.conceptKey) !== lastFamily)
    const indexToUse = nextIndex === -1 ? 0 : nextIndex
    ordered.push(remaining[indexToUse])
    remaining.splice(indexToUse, 1)
  }

  return ordered
}

function curateTopPick(items, mode) {
  if (!items.length) {
    return items
  }

  const sorted = [...items].sort((left, right) => right.finalScore - left.finalScore)
  const topPick = [...sorted]
    .sort((left, right) => getOpeningCardScore(right, mode) - getOpeningCardScore(left, mode))
    .find((item) => isStrongerTopPick(item, mode)) ||
    [...sorted].sort((left, right) => getOpeningCardScore(right, mode) - getOpeningCardScore(left, mode))[0]

  const remaining = sequenceForVariety(sorted.filter((item) => item.title !== topPick.title))

  return [{ ...topPick, topPickTag: 'Top Pick' }, ...remaining]
}

function buildApprovedHeadlinePool(headlines, mode) {
  const classroomFiltered = filterForClassroomRelevance(filterForClassroomSafety(headlines)).filter((item) =>
    isHeadlineAllowedForMode(item, mode)
  )
  const legacyApproved = getTopLegacyFilteredHeadlines(classroomFiltered, mode)

  return legacyApproved.length ? legacyApproved : classroomFiltered
}

export function rankHeadlines(headlines, mode) {
  const approved = applyRecentConceptSuppression(
    applyRecentHeadlineSuppression(buildApprovedHeadlinePool(headlines, mode))
  )

  const ranked = approved.map((item) => {
    const classroomScore = getClassroomRelevanceScore(item)
    const curriculum = getCurriculumBoost(item, mode)
    const conceptKey = item.conceptKey || detectConcept(item.title || '')

    return {
      ...item,
      conceptKey,
      conceptFamily: getConceptFamily(conceptKey),
      classroomScore,
      ...curriculum,
      finalScore: classroomScore + curriculum.curriculumBoost,
    }
  })

  return curateTopPick(
    balanceSources(suppressDuplicateTopics(suppressDuplicateHeadlines(ranked))).sort(
      (left, right) => right.finalScore - left.finalScore
    ),
    mode
  )
}

export function rememberHeadlinePresented(title) {
  const key = getHeadlineMemoryKey(title)
  if (!key) {
    return
  }

  pruneRecentHeadlineMemory()
  recentHeadlineMap.set(key, Date.now())
}

export function rememberConceptPresented(conceptKey) {
  const family = getConceptFamily(conceptKey)
  if (!family) {
    return
  }

  pruneRecentConceptMemory()
  recentConceptMap.set(family, Date.now())
}

export function getRankingSystemsSummary() {
  return {
    sourcePriority,
    highValueSources: Array.from(highValueSources),
    lowValueSourceTerms,
    legacyApproval: getLegacyApprovalSummary(),
  }
}
