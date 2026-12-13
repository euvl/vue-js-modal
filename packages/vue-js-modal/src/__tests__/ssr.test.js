// @vitest-environment node
//
// Server rendering, with no DOM.
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'

import VModal, { Modal, Dialog } from '../index.js'

const render = (component, options = { dialog: true }) => {
  const app = createSSRApp(component)
  app.use(VModal, options)
  return renderToString(app)
}

describe('server rendering', () => {
  it('runs without window or document', () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
  })

  it('renders closed modals and the dialog as placeholders', async () => {
    const html = await render({
      render: () =>
        h('div', { id: 'app' }, [
          h(Modal, { name: 'static' }, () => 'Hello'),
          h(Dialog)
        ])
    })

    expect(html).toContain('id="app"')
    expect(html).not.toContain('Hello')
    expect(html).not.toContain('vm--modal')
  })

  it('accepts $modal calls during render without touching the DOM', async () => {
    const html = await render({
      data: () => ({ status: '' }),
      async serverPrefetch() {
        this.$modal.show('static')
        this.$modal.show({ render: () => h('div') })
        this.$modal.hide('static')
        this.$modal.hideAll()
        this.status = 'ok'
      },
      render() {
        return h('p', this.status)
      }
    })

    expect(html).toContain('ok')
  })
})
