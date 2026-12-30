import {
  Actions,
  definePipeline,
  Recognizers,
  type WorkflowDataStore
} from '@browser-auto-assistant/sdk'
import { clickRecognized } from '../custom/action/bookshop'
import {
  bookCards,
  bookshopUrl,
  categoryHeading,
  categoryLink,
  nextPageLink,
  recognizeBookshopPage,
  type BookshopPagination
} from '../custom/recognize/bookshop'

interface MysteryCountState extends WorkflowDataStore {
  pageToCount?: BookshopPagination
  lastPage?: BookshopPagination
  totalBooks?: number
}

export const countMysteryBooksPipeline = definePipeline<MysteryCountState>()({
  count_mystery_books: {
    name: 'Open Books to Scrape',
    action: Actions.navigate(bookshopUrl),
    next: ['count_open_mystery']
  },
  count_open_mystery: {
    name: 'Open the Mystery category',
    recognize: categoryLink('mystery_3'),
    action: clickRecognized,
    next: ['count_check_category']
  },
  count_check_category: {
    name: 'Confirm the Mystery category is open',
    recognize: categoryHeading('Mystery'),
    next: ['count_read_page'],
    onError: ['count_pagination_failed']
  },
  count_read_page: {
    name: 'Read the next uncounted page number',
    recognize: recognizeBookshopPage(
      (state: MysteryCountState) => (state.lastPage?.page ?? 0) + 1,
      (state) => state.lastPage?.totalPages
    ),
    action: (ctx, match) => {
      ctx.state.pageToCount = match.data as BookshopPagination
    },
    maxVisits: 10,
    next: ['count_add_page_books']
  },
  count_add_page_books: {
    name: 'Count and add the books on this page',
    action: async (ctx) => {
      const page = await ctx.requirePage()
      const books = await page.locator(bookCards).count()
      if (!books) ctx.failTask('No book cards were found on the current Mystery page.')

      ctx.state.totalBooks = (ctx.state.totalBooks ?? 0) + books
      ctx.state.lastPage = ctx.state.pageToCount!
    },
    focus: 'Counted Mystery page {state.lastPage.page} · {state.totalBooks} books so far',
    next: ['count_click_next', 'count_report_total'],
    onError: ['count_pagination_failed']
  },
  count_click_next: {
    name: 'Click next if another page remains',
    recognize: (ctx) => {
      const { page, totalPages } = ctx.state.lastPage!
      return page < totalPages
        ? Recognizers.selectorVisible(nextPageLink)(ctx)
        : { matched: false, reason: 'Already on the last page' }
    },
    action: clickRecognized,
    next: ['count_check_category'],
    onError: ['count_pagination_failed']
  },
  count_report_total: {
    name: 'Report the accumulated book count on the last page',
    recognize: (ctx) => {
      const { page, totalPages } = ctx.state.lastPage!
      return page === totalPages
        ? Recognizers.selectorHidden(nextPageLink)(ctx)
        : { matched: false, reason: 'More pages remain' }
    },
    action: (ctx) => {
      ctx.log('info', `Mystery total · ${ctx.state.lastPage!.page} pages · ${ctx.state.totalBooks} books`)
    }
  },
  count_pagination_failed: {
    name: 'Report inconsistent Mystery pagination',
    action: Actions.failTask('Mystery pagination did not advance to the expected page or disagreed with the next link.')
  }
})
