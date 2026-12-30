import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolvePluginPipeline } from '@browser-auto-assistant/sdk'
import { loadProjectInterface } from '@browser-auto-assistant/core/testing'
import { projectPlugin } from '../src/index'

describe('my-baa-plugin', () => {
  it('loads interface.json and matches every task entry against the merged pipeline', () => {
    const pipeline = resolvePluginPipeline(projectPlugin)
    const projectInterface = loadProjectInterface(resolve('interface.json'), pipeline)

    expect(projectInterface.task.map(({ name, entry }) => ({ name, entry }))).toEqual([
      { name: 'lookup_mystery_book', entry: 'lookup_mystery_book' },
      { name: 'count_mystery_books', entry: 'count_mystery_books' },
      { name: 'find_cheapest_travel_book', entry: 'find_cheapest_travel_book' }
    ])
    for (const { entry } of projectInterface.task) {
      expect(pipeline[entry]?.action).toBeTypeOf('function')
    }
  })
})
