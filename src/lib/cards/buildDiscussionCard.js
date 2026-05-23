import { buildSimpleTopic, detectConcept, getTopicType } from './concepts'
import { getCurriculumMatch } from './curriculum'
import { includesAnyTerm, normalizeHeadline, pickKeyword, sample, sentenceCase } from './text'

function getScenarioVariant(mode) {
  if (mode === 'esl') {
    return 'support'
  }
  if (mode === '3-5') {
    return 'younger'
  }
  return 'default'
}

function getQuestionSet(focus, style, mode) {
  if (mode === 'esl') {
    return {
      questions: [
        `Do you think ${focus} is good or bad?`,
        `Would you choose ${focus} or not?`,
        `Is ${focus} helpful or not?`,
      ],
      followUps: ['What is one good thing?', 'What is one problem?', 'Do you agree or disagree?'],
      quickWrite: sample([
        'Explain your choice in one sentence.',
        'Write one reason for your opinion.',
        'Tell what you think and why.',
      ]),
    }
  }

  if (style === 'decision') {
    return {
      questions:
        mode === '3-5'
          ? [
              `Would you choose ${focus} or not?`,
              `Should people choose ${focus} or something else?`,
              `Would you try ${focus} or stay with the usual way?`,
            ]
          : [
              `Would you choose ${focus} or a different option?`,
              `Should people choose ${focus}, or be more careful first?`,
              `If you had to choose, would you pick ${focus} or something safer?`,
            ],
      followUps: ['Can you give an example?', 'What might change your mind?', 'Which choice sounds stronger to you?'],
      quickWrite: sample([
        'Explain your choice.',
        'Write which option you would choose and why.',
        'Tell which side sounds better to you.',
      ]),
    }
  }

  return {
    questions:
      mode === '3-5'
        ? [
            `Do you think ${focus} is a good idea?`,
            `Do you think ${focus} matters?`,
            `What do you think about ${focus}?`,
          ]
        : [
            `Do you think ${focus} is a good idea? Why or why not?`,
            `Do you think ${focus} matters right now? Why or why not?`,
            `What is your opinion about ${focus}, and why?`,
          ],
    followUps: ['Can you give an example?', 'Do you agree or disagree?', 'What might change your mind?'],
    quickWrite: sample(['Explain your opinion.', 'Write what you think and why.', 'Share your view in two sentences.']),
  }
}

function splitFollowUpPrompt(prompt) {
  const punctuationMatch = prompt.match(/^(.{1,32}?[?:])\s+(.*)$/)
  if (punctuationMatch) {
    return {
      lead: punctuationMatch[1],
      rest: punctuationMatch[2],
    }
  }

  const words = prompt.trim().split(/\s+/)
  const leadCount = Math.min(3, words.length)

  return {
    lead: words.slice(0, leadCount).join(' '),
    rest: words.slice(leadCount).join(' '),
  }
}

function formatHeadlineFreshness(displayDate) {
  if (!displayDate) {
    return ''
  }

  const parsed = new Date(displayDate)
  if (Number.isNaN(parsed.getTime())) {
    return ''
  }

  const now = new Date()
  const diffMs = now.getTime() - parsed.getTime()
  if (diffMs < 0) {
    return ''
  }

  const diffDays = Math.floor(diffMs / 86400000)
  if (diffDays === 0) return 'Live'
  return ''
}

function formatHeadlineDate(displayDate) {
  if (!displayDate) {
    return ''
  }

  const parsed = new Date(displayDate)
  if (Number.isNaN(parsed.getTime())) {
    return ''
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function buildSourceMeta(item) {
  const source = item.source || 'Live feed'
  const formattedDate = formatHeadlineDate(item.displayDate)

  if (item.isFallback) {
    return source
  }

  if (formattedDate) {
    return `${source} • ${formattedDate}`
  }

  return source
}

function buildConceptSpecificFrame(item, conceptKey, mode) {
  const lowered = normalizeHeadline(item.title).toLowerCase()
  const variant = getScenarioVariant(mode)

  if (conceptKey === 'new technology') {
    if (lowered.includes('ai') && includesAnyTerm(lowered, ['write', 'writing', 'draft'])) {
      return {
        topic: 'AI helping with writing',
        whyItMatters: 'People are deciding when AI should help with writing.',
        normalQuestions:
          variant === 'younger'
            ? [
                'Would AI writing help be fair or unfair?',
                'Should AI help with writing or not?',
                'Would you use AI help or write alone?',
              ]
            : [
                'If AI made writing easier, would it still feel fair?',
                'If AI saved time, should students still do all the writing?',
                'If AI helps you write faster, what do you lose?',
              ],
      }
    }

    if (lowered.includes('robot')) {
      return {
        topic: 'Robots doing new jobs',
        whyItMatters: 'People are deciding where robots should help.',
        normalQuestions:
          variant === 'younger'
            ? [
                'Should robots help more or less?',
                'Is robot help good or bad?',
                'Would you choose robot help or human help?',
              ]
            : [
                'If robots made life easier, what jobs should stay human?',
                'If robots helped more, what might people give up?',
                'Would you trade human help for faster robot help?',
              ],
      }
    }
  }

  if (conceptKey === 'space discovery') {
    return {
      topic: buildSimpleTopic(item, conceptKey),
      whyItMatters: 'New space discoveries can change what people explore next.',
      normalQuestions:
        variant === 'younger'
          ? [
              'Should people explore space or focus on Earth?',
              'Is space exploration worth the cost or not?',
              'Would you choose space or Earth first?',
            ]
          : [
              'If space trips cost a lot, should we still explore Mars?',
              'If you had to choose, explore space or fix Earth first?',
              'If space missions grow, what should get less money?',
            ],
    }
  }

  if (conceptKey === 'animal behavior') {
    const animal = sentenceCase(
      pickKeyword(lowered, ['birds', 'bird', 'dogs', 'dog', 'cats', 'cat', 'whales', 'fish', 'wildlife', 'animals'], 'animals')
    )
    return {
      topic: `${animal} near people`,
      whyItMatters: 'This affects how people and animals share the same spaces.',
      normalQuestions:
        variant === 'younger'
          ? [
              `Should people protect ${animal.toLowerCase()} or move them?`,
              `Is sharing space with ${animal.toLowerCase()} good or bad?`,
              `Would you protect ${animal.toLowerCase()} or not?`,
            ]
          : [
              'If animals need space, should people give up some space too?',
              'If animals stay nearby, what should people change first?',
              `Would you protect ${animal.toLowerCase()} if it changed your routine?`,
            ],
    }
  }

  if (conceptKey === 'environmental change') {
    if (lowered.includes('plastic')) {
      return {
        topic: 'Cleaning plastic from water',
        whyItMatters: 'People are looking for better ways to protect water.',
        normalQuestions:
          variant === 'younger'
            ? [
                'Should people clean plastic now or wait?',
                'Is cleaner water worth the effort or not?',
                'Would you help clean it or not?',
              ]
            : [
                'If cleaning water costs more, should people still do it?',
                'If you had to choose, cheaper goods or cleaner water?',
                'What matters more: saving money or cleaner water?',
              ],
      }
    }

    return {
      topic: 'Big weather changes',
      whyItMatters: 'Weather changes can affect the choices people make every day.',
      normalQuestions:
        variant === 'younger'
          ? [
              'Should people change habits or stay the same?',
              'Is that important or not?',
              'Would you change your habits or not?',
            ]
          : [
              'If greener habits feel harder, should people still change?',
              'If helping Earth takes more effort, is it still worth it?',
              'What matters more: comfort now or helping later?',
            ],
    }
  }

  if (conceptKey === 'human behavior') {
    return {
      topic: buildSimpleTopic(item, conceptKey),
      whyItMatters: 'Small choices can change how people feel and act each day.',
      normalQuestions:
        variant === 'younger'
          ? [
              'Should people take short breaks or keep going?',
              'Is that a good habit or not?',
              'Would you try it or not?',
            ]
          : [
              'If short breaks help people focus, should schools use them more?',
              'Would you take a break now, or finish the work first?',
              'If a habit helps people focus, is it worth the time?',
            ],
    }
  }

  return null
}

export function buildDiscussionCard(item, mode) {
  const conceptKey = detectConcept(item.title || '')
  if (!conceptKey) {
    return null
  }

  const curriculum = getCurriculumMatch(item, mode)
  const topicType = getTopicType(item)
  const topic = buildSimpleTopic(item, conceptKey)
  const fallbackStyle = topicType === 'decisions' ? 'decision' : 'opinion'
  const genericSet = getQuestionSet(topic.toLowerCase(), fallbackStyle, mode)
  const specificFrame = buildConceptSpecificFrame(item, conceptKey, mode)

  const normalQuestions = specificFrame?.normalQuestions || genericSet.questions
  const followUps = genericSet.followUps
  const eslSet = getQuestionSet(topic.toLowerCase(), 'opinion', 'esl')
  const question = sample(normalQuestions)

  return {
    id: `${item.source}-${item.title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    curriculumCategory: curriculum.curriculumCategory,
    curationTag: '',
    topic: specificFrame?.topic || topic,
    whyItMatters: specificFrame?.whyItMatters || 'This shows how people respond to new ideas and changes.',
    sourceLine: item.isFallback ? 'FIRST FIVE TOPIC' : 'LIVE HEADLINE',
    realHeadline: item.title,
    sourceMeta: buildSourceMeta(item),
    freshness: formatHeadlineFreshness(item.displayDate),
    sourceLink: item.link || '',
    question,
    followUps: followUps.map(splitFollowUpPrompt),
    eslFollowUps: eslSet.followUps.map(splitFollowUpPrompt),
    teacherMove:
      mode === '3-5'
        ? 'Teacher move: Ask students to name one reason before they debate the tradeoff.'
        : 'Teacher move: Press for one example from the headline before students generalize.',
    eslTeacherMove:
      'Teacher move: Model one sentence frame first, then have partners rehearse before sharing.',
    quickWrite: specificFrame ? genericSet.quickWrite : genericSet.quickWrite,
    eslQuickWrite: eslSet.quickWrite,
    conceptKey,
  }
}
