import { countWords } from '../../cards/text'

const academicToneTerms = [
  'facilitate',
  'collaborative',
  'meaning-making',
  'accountable talk',
  'discourse',
  'pedagogical',
  'instructional',
]

function getPromptStarter(prompt = '') {
  return prompt
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(' ')
    .toLowerCase()
}

function getSentenceLengthBand(text = '') {
  const words = countWords(text)

  if (words <= 8) return 'short'
  if (words <= 14) return 'medium'
  return 'long'
}

function normalizeSurfaceSignature(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 5)
    .join(' ')
}

function detectAcademicTone(briefing) {
  const text = [
    briefing.teacherSummary,
    briefing.whyThisWorksInClass,
    briefing.gradeBandAdaptation?.['3-5']?.conversationSpark,
    briefing.gradeBandAdaptation?.['6-8']?.conversationSpark,
    briefing.gradeBandAdaptation?.support?.conversationSpark,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return academicToneTerms.filter((term) => text.includes(term))
}

function detectWeakSummary(briefing) {
  return countWords(briefing.teacherSummary || '') < 12
}

function collectPromptStarters(briefing) {
  const counts = new Map()

  ;(briefing.discussionPrompts || []).forEach((entry) => {
    const starter = getPromptStarter(entry.prompt)
    counts.set(starter, (counts.get(starter) || 0) + 1)
  })

  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([starter, count]) => ({ starter, count }))
}

function collectSurfaceSameness(entries) {
  const summarySignatures = new Map()
  const sparkSignatures = new Map()
  const promptRhythm = new Map()

  entries.forEach((entry) => {
    const briefing = entry.briefingResult.briefing
    if (!briefing) {
      return
    }

    const storyKey = (briefing.headline || entry.rankedStory?.title || '')
      .toLowerCase()
      .trim()

    const summarySignature = normalizeSurfaceSignature(briefing.teacherSummary)
    if (!summarySignatures.has(summarySignature)) {
      summarySignatures.set(summarySignature, new Set())
    }
    summarySignatures.get(summarySignature).add(storyKey)

    const spark = briefing.gradeBandAdaptation?.['6-8']?.conversationSpark || ''
    const sparkSignature = normalizeSurfaceSignature(spark)
    if (!sparkSignatures.has(sparkSignature)) {
      sparkSignatures.set(sparkSignature, new Set())
    }
    sparkSignatures.get(sparkSignature).add(storyKey)

    const rhythmSignature = (briefing.discussionPrompts || [])
      .map((prompt) => `${prompt.type}:${getSentenceLengthBand(prompt.prompt)}`)
      .join(' | ')

    if (!promptRhythm.has(rhythmSignature)) {
      promptRhythm.set(rhythmSignature, new Set())
    }
    promptRhythm.get(rhythmSignature).add(storyKey)
  })

  return {
    repeatedSummarySurfaces: Array.from(summarySignatures.entries())
      .map(([signature, storyKeys]) => [signature, storyKeys.size])
      .filter(([, count]) => count > 1),
    repeatedSparkSurfaces: Array.from(sparkSignatures.entries())
      .map(([signature, storyKeys]) => [signature, storyKeys.size])
      .filter(([, count]) => count > 1),
    repeatedPromptRhythms: Array.from(promptRhythm.entries())
      .map(([signature, storyKeys]) => [signature, storyKeys.size])
      .filter(([, count]) => count > 1),
  }
}

function getSnapshotBlock(title, lines) {
  return [`=== ${title} ===`, ...lines, ''].join('\n')
}

export function formatBriefingSnapshot(entry) {
  const { mode, rankedStory, briefingResult } = entry
  const briefing = briefingResult.briefing

  if (!briefing) {
    return getSnapshotBlock(`${mode} | ${rankedStory.title}`, [
      `Source: ${rankedStory.source}`,
      `Briefing: INVALID`,
      `Validation Errors: ${briefingResult.validationErrors.join(' | ')}`,
    ])
  }

  const promptLines = briefing.discussionPrompts.map(
    (prompt) => `- [${prompt.type}] ${prompt.prompt}`
  )
  const vocabLines = briefing.vocabulary.map(
    (entry) => `- ${entry.term}: ${entry.studentFriendlyDefinition}`
  )

  return getSnapshotBlock(`${mode} | ${briefing.headline}`, [
    `Source: ${briefing.source}`,
    `Link: ${briefing.articleLink}`,
    `Usefulness: ${briefing.classroomUsefulnessScore}`,
    `Summary: ${briefing.teacherSummary}`,
    `Why It Works: ${briefing.whyThisWorksInClass}`,
    `Conversation Spark 3-5: ${briefing.gradeBandAdaptation['3-5'].conversationSpark}`,
    `Conversation Spark 6-8: ${briefing.gradeBandAdaptation['6-8'].conversationSpark}`,
    `Conversation Spark Support: ${briefing.gradeBandAdaptation.support.conversationSpark}`,
    'Vocabulary:',
    ...vocabLines,
    'Prompts:',
    ...promptLines,
    `Validation Warnings: ${
      briefingResult.qualityWarnings.length
        ? briefingResult.qualityWarnings.join(' | ')
        : 'none'
    }`,
  ])
}

export function formatPreviewSummary(entries) {
  const totals = {
    total: entries.length,
    valid: 0,
    invalid: 0,
    weakSummaries: 0,
    repeatedPromptStarts: 0,
    academicToneHits: 0,
    totalWarnings: 0,
  }

  const repeatedStarterGroups = []
  const academicToneGroups = []
  const sameness = collectSurfaceSameness(entries)

  entries.forEach((entry) => {
    if (!entry.briefingResult.briefing) {
      totals.invalid += 1
      return
    }

    totals.valid += 1
    totals.totalWarnings += entry.briefingResult.qualityWarnings.length

    if (detectWeakSummary(entry.briefingResult.briefing)) {
      totals.weakSummaries += 1
    }

    const repeated = collectPromptStarters(entry.briefingResult.briefing)
    if (repeated.length) {
      totals.repeatedPromptStarts += repeated.length
      repeatedStarterGroups.push({
        headline: entry.briefingResult.briefing.headline,
        repeated,
      })
    }

    const academicToneHits = detectAcademicTone(entry.briefingResult.briefing)
    if (academicToneHits.length) {
      totals.academicToneHits += academicToneHits.length
      academicToneGroups.push({
        headline: entry.briefingResult.briefing.headline,
        hits: academicToneHits,
      })
    }
  })

  return [
    getSnapshotBlock('Preview Summary', [
      `Total stories reviewed: ${totals.total}`,
      `Valid briefings: ${totals.valid}`,
      `Invalid briefings: ${totals.invalid}`,
      `Weak summaries: ${totals.weakSummaries}`,
      `Repeated prompt-start groups: ${totals.repeatedPromptStarts}`,
      `Academic tone hits: ${totals.academicToneHits}`,
      `Quality warnings emitted: ${totals.totalWarnings}`,
      `Repeated summary surfaces: ${sameness.repeatedSummarySurfaces.length}`,
      `Repeated spark surfaces: ${sameness.repeatedSparkSurfaces.length}`,
      `Repeated prompt-rhythm patterns: ${sameness.repeatedPromptRhythms.length}`,
    ]),
    getSnapshotBlock(
      'Repeated Prompt Starts',
      repeatedStarterGroups.length
        ? repeatedStarterGroups.flatMap((group) => [
            group.headline,
            ...group.repeated.map(
              (entry) => `- "${entry.starter}" repeated ${entry.count} times`
            ),
          ])
        : ['none']
    ),
    getSnapshotBlock(
      'Academic Tone Signals',
      academicToneGroups.length
        ? academicToneGroups.flatMap((group) => [
            group.headline,
            ...group.hits.map((hit) => `- ${hit}`),
          ])
        : ['none']
    ),
    getSnapshotBlock(
      'Surface Sameness',
      [
        'Summary surfaces:',
        ...(sameness.repeatedSummarySurfaces.length
          ? sameness.repeatedSummarySurfaces.map(
              ([signature, count]) => `- "${signature}" repeated ${count} times`
            )
          : ['- none']),
        'Conversation sparks:',
        ...(sameness.repeatedSparkSurfaces.length
          ? sameness.repeatedSparkSurfaces.map(
              ([signature, count]) => `- "${signature}" repeated ${count} times`
            )
          : ['- none']),
        'Prompt rhythm patterns:',
        ...(sameness.repeatedPromptRhythms.length
          ? sameness.repeatedPromptRhythms.map(
              ([signature, count]) => `- "${signature}" repeated ${count} times`
            )
          : ['- none']),
      ]
    ),
  ].join('\n')
}
