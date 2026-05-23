import {
  SUPPORTED_GRADE_BANDS,
  SUPPORTED_PROMPT_TYPES,
} from './briefingSchema'
import { countWords, normalizeHeadline } from '../cards/text'

const vaguePromptPatterns = [
  /^what do you think\b/i,
  /^do you agree\b/i,
  /^is this good or bad\b/i,
  /^how do you feel\b/i,
  /^thoughts\b/i,
]

const yesNoPromptPatterns = [
  /^(is|are|am|do|does|did|can|could|should|would|will|has|have|had)\b/i,
]

const weakSummaryPatterns = [
  /^this article is about\b/i,
  /^this story is about\b/i,
]

const repetitivePromptStarters = ['what is', 'what might', 'what does', 'where could']

function validateNonEmptyString(value, fieldName, errors) {
  if (typeof value !== 'string' || !value.trim()) {
    errors.push(`${fieldName} must be a non-empty string`)
  }
}

function validatePrompt(prompt, promptIndex, errors) {
  if (!prompt || typeof prompt !== 'object') {
    errors.push(`discussionPrompts[${promptIndex}] must be an object`)
    return
  }

  if (!SUPPORTED_PROMPT_TYPES.includes(prompt.type)) {
    errors.push(`discussionPrompts[${promptIndex}].type is not supported`)
  }

  validateNonEmptyString(prompt.prompt, `discussionPrompts[${promptIndex}].prompt`, errors)

  const promptText = String(prompt.prompt || '').trim()
  if (!promptText) {
    return
  }

  if (countWords(promptText) < 6) {
    errors.push(`discussionPrompts[${promptIndex}] is below the specificity threshold`)
  }

  if (vaguePromptPatterns.some((pattern) => pattern.test(promptText))) {
    errors.push(`discussionPrompts[${promptIndex}] is too vague`)
  }

  if (yesNoPromptPatterns.some((pattern) => pattern.test(promptText))) {
    errors.push(`discussionPrompts[${promptIndex}] reads like a yes/no prompt`)
  }
}

function validatePromptIntentUniqueness(prompts, errors) {
  const seenTypes = new Set()

  prompts.forEach((prompt, index) => {
    if (seenTypes.has(prompt.type)) {
      errors.push(`discussionPrompts[${index}] duplicates an existing prompt intent`)
      return
    }

    seenTypes.add(prompt.type)
  })
}

function validateVocabulary(vocabulary, errors) {
  if (!Array.isArray(vocabulary)) {
    errors.push('vocabulary must be an array')
    return
  }

  vocabulary.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      errors.push(`vocabulary[${index}] must be an object`)
      return
    }

    validateNonEmptyString(entry.term, `vocabulary[${index}].term`, errors)
    validateNonEmptyString(
      entry.studentFriendlyDefinition,
      `vocabulary[${index}].studentFriendlyDefinition`,
      errors
    )
  })
}

function validateGradeBandAdaptation(gradeBandAdaptation, errors) {
  if (!gradeBandAdaptation || typeof gradeBandAdaptation !== 'object') {
    errors.push('gradeBandAdaptation must be an object')
    return
  }

  SUPPORTED_GRADE_BANDS.forEach((band) => {
    if (!gradeBandAdaptation[band] || typeof gradeBandAdaptation[band] !== 'object') {
      errors.push(`gradeBandAdaptation.${band} must be an object`)
      return
    }

    if (band === 'support') {
      if (!Array.isArray(gradeBandAdaptation[band].sentenceStarters)) {
        errors.push('gradeBandAdaptation.support.sentenceStarters must be an array')
      }
    } else {
      if (!Array.isArray(gradeBandAdaptation[band].promptAdjustments)) {
        errors.push(`gradeBandAdaptation.${band}.promptAdjustments must be an array`)
      }
      if (!Array.isArray(gradeBandAdaptation[band].vocabularySupport)) {
        errors.push(`gradeBandAdaptation.${band}.vocabularySupport must be an array`)
      }
    }

    validateNonEmptyString(
      gradeBandAdaptation[band].conversationSpark,
      `gradeBandAdaptation.${band}.conversationSpark`,
      errors
    )
  })
}

export function validateBriefing(briefing) {
  const errors = []

  if (!briefing || typeof briefing !== 'object') {
    return {
      isValid: false,
      errors: ['briefing must be an object'],
    }
  }

  validateNonEmptyString(briefing.headline, 'headline', errors)
  validateNonEmptyString(briefing.source, 'source', errors)
  validateNonEmptyString(briefing.articleLink, 'articleLink', errors)
  validateNonEmptyString(briefing.teacherSummary, 'teacherSummary', errors)
  validateNonEmptyString(briefing.whyThisWorksInClass, 'whyThisWorksInClass', errors)

  const summary = String(briefing.teacherSummary || '').trim()
  if (summary && countWords(summary) < 8) {
    errors.push('teacherSummary is too short')
  }
  if (summary && weakSummaryPatterns.some((pattern) => pattern.test(summary))) {
    errors.push('teacherSummary is too weak')
  }

  if (!Array.isArray(briefing.discussionPrompts) || briefing.discussionPrompts.length !== SUPPORTED_PROMPT_TYPES.length) {
    errors.push('discussionPrompts must contain one prompt for each supported prompt family')
  } else {
    briefing.discussionPrompts.forEach((prompt, index) => {
      validatePrompt(prompt, index, errors)
    })
    validatePromptIntentUniqueness(briefing.discussionPrompts, errors)
  }

  validateVocabulary(briefing.vocabulary, errors)
  validateGradeBandAdaptation(briefing.gradeBandAdaptation, errors)

  if (!Array.isArray(briefing.topicTags) || briefing.topicTags.length < 1) {
    errors.push('topicTags must contain at least one tag')
  }

  if (typeof briefing.classroomUsefulnessScore !== 'number' || Number.isNaN(briefing.classroomUsefulnessScore)) {
    errors.push('classroomUsefulnessScore must be a number')
  }

  const normalizedHeadline = normalizeHeadline(briefing.headline || '')
  if (!normalizedHeadline) {
    errors.push('headline could not be normalized')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

export function assertValidBriefing(briefing) {
  const result = validateBriefing(briefing)

  if (!result.isValid) {
    throw new Error(`Invalid teacher briefing: ${result.errors.join('; ')}`)
  }

  return briefing
}

export function getBriefingQualityWarnings(briefing) {
  const warnings = []

  if (!briefing || typeof briefing !== 'object') {
    return ['briefing is missing']
  }

  const summary = String(briefing.teacherSummary || '').trim()
  if (summary && countWords(summary) > 24) {
    warnings.push('teacherSummary may be too long for quick teacher preview')
  }

  const whyThisWorks = String(briefing.whyThisWorksInClass || '').trim()
  if (whyThisWorks && countWords(whyThisWorks) > 18) {
    warnings.push('whyThisWorksInClass may be too long for a quick scan')
  }

  const promptStarters = new Map()
  ;(briefing.discussionPrompts || []).forEach((prompt) => {
    const text = String(prompt?.prompt || '').trim().toLowerCase()
    const starter = repetitivePromptStarters.find((pattern) => text.startsWith(pattern))

    if (!starter) {
      return
    }

    promptStarters.set(starter, (promptStarters.get(starter) || 0) + 1)
  })

  promptStarters.forEach((count, starter) => {
    if (count > 1) {
      warnings.push(`discussion prompts may feel repetitive around "${starter}"`)
    }
  })

  if (Array.isArray(briefing.vocabulary) && briefing.vocabulary.length < 2) {
    warnings.push('vocabulary support may be too thin')
  }

  return warnings
}
