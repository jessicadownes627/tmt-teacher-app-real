export function sample(list) {
  return list[Math.floor(Math.random() * list.length)]
}

export function sentenceCase(text) {
  if (!text) {
    return ''
  }

  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function stripHtml(text = '') {
  return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function normalizeHeadline(text = '') {
  return stripHtml(text)
    .replace(/\s+-\s+.+$/, '')
    .replace(/\s+\|\s+.+$/, '')
    .replace(/["“”]/g, '')
    .trim()
}

export function includesAnyTerm(text = '', terms = []) {
  const lowered = text.toLowerCase()
  return terms.some((term) => lowered.includes(term.toLowerCase()))
}

export function countWords(text = '') {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function pickKeyword(text = '', keywords = [], fallback = '') {
  const lowered = text.toLowerCase()
  return keywords.find((keyword) => lowered.includes(keyword)) || fallback
}
