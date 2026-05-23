import { buildDiscussionCard } from './buildDiscussionCard'
import { buildTeacherBriefingResult } from '../briefings/buildTeacherBriefing'
import { rankHeadlines } from '../headlines/ranking'

function publishBriefingDebugPreview(previewEntries) {
  if (!import.meta.env.DEV) {
    return
  }

  globalThis.__TMT_BRIEFINGS__ = previewEntries
}

function warnAboutBriefingIssues(previewEntries) {
  if (!import.meta.env.DEV) {
    return
  }

  previewEntries.forEach((entry) => {
    if (entry.validationErrors.length) {
      console.warn('[TMT briefing validation]', entry.headline, entry.validationErrors)
    }

    if (entry.qualityWarnings.length) {
      console.warn('[TMT briefing quality]', entry.headline, entry.qualityWarnings)
    }
  })
}

export function buildCardPool(headlines, mode) {
  const ranked = rankHeadlines(headlines, mode)

  const cardEntries = ranked
    .map((item) => {
      const briefingResult = buildTeacherBriefingResult(item, mode)

      return {
        item,
        briefing: briefingResult.briefing,
        briefingValidationErrors: briefingResult.validationErrors,
        briefingQualityWarnings: briefingResult.qualityWarnings,
        card: buildDiscussionCard(item, mode),
        score: item.finalScore || 0,
      }
    })
    .filter((entry) => entry.card)
    .sort((left, right) => right.score - left.score)

  const briefingPreview = cardEntries.map((entry) => ({
    headline: entry.item.title || entry.card?.realHeadline || '',
    hasBriefing: Boolean(entry.briefing),
    validationErrors: entry.briefingValidationErrors,
    qualityWarnings: entry.briefingQualityWarnings,
    usefulnessScore:
      entry.briefing?.classroomUsefulnessScore ?? entry.item.finalScore ?? 0,
  }))

  publishBriefingDebugPreview(briefingPreview)
  warnAboutBriefingIssues(briefingPreview)

  const cards = cardEntries.map((entry, index) => ({
    ...entry.card,
    curationTag: entry.item.topPickTag || (index === 0 ? 'Top Pick' : ''),
    briefing: entry.briefing,
    briefingValidationErrors: entry.briefingValidationErrors,
    briefingQualityWarnings: entry.briefingQualityWarnings,
  }))

  return cards
}
