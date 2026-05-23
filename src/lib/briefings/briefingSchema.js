export const SUPPORTED_PROMPT_TYPES = [
  'reasoning',
  'prediction',
  'interpretation',
  'connection',
  'imagination',
]

export const SUPPORTED_GRADE_BANDS = ['3-5', '6-8', 'support']

export const briefingSchemaDefaults = {
  headline: '',
  source: '',
  articleLink: '',
  teacherSummary: '',
  whyThisWorksInClass: '',
  vocabulary: [],
  discussionPrompts: [],
  gradeBandAdaptation: {
    '3-5': {
      promptAdjustments: [],
      vocabularySupport: [],
      conversationSpark: '',
    },
    '6-8': {
      promptAdjustments: [],
      vocabularySupport: [],
      conversationSpark: '',
    },
    support: {
      sentenceStarters: [],
      conversationSpark: '',
    },
  },
  extensionActivity: null,
  topicTags: [],
  classroomUsefulnessScore: 0,
}

export function createBriefingSkeleton(overrides = {}) {
  return {
    ...briefingSchemaDefaults,
    ...overrides,
    vocabulary: overrides.vocabulary || [],
    discussionPrompts: overrides.discussionPrompts || [],
    topicTags: overrides.topicTags || [],
    gradeBandAdaptation: {
      '3-5': {
        ...briefingSchemaDefaults.gradeBandAdaptation['3-5'],
        ...(overrides.gradeBandAdaptation?.['3-5'] || {}),
      },
      '6-8': {
        ...briefingSchemaDefaults.gradeBandAdaptation['6-8'],
        ...(overrides.gradeBandAdaptation?.['6-8'] || {}),
      },
      support: {
        ...briefingSchemaDefaults.gradeBandAdaptation.support,
        ...(overrides.gradeBandAdaptation?.support || {}),
      },
    },
  }
}
