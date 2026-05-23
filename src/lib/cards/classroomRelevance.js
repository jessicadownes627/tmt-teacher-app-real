import { detectConcept } from './concepts'
import { includesAnyTerm } from './text'

const classroomRelevanceTerms = [
  'label',
  'dropped',
  'album rollout',
  'tour struggles',
  'celebrity',
  'influencer',
  'viral moment',
  'paparazzi',
  'red carpet',
  'box office',
  'premiere',
  'back-to-back series',
  'physical transformation',
  'hot take',
  'living nightmare',
  'streaming sites',
  'song collabs',
  'music industry',
  'industry gossip',
  'promo',
  'promotional',
]

const classroomRelevanceNames = ['michael jackson', 'richard gadd', 'd4vd']

const classroomRelevanceExceptions = [
  'ai',
  'technology',
  'tech',
  'robot',
  'science',
  'space',
  'nasa',
  'animal',
  'animals',
  'wildlife',
  'environment',
  'climate',
  'weather',
  'water',
  'planet',
  'system',
  'systems',
  'change',
  'decision',
  'decisions',
  'choice',
  'choices',
  'culture change',
]

export function filterForClassroomRelevance(items) {
  return items.filter((item) => {
    const sourceText = `${item.title || ''} ${item.description || ''}`.toLowerCase()
    const conceptKey = detectConcept(item.title || '')
    const blockedByGossip =
      classroomRelevanceTerms.some((term) => sourceText.includes(term)) ||
      classroomRelevanceNames.some((term) => sourceText.includes(term))
    const hasBroadException =
      classroomRelevanceExceptions.some((term) => sourceText.includes(term)) ||
      includesAnyTerm(sourceText, ['science', 'space', 'animal', 'animals', 'environment', 'technology', 'system', 'change'])

    if (['space discovery', 'animal behavior', 'environmental change', 'science discovery'].includes(conceptKey)) {
      return true
    }

    if (conceptKey === 'new technology' && hasBroadException) {
      return true
    }

    if (blockedByGossip && !hasBroadException) {
      return false
    }

    return true
  })
}
