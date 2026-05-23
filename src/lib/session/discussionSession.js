import { fallbackHeadlines } from '../headlines/fallbackHeadlines'
import { rememberConceptPresented, rememberHeadlinePresented } from '../headlines/ranking'
import { buildCardPool } from '../cards/buildCardPool'

export function createDiscussionSession({ headlines, mode }) {
  const cards = buildCardPool(headlines, mode)
  const safeCards = cards.length ? cards : buildCardPool(fallbackHeadlines, mode)

  if (safeCards[0]?.realHeadline) {
    rememberHeadlinePresented(safeCards[0].realHeadline)
  }
  if (safeCards[0]?.conceptKey) {
    rememberConceptPresented(safeCards[0].conceptKey)
  }

  return {
    mode,
    index: 0,
    cards: safeCards,
  }
}

export function getCurrentSessionCard(session) {
  return session.cards[session.index] || null
}

export function advanceDiscussionSession(session) {
  if (!session.cards.length) {
    return session
  }

  const nextSession = {
    ...session,
    index: (session.index + 1) % session.cards.length,
  }

  const nextCard = nextSession.cards[nextSession.index]
  if (nextCard?.realHeadline) {
    rememberHeadlinePresented(nextCard.realHeadline)
  }
  if (nextCard?.conceptKey) {
    rememberConceptPresented(nextCard.conceptKey)
  }

  return nextSession
}
