import { defineProjectPlugin } from '@browser-auto-assistant/sdk'
import { countMysteryBooksPipeline } from './pipelines/count-mystery-books'
import { findCheapestTravelBookPipeline } from './pipelines/find-cheapest-travel-book'
import { lookupMysteryBookPipeline } from './pipelines/lookup-mystery-book'

export const projectPlugin = defineProjectPlugin({
  id: 'my-baa-plugin',
  name: 'My BAA Plugin',
  pipelines: [lookupMysteryBookPipeline, countMysteryBooksPipeline, findCheapestTravelBookPipeline]
})
