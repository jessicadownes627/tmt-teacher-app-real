import { detectConcept } from './concepts'
import { includesAnyTerm } from './text'

const blockedTerms = [
  'war',
  'weapon',
  'missile',
  'attack',
  'killed',
  'death',
  'dead',
  'murder',
  'shooting',
  'bomb',
  'conflict',
  'election',
  'senate',
  'parliament',
  'president',
  'prime minister',
  'protest',
  'military',
  'army',
  'hostage',
]

const elementaryBlockedTerms = [
  'obesity',
  'drug',
  'drugs',
  'insurance',
  'hospital',
  'disease',
  'virus',
  'debt',
  'tax',
  'policy',
  'policies',
  'economy',
  'economic',
  'market',
  'inflation',
  'bank',
  'lawsuit',
  'court',
  'crime',
  'prison',
  'border',
  'refugee',
  'refugees',
  'migrant',
  'migrants',
  'immigration',
  'immigrant',
  'crisis',
  'disaster',
  'government',
  'minister',
  'leader',
  'leaders',
  'vote',
  'voting',
  'rights',
  'protest',
  'poverty',
  'homeless',
  'racism',
  'gender',
  'abortion',
  'police',
  'jail',
  'trauma',
  'mental health',
  'depression',
  'anxiety',
]

const middleBlockedTerms = [
  'suicide',
  'overdose',
  'abuse',
  'trafficking',
  'terror',
  'graphic',
  'tariff',
  'tariffs',
  'institution',
  'institutions',
]

const classroomSafetyTerms = [
  'murder',
  'killing',
  'killed',
  'kill',
  'homicide',
  'sexual',
  'sex ',
  'sex-',
  'sexually',
  'porn',
  'rape',
  'molestation',
  'drugs',
  'drug',
  'cocaine',
  'heroin',
  'fentanyl',
  'meth',
  'overdose',
  'shooting',
  'gun violence',
  'stabbing',
  'explicit violence',
  'assault',
]

const classroomSafetyPhrases = [
  ['victim', 'found'],
  ['charged', 'with'],
  ['arrested', 'for'],
  ['investigation', 'into'],
]

const elementaryAllowedConcepts = new Set([
  'animal behavior',
  'space discovery',
  'environmental change',
  'new technology',
  'creative invention',
  'sports moment',
  'pop culture trend',
  'human behavior',
])

const middleAllowedConcepts = new Set([
  'animal behavior',
  'space discovery',
  'environmental change',
  'new technology',
  'science discovery',
  'creative invention',
  'sports moment',
  'pop culture trend',
  'human behavior',
])

const blockedCountryTerms = [
  'afghanistan',
  'africa',
  'argentina',
  'asia',
  'australia',
  'brazil',
  'canada',
  'china',
  'europe',
  'france',
  'gaza',
  'germany',
  'haiti',
  'india',
  'iran',
  'iraq',
  'israel',
  'italy',
  'japan',
  'korea',
  'mexico',
  'palestine',
  'russia',
  'sudan',
  'syria',
  'taiwan',
  'uk',
  'ukraine',
  'united kingdom',
  'united states',
  'us ',
  'u.s.',
]

function getAudienceMode(mode) {
  return mode === 'esl' ? '3-5' : mode
}

export function isHeadlineAllowedForMode(item, mode) {
  const audienceMode = getAudienceMode(mode)
  const sourceText = (item.title || '').toLowerCase()
  const conceptKey = detectConcept(sourceText)

  if (!conceptKey) {
    return false
  }

  if (audienceMode === '3-5') {
    if (!elementaryAllowedConcepts.has(conceptKey)) {
      return false
    }

    if (includesAnyTerm(sourceText, elementaryBlockedTerms)) {
      return false
    }

    if (includesAnyTerm(sourceText, blockedCountryTerms)) {
      return false
    }
  }

  if (audienceMode === '6-8') {
    if (!middleAllowedConcepts.has(conceptKey)) {
      return false
    }

    if (includesAnyTerm(sourceText, middleBlockedTerms)) {
      return false
    }
  }

  return !includesAnyTerm(sourceText, blockedTerms)
}

export function filterForClassroomSafety(items) {
  return items.filter((item) => {
    const sourceText = `${item.title || ''} ${item.description || ''}`.toLowerCase()
    const hasBlockedTerm = classroomSafetyTerms.some((term) => sourceText.includes(term))
    const hasBlockedPhrase = classroomSafetyPhrases.some((parts) =>
      parts.every((part) => sourceText.includes(part))
    )

    return !hasBlockedTerm && !hasBlockedPhrase
  })
}
