import { WorkflowManager, type WorkflowSnapshot } from '@browser-auto-assistant/core/testing'
import type { Page } from 'playwright-core'
import { describe, expect, it, vi } from 'vitest'
import { cheapestInStock } from '../src/custom/action/bookshop'
import { bookCards, nextPageLink } from '../src/custom/recognize/bookshop'
import { countMysteryBooksPipeline } from '../src/pipelines/count-mystery-books'

async function runMysteryCount(advancePage: boolean) {
  let pageNumber = 0
  const count = vi.fn(() => pageNumber === 1 ? 20 : 12)
  const page = {
    goto: () => { pageNumber = 0 },
    locator: (selector: string) => {
      const target = {
        isVisible: async () => {
          if (selector === nextPageLink) return pageNumber === 1
          return selector.startsWith('.side_categories') ? pageNumber === 0 : pageNumber > 0
        },
        click: async () => {
          if (selector === nextPageLink) {
            if (advancePage) pageNumber = 2
          } else {
            pageNumber = 1
          }
        }
      }
      return {
        first: () => target,
        all: async () => await target.isVisible() ? [target] : [],
        allTextContents: async () => selector === '.pager .current' ? [`\n Page ${pageNumber} of 2 \n`] : [],
        count: async () => selector === bookCards ? count() : 0
      }
    }
  } as unknown as Page

  const manager = new WorkflowManager({ getActivePage: () => page, requireActivePage: async () => page })
  manager.register(Object.fromEntries(Object.entries(countMysteryBooksPipeline).map(([id, node]) => [
    id, { ...node, preDelayMs: 0, postDelayMs: 0, timeoutMs: 0 }
  ])))
  const messages: string[] = []
  manager.on('log', ({ message }: { message: string }) => messages.push(message))
  const finished = new Promise<WorkflowSnapshot>((resolve) => {
    manager.on('state', (state: WorkflowSnapshot) => {
      if (state.finishedAt) resolve(state)
    })
  })
  await manager.start('count_mystery_books')
  return { state: await finished, messages, count }
}

describe('Mystery pagination', () => {
  it('counts both pages and reports their combined total', async () => {
    const { state, messages, count } = await runMysteryCount(true)

    expect(state.runState).toBe('completed')
    expect(count).toHaveBeenCalledTimes(2)
    expect(messages).toContain('Mystery total · 2 pages · 32 books')
  })

  it('fails without recounting the first page when next does not advance', async () => {
    const { state, messages, count } = await runMysteryCount(false)

    expect(state.queue[0].status).toBe('failed')
    expect(state.error).toContain('Mystery pagination did not advance')
    expect(count).toHaveBeenCalledTimes(1)
    expect(messages.some((message) => message.startsWith('Mystery total'))).toBe(false)
  })
})

describe('Travel book selection', () => {
  it('compares prices numerically, skips out-of-stock books, and keeps the first tie', () => {
    const first = { title: 'First', price: '£9.99', availability: 'In stock' }

    expect(cheapestInStock([
      { title: 'Out of stock', price: '£1.00', availability: 'Out of stock' },
      { title: 'Expensive', price: '£10.00', availability: 'In stock' },
      first,
      { ...first, title: 'Second' }
    ])).toBe(first)
  })

  it('returns no candidate when every book is out of stock', () => {
    expect(cheapestInStock([
      { title: 'Unavailable', price: '£1.00', availability: 'Out of stock' }
    ])).toBeUndefined()
  })
})
