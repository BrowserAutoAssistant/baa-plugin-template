import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolvePluginPipeline } from '@browser-auto-assistant/sdk'
import { loadProjectInterface, resolveTaskOverrides } from '@browser-auto-assistant/core/testing'
import { projectPlugin } from '../src/index'

describe('my-baa-plugin', () => {
  it('loads interface.json and matches every task entry against the merged pipeline', () => {
    const pipeline = resolvePluginPipeline(projectPlugin)
    const projectInterface = loadProjectInterface(resolve('interface.json'), pipeline)

    expect(projectInterface.task).toHaveLength(1)
    expect(projectInterface.task[0]?.entry).toBe('open_demo')

    const resolved = resolveTaskOverrides(projectInterface, 'greeting', {
      greeting_text: { message: 'Custom text' }
    })
    expect(resolved.overrides.fill_greeting?.params?.message).toBe('Custom text')
  })
})
