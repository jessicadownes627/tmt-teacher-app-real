import { fallbackHeadlines } from './fallbackHeadlines'
import { rssFeeds } from './feedConfig'
import { normalizeHeadline } from '../cards/text'

function normalizeSourceName(source = '') {
  return String(source).replace(/\s+/g, ' ').trim() || 'Live feed'
}

function normalizeHeadlineItem(item, fallbackSource = '') {
  return {
    source: normalizeSourceName(item.source || fallbackSource),
    title: item.title || '',
    link: item.link || item.url || '',
    displayDate: item.displayDate || item.pubDate || '',
    sourceType: item.sourceType || 'rss',
    isFallback: Boolean(item.isFallback),
  }
}

function dedupeHeadlineItems(items) {
  const deduped = new Map()

  items.forEach((item) => {
    const normalized = normalizeHeadlineItem(item)
    if (!normalized.title) {
      return
    }

    const key = `${normalizeHeadline(normalized.title).toLowerCase()}::${normalized.link || ''}`
    const existing = deduped.get(key)

    if (!existing) {
      deduped.set(key, normalized)
      return
    }

    if (existing.sourceType === 'discovery' && normalized.sourceType !== 'discovery') {
      deduped.set(key, normalized)
      return
    }

    if (existing.isFallback && !normalized.isFallback) {
      deduped.set(key, normalized)
    }
  })

  return Array.from(deduped.values())
}

export function mapFeedItems(json, feed) {
  const items = json.items || json.channel?.item || []

  return items
    .map((item) =>
      normalizeHeadlineItem(
        {
          source: feed.name,
          title: item.title || '',
          link: item.link || item.guid || '',
          displayDate: item.pubDate || item.published || '',
          sourceType: feed.tier === 'discovery' ? 'discovery' : 'rss',
        },
        feed.name
      )
    )
    .filter((item) => item.title)
}

export async function fetchFeed(feed) {
  const proxyUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`
  const response = await fetch(proxyUrl)

  if (!response.ok) {
    throw new Error(`Feed failed: ${feed.name}`)
  }

  const data = await response.json()
  return mapFeedItems(data, feed)
}

export async function loadHeadlines() {
  try {
    const results = await Promise.allSettled(rssFeeds.map(fetchFeed))
    const successfulFeeds = results
      .filter((result) => result.status === 'fulfilled')
      .flatMap((result) => result.value)

    const deduped = dedupeHeadlineItems(successfulFeeds)
    if (deduped.length) {
      return deduped
    }
  } catch {
    // Fall through to built-in fallback headlines.
  }

  return dedupeHeadlineItems(fallbackHeadlines.map((item) => normalizeHeadlineItem(item)))
}
