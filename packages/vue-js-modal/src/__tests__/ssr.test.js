// @vitest-environment node
//
// Server rendering, with no DOM. Replaces the manual examples/nuxt app.
import Vue from 'vue'
import { createRenderer } from 'vue-server-renderer'
import { describe, expect, it } from 'vitest'

import VModal from '../index.js'

const render = (template, setup = {}) => {
  const LocalVue = Vue.extend()
  const app = new LocalVue({ template, ...setup })
  return createRenderer().renderToString(app)
}

describe('server rendering', () => {
  it('runs without window or document', () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
  })

  it('installs the plugin and renders closed modals and the dialog', async () => {
    Vue.use(VModal, { dialog: true })

    const html = await render(`
      <div id="app">
        <modal name="static">Hello</modal>
        <v-dialog />
      </div>
    `)

    expect(html).toContain('id="app"')
    // Closed modals render nothing but their placeholder comment.
    expect(html).not.toContain('Hello')
    expect(html).not.toContain('vm--modal')
  })

  it('accepts $modal calls during render without touching the DOM', async () => {
    const html = await render('<p>{{ status }}</p>', {
      data: () => ({ status: '' }),
      serverPrefetch() {
        this.$modal.show('static')
        this.$modal.hide('static')
        this.$modal.hideAll()
        this.status = 'ok'
      }
    })

    expect(html).toContain('ok')
  })
})
