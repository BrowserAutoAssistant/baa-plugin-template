import { Actions, definePipeline, Recognizers } from '@browser-auto-assistant/sdk'
import {
  cheapestInStock,
  clickRecognized,
  isInStock,
  readBookDetails,
  readTravelBooks,
  reportBookDetails,
  type TravelBookState
} from '../custom/action/bookshop'
import {
  bookLink,
  bookshopUrl,
  categoryHeading,
  categoryLink,
  nextPageLink,
  productInformation
} from '../custom/recognize/bookshop'

export const findCheapestTravelBookPipeline = definePipeline<TravelBookState>()({
  find_cheapest_travel_book: {
    name: 'Open Books to Scrape',
    action: Actions.navigate(bookshopUrl),
    next: ['travel_open_category'],
  },
  travel_open_category: {
    name: 'Open the Travel category',
    recognize: categoryLink('travel_2'),
    action: clickRecognized,
    next: ['travel_check_category']
  },
  travel_check_category: {
    name: 'Confirm the single-page Travel category is open',
    recognize: Recognizers.all(categoryHeading('Travel'), Recognizers.selectorHidden(nextPageLink)),
    next: ['travel_read_books']
  },
  travel_read_books: {
    name: 'Read travel book titles, prices, and availability',
    action: readTravelBooks,
    next: ['travel_select_cheapest']
  },
  travel_select_cheapest: {
    name: 'Select the lowest-priced in-stock travel book',
    action: (ctx) => {
      const cheapest = cheapestInStock(ctx.state.books!)
      if (!cheapest) ctx.failTask('No in-stock books were found in the Travel category.')

      ctx.state.cheapest = cheapest
    },
    focus: 'Selected {state.cheapest.title} at {state.cheapest.price}',
    next: ['travel_open_book'],
    onError: ['travel_book_missing']
  },
  travel_open_book: {
    name: 'Open the selected travel book',
    recognize: (ctx) => bookLink(ctx.state.cheapest!.title)(ctx),
    action: clickRecognized,
    next: ['travel_read_details']
  },
  travel_read_details: {
    name: 'Read the selected book details',
    recognize: productInformation,
    action: readBookDetails,
    next: ['travel_check_details']
  },
  travel_check_details: {
    name: 'Verify the title, price, and stock against the selected book',
    action: (ctx) => {
      const { details, cheapest } = ctx.state
      if (!details || !cheapest || details.title !== cheapest.title ||
        details.price !== cheapest.price || !isInStock(details.availability)) {
        ctx.failTask('The book details do not match the selected in-stock Travel listing.')
      }
    },
    next: ['travel_report_details']
  },
  travel_report_details: {
    name: 'Report the title, price, and availability',
    action: reportBookDetails
  },
  travel_book_missing: {
    name: 'Report that the selected book was not found',
    action: Actions.failTask('Could not locate the selected book in the Travel list.')
  }
})
