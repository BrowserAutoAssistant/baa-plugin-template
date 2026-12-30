import {
  Actions,
  Recognizers,
  definePipeline,
  defineProjectPlugin
} from '@browser-auto-assistant/sdk'

const demoPageUrl =
  'data:text/html;charset=utf-8,' +
  encodeURIComponent('<title>BAA Plugin Demo</title><label>Greeting <input id="greeting"></label>')

const greetingPipeline = definePipeline({
  open_demo: {
    action: Actions.navigate(demoPageUrl),
    next: ['fill_greeting']
  },
  fill_greeting: {
    recognize: Recognizers.selectorVisible('#greeting'),
    action: async (ctx, match) => {
      const message = String(ctx.params.message ?? 'Hello, BAA!')
      await Actions.fill('#greeting', message)(ctx, match)
      ctx.log('info', `Filled greeting: ${message}`)
    }
  }
})

export const projectPlugin = defineProjectPlugin({
  id: 'my-baa-plugin',
  name: 'My BAA Plugin',
  pipelines: [greetingPipeline]
})
