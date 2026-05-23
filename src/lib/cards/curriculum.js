import { includesAnyTerm } from './text'

const curriculumMap = {
  '3-5': {
    science: ['weather', 'cloud', 'clouds', 'magnet', 'magnets', 'plant', 'plants', 'animal', 'animals', 'habitat', 'habitats', 'pollination', 'pollinator', 'pollinators', 'magnetism', 'moon', 'planet', 'nasa'],
    socialStudies: ['native american', 'explorer', 'explorers', 'sacajawea', 'early humans', 'ancient', 'community', 'map', 'tradition', 'culture'],
    technology: ['robot', 'robots', 'ai', 'computer', 'computers', 'space', 'nasa', 'machine', 'device', 'tool'],
    generalKnowledge: ['animal', 'animals', 'nature', 'forest', 'ocean', 'river', 'bird', 'birds', 'habitat', 'habitats', 'people', 'community', 'human', 'helping', 'kindness'],
  },
  '6-8': {
    science: ['weather', 'climate', 'energy', 'ecosystem', 'ecosystems', 'species', 'habitat', 'habitats', 'planet', 'space', 'nasa', 'astronaut', 'science', 'research', 'discovery'],
    socialStudies: ['history', 'ancient', 'civilization', 'culture', 'society', 'community', 'government', 'election', 'rights', 'citizen', 'citizens', 'migration', 'explorer', 'explorers'],
    technology: ['robot', 'robots', 'ai', 'computer', 'computers', 'software', 'app', 'apps', 'digital', 'device', 'devices', 'internet', 'cyber', 'nasa', 'space'],
    generalKnowledge: ['animal', 'animals', 'nature', 'human', 'people', 'world', 'trend', 'music', 'movie', 'show', 'sports', 'team', 'health', 'friend', 'friends'],
  },
}

function getAudienceMode(mode) {
  return mode === 'esl' ? '3-5' : mode
}

export function getCurriculumMatch(item, mode) {
  const map = curriculumMap[getAudienceMode(mode)]

  if (!map) {
    return { curriculumCategory: 'generalKnowledge', curriculumMatches: 0 }
  }

  const sourceText = `${item.title || ''} ${item.description || ''}`.toLowerCase()
  let bestCategory = 'generalKnowledge'
  let bestMatches = 0

  Object.entries(map).forEach(([category, keywords]) => {
    const matches = keywords.filter((keyword) => sourceText.includes(keyword)).length

    if (matches > bestMatches) {
      bestCategory = category
      bestMatches = matches
    }
  })

  if (!bestMatches && includesAnyTerm(sourceText, ['community', 'school', 'students', 'focus', 'kindness'])) {
    return { curriculumCategory: 'generalKnowledge', curriculumMatches: 1 }
  }

  return {
    curriculumCategory: bestCategory,
    curriculumMatches: bestMatches,
  }
}
