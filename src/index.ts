import { Actions, definePipeline, defineProjectPlugin } from '@browser-auto-assistant/sdk'

const examplePipeline = definePipeline({
  open_example: {
    action: Actions.navigate('https://example.com')
  }
})

export const projectPlugin = defineProjectPlugin({
  id: 'my-baa-plugin',
  name: 'My BAA Plugin',
  pipelines: [examplePipeline]
})
