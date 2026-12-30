import { Actions, definePipeline, Recognizers } from '@browser-auto-assistant/sdk'
import {
  clickRecognized,
  readBookDetails,
  reportBookDetails,
  type BookDetailState
} from '../custom/action/bookshop'
import {
  bookLink,
  bookshopUrl,
  categoryHeading,
  categoryLink,
  nextPageLink,
  productInformation,
  recognizeBookshopPage
} from '../custom/recognize/bookshop'

const mysteryTitle = 'The Mysterious Affair at Styles (Hercule Poirot #1)'

export const lookupMysteryBookPipeline = definePipeline<BookDetailState>()({
  lookup_mystery_book: {
    name: 'Open Books to Scrape',
    action: Actions.navigate(bookshopUrl),
    next: ['lookup_open_mystery']
  },
  lookup_open_mystery: {
    name: 'Open the Mystery category',
    recognize: categoryLink('mystery_3'),
    action: clickRecognized,
    next: ['lookup_check_category']
  },
  lookup_check_category: {
    name: 'Confirm the Mystery category is open',
    recognize: categoryHeading('Mystery'),
    next: ['lookup_click_next']
  },
  lookup_click_next: {
    name: 'Click next',
    recognize: Recognizers.selectorVisible(nextPageLink),
    action: clickRecognized,
    next: ['lookup_check_second_page']
  },
  lookup_check_second_page: {
    name: 'Confirm Mystery page 2 is open',
    recognize: Recognizers.all(
      categoryHeading('Mystery'),
      recognizeBookshopPage(() => 2)
    ),
    focus: 'Opened Mystery page 2',
    next: ['lookup_open_book'],
    onError: ['lookup_book_missing']
  },
  lookup_open_book: {
    name: 'Open The Mysterious Affair at Styles',
    recognize: bookLink(mysteryTitle),
    action: clickRecognized,
    next: ['lookup_read_details']
  },
  lookup_read_details: {
    name: 'Read the book details',
    recognize: productInformation,
    action: readBookDetails,
    next: ['lookup_check_title']
  },
  lookup_check_title: {
    name: 'Verify the book title',
    action: (ctx) => {
      if (ctx.state.details?.title !== mysteryTitle) {
        ctx.failTask(`Expected the details page for ${mysteryTitle}.`)
      }
    },
    next: ['lookup_report_details']
  },
  lookup_report_details: {
    name: 'Report the title, price, and availability',
    action: reportBookDetails
  },
  lookup_book_missing: {
    name: 'Report that the book was not found',
    action: Actions.failTask(`Could not find ${mysteryTitle} on Mystery page 2.`)
  }
})
