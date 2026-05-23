import { buildTeacherBriefingResult } from '../buildTeacherBriefing'
import { rankHeadlines } from '../../headlines/ranking'
import { formatBriefingSnapshot, formatPreviewSummary } from './previewFormatter'
import { sampleStories } from './sampleStories'

function buildPreviewEntries(mode) {
  return rankHeadlines(sampleStories, mode).map((rankedStory) => ({
    mode,
    rankedStory,
    briefingResult: buildTeacherBriefingResult(rankedStory, mode),
  }))
}

export function runBriefingPreview() {
  const modes = ['3-5', '6-8']
  const entries = modes.flatMap(buildPreviewEntries)

  const output = [
    formatPreviewSummary(entries),
    ...entries.map(formatBriefingSnapshot),
  ].join('\n')

  console.log(output)
  return {
    entries,
    output,
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runBriefingPreview()
}
