import { Recognizers, type Recognizer, type WorkflowDataStore } from '@browser-auto-assistant/sdk'

export const bookshopUrl = 'https://books.toscrape.com/'
export const bookCards = 'article.product_pod'
export const nextPageLink = '.pager .next a'

export interface BookshopPagination {
  page: number
  totalPages: number
}

export function recognizeBookshopPage<TState extends WorkflowDataStore>(
  expectedPage: (state: TState) => number,
  expectedTotalPages?: (state: TState) => number | undefined
): Recognizer<TState> {
  return async (ctx) => {
    const page = ctx.browser.getActivePage()
    if (!page) return { matched: false, reason: 'No active page' }

    const indicators = await page.locator('.pager .current').allTextContents()
    const match = /^Page\s+(\d+)\s+of\s+(\d+)$/.exec(indicators[0]?.trim() ?? '')
    if (!match || indicators.length !== 1) {
      return { matched: false, reason: 'The page number is unavailable' }
    }

    const data = { page: Number(match[1]), totalPages: Number(match[2]) }
    const expected = expectedPage(ctx.state)
    const expectedTotal = expectedTotalPages?.(ctx.state)
    const matched = data.page === expected && data.totalPages >= expected &&
      (expectedTotal === undefined || data.totalPages === expectedTotal)
    const expectedLabel = expectedTotal === undefined ? `${expected}` : `${expected} of ${expectedTotal}`
    return { matched, data, reason: `Expected page ${expectedLabel}, saw ${data.page} of ${data.totalPages}` }
  }
}

export function categoryLink(category: 'mystery_3' | 'travel_2') {
  return Recognizers.selectorVisible(`.side_categories a[href$="/${category}/index.html"]`)
}

export function categoryHeading(category: 'Mystery' | 'Travel') {
  return Recognizers.selectorVisible(`.page-header h1:text-is("${category}")`)
}

export function bookLink(title: string) {
  return Recognizers.selectorVisible(`${bookCards} h3 a[title=${JSON.stringify(title)}]`)
}

export const productInformation = Recognizers.selectorVisible('article.product_page table.table-striped')
