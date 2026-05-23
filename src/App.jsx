import { useEffect, useState } from 'react'
import './App.css'
import { AppShell } from './components/AppShell'
import { EntryScreen } from './components/EntryScreen'
import { DiscussionCardScreen } from './components/DiscussionCardScreen'
import { loadHeadlines } from './lib/headlines/loadHeadlines'
import {
  advanceDiscussionSession,
  createDiscussionSession,
  getCurrentSessionCard,
} from './lib/session/discussionSession'

const modeLabels = {
  '3-5': 'Grades 3–5',
  '6-8': 'Grades 6–8',
  esl: 'Sentence starters',
}

const statusMessage = 'Ready for today’s discussion'

function App() {
  const [activeScreen, setActiveScreen] = useState('entry')
  const [mode, setMode] = useState('3-5')
  const [esl, setEsl] = useState(false)
  const [cardCount, setCardCount] = useState(0)
  const [headlines, setHeadlines] = useState([])
  const [session, setSession] = useState(null)

  useEffect(() => {
    let isMounted = true

    async function hydrateHeadlines() {
      const loadedHeadlines = await loadHeadlines()
      if (isMounted) {
        setHeadlines(loadedHeadlines)
      }
    }

    hydrateHeadlines()

    return () => {
      isMounted = false
    }
  }, [])

  const selectedCard = session ? getCurrentSessionCard(session) : null

  function startSession(nextMode) {
    setMode(nextMode)
    setEsl(nextMode === 'esl')
    setCardCount(0)
    setSession(createDiscussionSession({ headlines, mode: nextMode }))
    setActiveScreen('card')
  }

  function showNextCard() {
    setSession((currentSession) =>
      currentSession ? advanceDiscussionSession(currentSession) : currentSession
    )
    setCardCount((currentCount) => currentCount + 1)
  }

  function goBack() {
    setActiveScreen('entry')
  }

  function toggleSentenceStarters() {
    setEsl((currentValue) => !currentValue)
  }

  const paywallMessage =
    cardCount >= 3 ? 'Want unlimited prompts when your class needs it most?' : ''

  return (
    <AppShell statusMessage={statusMessage}>
      <EntryScreen
        isActive={activeScreen === 'entry'}
        onSelectMode={startSession}
      />

      <DiscussionCardScreen
        isActive={activeScreen === 'card'}
        modeLabel={esl ? 'Sentence starters on' : modeLabels[mode]}
        card={selectedCard}
        esl={esl}
        paywallMessage={paywallMessage}
        onBack={goBack}
        onShuffle={showNextCard}
        onToggleSentenceStarters={toggleSentenceStarters}
      />
    </AppShell>
  )
}

export default App
