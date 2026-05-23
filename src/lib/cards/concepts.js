import { includesAnyTerm, pickKeyword, sentenceCase } from './text'

const preferredConcepts = [
  {
    label: 'space discovery',
    strongKeywords: ['planet', 'moon', 'mars', 'nasa', 'rocket', 'astronaut', 'telescope'],
    supportKeywords: ['space', 'mission', 'orbit', 'lunar'],
  },
  {
    label: 'animal behavior',
    strongKeywords: ['animal', 'bird', 'dog', 'cat', 'species', 'wildlife', 'zoo', 'snake', 'snakes'],
    supportKeywords: ['habitat', 'behavior', 'migration', 'ocean', 'climb', 'climbing', 'slither'],
  },
  {
    label: 'environmental change',
    strongKeywords: ['climate', 'forest', 'recycle', 'plastic', 'river', 'weather', 'cleanup', 'garden', 'pollinator'],
    supportKeywords: ['earth', 'ocean', 'water', 'pollution', 'recycling', 'shade', 'hotter', 'route', 'bus stop', 'canopy'],
  },
  {
    label: 'new technology',
    strongKeywords: ['ai', 'robot', 'technology', 'device', 'computer', 'app'],
    supportKeywords: ['tool', 'digital', 'software', 'camera'],
  },
  {
    label: 'science discovery',
    strongKeywords: ['science', 'research', 'study', 'scientist', 'discovery', 'physics'],
    supportKeywords: ['energy', 'health', 'camera', 'light', 'second', 'evidence'],
  },
  {
    label: 'creative invention',
    strongKeywords: ['invent', 'design', 'build', 'engineering'],
    supportKeywords: ['create', 'innovation', 'prototype'],
  },
  {
    label: 'sports moment',
    strongKeywords: ['sports', 'game', 'team', 'player', 'players', 'coach', 'match', 'score', 'season', 'athlete', 'athletes'],
    supportKeywords: ['replay', 'practice'],
  },
  {
    label: 'pop culture trend',
    strongKeywords: ['movie', 'show', 'music', 'song', 'fans', 'trend', 'viral', 'celebrity', 'fashion'],
    supportKeywords: ['video', 'character', 'style'],
  },
  {
    label: 'human behavior',
    strongKeywords: ['habit', 'habits', 'focus', 'behavior', 'choices', 'kindness'],
    supportKeywords: ['helping', 'friends', 'friend', 'students', 'school', 'break'],
  },
]

export function detectConcept(text = '') {
  const lowered = text.toLowerCase()
  let bestMatch = null
  let bestScore = 0

  preferredConcepts.forEach((concept) => {
    const strongMatches = concept.strongKeywords.filter((keyword) =>
      lowered.includes(keyword)
    ).length
    const supportMatches = concept.supportKeywords.filter((keyword) =>
      lowered.includes(keyword)
    ).length
    const score = strongMatches * 2 + supportMatches

    if (score > bestScore) {
      bestMatch = concept.label
      bestScore = score
    }
  })

  return bestScore >= 2 ? bestMatch : null
}

export function getTopicType(item) {
  const sourceText = (item.title || '').toLowerCase()
  const conceptKey = detectConcept(sourceText)

  if (!conceptKey) {
    return null
  }

  if (includesAnyTerm(sourceText, ['rule', 'rules', 'fair', 'fairness', 'ban', 'allowed', 'choice', 'choices'])) {
    return 'decisions'
  }

  if (includesAnyTerm(sourceText, ['student', 'students', 'teacher', 'teachers', 'school', 'class', 'habit', 'habits', 'helping', 'kindness', 'friend', 'friends', 'focus', 'community'])) {
    return 'human behavior'
  }

  if (conceptKey === 'new technology') {
    return 'technology'
  }

  if (['space discovery', 'animal behavior', 'environmental change', 'science discovery'].includes(conceptKey)) {
    return 'discovery'
  }

  return 'human behavior'
}

export function buildSimpleTopic(item, conceptKey) {
  const lowered = (item.title || '').toLowerCase()

  if (conceptKey === 'space discovery') {
    if (lowered.includes('mars')) return 'Exploring Mars'
    if (lowered.includes('telescope')) return 'Seeing farther into space'
    if (lowered.includes('planet')) return 'Studying distant planets'
    return 'Space exploration'
  }

  if (conceptKey === 'animal behavior') {
    if (includesAnyTerm(lowered, ['snake', 'snakes', 'slither', 'climb', 'climbing', 'without limbs'])) {
      return 'How snakes climb without limbs'
    }
    if (lowered.includes('ocean') || lowered.includes('plastic') || lowered.includes('cleanup')) {
      return 'Protecting ocean habitats'
    }
    const animal = sentenceCase(
      pickKeyword(lowered, ['birds', 'bird', 'dogs', 'dog', 'cats', 'cat', 'whales', 'fish', 'wildlife', 'animals'], 'animals')
    )
    return `${animal} near people`
  }

  if (conceptKey === 'environmental change') {
    if (lowered.includes('plastic')) return 'Cleaning plastic from water'
    if (lowered.includes('weather') || lowered.includes('climate')) return 'Big weather changes'
    if (lowered.includes('garden') || lowered.includes('pollinator')) return 'Greener school spaces'
    if (includesAnyTerm(lowered, ['shade', 'hotter', 'route', 'bus stop', 'canopy'])) {
      return 'Making hot routes safer'
    }
    return 'Protecting local environments'
  }

  if (conceptKey === 'new technology') {
    if (lowered.includes('ai') && includesAnyTerm(lowered, ['write', 'writing', 'draft'])) {
      return 'AI helping with writing'
    }
    if (includesAnyTerm(lowered, ['focus', 'brain break', 'students', 'school'])) {
      return 'Tools that help students focus'
    }
    if (lowered.includes('robot')) return 'Robots doing new jobs'
    return 'Useful new tools'
  }

  if (conceptKey === 'science discovery') {
    if (includesAnyTerm(lowered, ['fast', 'second'])) return 'Seeing extremely fast events'
    return 'A new science finding'
  }

  if (conceptKey === 'sports moment') return 'Replay in sports'
  if (conceptKey === 'pop culture trend') return 'Trends people follow'
  if (conceptKey === 'human behavior') return 'Helpful daily habits'

  return normalizeTopicFallback(item)
}

function normalizeTopicFallback(item) {
  const lowered = (item.title || '').toLowerCase()

  if (includesAnyTerm(lowered, ['school', 'students', 'class'])) {
    return 'A classroom-ready real-world topic'
  }

  if (includesAnyTerm(lowered, ['water', 'weather', 'planet', 'animal', 'robot'])) {
    return 'A real-world problem to explore'
  }

  return 'A real-world idea to discuss'
}
