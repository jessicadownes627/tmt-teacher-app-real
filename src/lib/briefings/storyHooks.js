import { buildSimpleTopic, detectConcept } from '../cards/concepts'
import { includesAnyTerm } from '../cards/text'

function buildHook(key, focus, energy, details = {}) {
  return {
    key,
    focus,
    energy,
    discussionMode: details.discussionMode || energy,
    summaryCue: details.summaryCue || '',
    whyCue: details.whyCue || '',
    vocabularyTerms: details.vocabularyTerms || [],
  }
}

export function detectStoryHook(story, conceptKey = detectConcept(story.title || '')) {
  const text = `${story.title || ''} ${story.source || ''}`.toLowerCase()
  const fallbackFocus = buildSimpleTopic(story, conceptKey).toLowerCase()

  if (
    conceptKey === 'animal behavior' &&
    includesAnyTerm(text, ['snake', 'snakes', 'slither', 'climb', 'climbing', 'without limbs'])
  ) {
    return buildHook('weirdNature', 'how snakes climb without limbs', 'curious', {
      discussionMode: 'observation',
      summaryCue: 'A strange nature story about movement, design, and close observation.',
      whyCue: 'It gives students a vivid image and a concrete puzzle to explain.',
      vocabularyTerms: ['limb', 'grip', 'surface'],
    })
  }

  if (
    conceptKey === 'space discovery' &&
    includesAnyTerm(text, ['mars', 'mission', 'rocket', 'astronaut', 'landscape'])
  ) {
    return buildHook('exploration', 'exploring mars', 'curious', {
      discussionMode: 'exploratory',
      summaryCue: 'A future-facing exploration story with imagination and tradeoffs built in.',
      whyCue: 'It opens prediction, planning, and what-comes-next thinking right away.',
      vocabularyTerms: ['mission', 'landscape', 'explore'],
    })
  }

  if (
    (conceptKey === 'space discovery' || conceptKey === 'science discovery') &&
    includesAnyTerm(text, ['telescope', 'planet', 'distant', 'images', 'study'])
  ) {
    return buildHook('surprisingDiscovery', 'seeing farther into space', 'curious', {
      discussionMode: 'observation',
      summaryCue: 'A discovery story that starts with a big question and a clear visual hook.',
      whyCue: 'It gives students something surprising to picture and interpret quickly.',
      vocabularyTerms: ['telescope', 'planet', 'image'],
    })
  }

  if (
    conceptKey === 'environmental change' &&
    includesAnyTerm(text, ['shade', 'hotter', 'route', 'bus stop', 'canopy', 'heat'])
  ) {
    return buildHook('localProblemSolving', 'making hotter routes safer', 'community', {
      discussionMode: 'practical',
      summaryCue: 'A practical local story about heat, design, and everyday infrastructure.',
      whyCue: 'It connects to routes, places, and fixes students can picture right away.',
      vocabularyTerms: ['shade', 'route', 'canopy'],
    })
  }

  if (
    conceptKey === 'environmental change' &&
    includesAnyTerm(text, ['garden', 'pollinator', 'school building', 'rooftop'])
  ) {
    return buildHook('communityChange', 'greener school spaces', 'community', {
      discussionMode: 'practical',
      summaryCue: 'A local improvement story about cooler spaces and healthier habitats.',
      whyCue: 'It feels close to school life and opens concrete talk about better design.',
      vocabularyTerms: ['pollinator', 'shade', 'habitat'],
    })
  }

  if (
    conceptKey === 'environmental change' &&
    includesAnyTerm(text, ['cleanup', 'plastic', 'beaches', 'water'])
  ) {
    return buildHook('localProblemSolving', 'cleaning plastic from water', 'solution', {
      discussionMode: 'practical',
      summaryCue: 'A practical story about visible harm and a concrete attempt to fix it.',
      whyCue: 'It gives the class a clear problem and a concrete solution to examine.',
      vocabularyTerms: ['pollution', 'protect', 'cleanup'],
    })
  }

  if (
    conceptKey === 'new technology' &&
    includesAnyTerm(text, ['ai', 'image', 'fake', 'trust', 'writing', 'draft'])
  ) {
    return buildHook('debateTopic', buildSimpleTopic(story, conceptKey).toLowerCase(), 'debate', {
      discussionMode: 'debate',
      summaryCue: 'A current technology story that raises trust, choice, and fairness questions.',
      whyCue: 'It gives students a live issue with more than one reasonable response.',
      vocabularyTerms: ['tool', 'design', 'trust'],
    })
  }

  if (
    conceptKey === 'new technology' &&
    includesAnyTerm(text, ['robot', 'device', 'tool', 'tested', 'sort'])
  ) {
    return buildHook('futureTech', buildSimpleTopic(story, conceptKey).toLowerCase(), 'practical', {
      discussionMode: 'imaginative',
      summaryCue: 'A future-tech story that feels close enough to imagine in everyday life.',
      whyCue: 'It gives students a concrete design idea to question or improve.',
      vocabularyTerms: ['tool', 'design', 'system'],
    })
  }

  if (conceptKey === 'human behavior') {
    return buildHook('humanBehavior', buildSimpleTopic(story, conceptKey).toLowerCase(), 'practical', {
      discussionMode: 'reflective',
      summaryCue: 'A familiar daily-life story with a clear opening for comparison and reflection.',
      whyCue: 'It starts from routines students already know and notice.',
      vocabularyTerms: ['habit', 'focus', 'routine'],
    })
  }

  if (conceptKey === 'animal behavior') {
    return buildHook('adaptation', buildSimpleTopic(story, conceptKey).toLowerCase(), 'curious', {
      discussionMode: 'observation',
      summaryCue: 'A nature story that opens close observation and questions about adaptation.',
      whyCue: 'It gives students something living and specific to notice and explain.',
      vocabularyTerms: ['habitat', 'adapt', 'behavior'],
    })
  }

  return buildHook('general', fallbackFocus, 'general', {
    discussionMode: 'general',
    summaryCue: 'A clear real-world story that can open reasoning and connection.',
    whyCue: 'It gives the class a shared reference point and a clear place to begin.',
  })
}
