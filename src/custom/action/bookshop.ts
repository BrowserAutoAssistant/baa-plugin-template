import type { Action, WorkflowDataStore } from '@browser-auto-assistant/sdk'
import { bookCards } from '../recognize/bookshop'

interface BookDetails {
  title: string
  price: string
  availability: string
}

export interface BookDetailState extends WorkflowDataStore {
  details?: BookDetails
}

export interface BookCard {
  title: string
  price: string
  availability: string
}

export interface TravelBookState extends BookDetailState {
  books?: BookCard[]
  cheapest?: BookCard
}

export const clickRecognized: Action = async (_, match) => {
  await match.locator!.click({ timeout: 10_000 })
}

export const readBookDetails: Action<BookDetailState> = async (ctx) => {
  const page = await ctx.requirePage()
  const details = await page.locator('article.product_page').evaluate((product) => {
    const fields = new Map(
      Array.from(product.querySelectorAll('table.table-striped tr'), (row) => [
        row.querySelector('th')?.textContent?.trim(),
        row.querySelector('td')?.textContent?.trim()
      ])
    )
    return {
      title: product.querySelector('.product_main h1')?.textContent?.trim() ?? '',
      price: fields.get('Price (incl. tax)') ?? '',
      availability: fields.get('Availability') ?? ''
    }
  }, undefined, { timeout: 5_000 })

  if (!details.title || priceInPence(details.price) === undefined || !details.availability) {
    ctx.failTask('The book details are missing a title, a valid GBP price, or an availability status.')
  }
  ctx.state.details = details
}

export const reportBookDetails: Action<BookDetailState> = (ctx) => {
  const { title, price, availability } = ctx.state.details!
  ctx.log('info', `${title} · ${price} · ${availability}`)
}

export const readTravelBooks: Action<TravelBookState> = async (ctx) => {
  const page = await ctx.requirePage()
  const books = await page.locator(bookCards).evaluateAll((cards) =>
    cards.map((card) => ({
      title: card.querySelector('h3 a')?.getAttribute('title')?.trim() ?? '',
      price: card.querySelector('.price_color')?.textContent?.trim() ?? '',
      availability: card.querySelector('.availability')?.textContent?.trim() ?? ''
    }))
  )

  if (!books.length || books.some((book) =>
    !book.title || priceInPence(book.price) === undefined || !book.availability
  )) {
    ctx.failTask('The Travel list is empty or contains a card with incomplete book data.')
  }
  ctx.state.books = books
}

export function priceInPence(price: string): number | undefined {
  const match = /^£(\d+)\.(\d{2})$/.exec(price)
  if (!match) return undefined

  const pence = Number(match[1]) * 100 + Number(match[2])
  return Number.isSafeInteger(pence) ? pence : undefined
}

export function isInStock(availability: string): boolean {
  return /^In stock(?:\s*\(|$)/i.test(availability)
}

export function cheapestInStock(books: BookCard[]): BookCard | undefined {
  let cheapest: BookCard | undefined
  let cheapestPrice = Infinity
  for (const book of books) {
    const price = priceInPence(book.price)
    if (isInStock(book.availability) && price !== undefined && price < cheapestPrice) {
      cheapest = book
      cheapestPrice = price
    }
  }
  return cheapest
}
