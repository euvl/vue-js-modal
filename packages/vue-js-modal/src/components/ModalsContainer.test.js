/**
 * Dynamic modals: $modal.show(Component, props, modalProps, events, slots)
 * renders through the ModalsContainer that the plugin mounts into <body>.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createApp, h } from 'vue'
import { createModalVue, setViewport, settle } from '../__tests__/helpers'

let app
let root

const Content = {
  name: 'Content',
  props: ['text'],
  emits: ['close'],
  render() {
    return h('div', { class: 'content' }, [
      h('span', { class: 'text' }, this.text),
      this.$slots.footer?.({ answer: 42 }),
      h('button', {
        class: 'close',
        onClick: () => this.$emit('close', { via: 'button' })
      })
    ])
  }
}

/** The dynamic modals the container renders, with the props they get. */
const containerModals = () =>
  (
    document.getElementById('modals-container')?.__vueParentComponent.subTree
      .children ?? []
  ).map(vnode => ({ modalAttrs: vnode.props }))

beforeEach(() => {
  setViewport(1000, 800)
  const { plugin } = createModalVue({ dynamicDefaults: { draggable: true } })
  app = createApp({ render: () => h('div') }).use(plugin)
  root = app.mount(document.createElement('div'))
})

afterEach(() => {
  app.unmount()
  document.body.innerHTML = ''
})

describe('dynamic modals', () => {
  it('isOpen(name) guards against showing the same modal twice (#810)', async () => {
    const showOnce = () => {
      if (!root.$modal.isOpen('profile')) {
        root.$modal.show(Content, { text: 'hi' }, { name: 'profile' })
      }
    }

    showOnce()
    showOnce() // same tick: queued, not rendered yet
    await settle()
    showOnce()
    await settle()

    expect(containerModals()).toHaveLength(1)
    expect(root.$modal.isOpen('profile')).toBe(true)

    root.$modal.hide('profile')
    await settle()
    expect(root.$modal.isOpen('profile')).toBe(false)
  })

  it('renders the component with its props inside a modal', async () => {
    root.$modal.show(Content, { text: 'hello' })
    await settle()

    const modal = document.querySelector('#modals-container .vm--modal')
    expect(modal.querySelector('.text').textContent).toBe('hello')
    expect(containerModals()).toHaveLength(1)
  })

  it('generates a unique name unless one is given', async () => {
    root.$modal.show(Content)
    root.$modal.show(Content, {}, { name: 'named' })
    await settle()

    const [first, second] = containerModals()
    expect(first.modalAttrs.name).toMatch(/^dynamic_modal_\d+$/)
    expect(second.modalAttrs.name).toBe('named')
  })

  // 2.0.1 contract: show(component, props, modalProps, events). An
  // unreleased change had moved modalProps to 4th place.
  it('takes modal props as the 3rd argument, like 2.0.1', async () => {
    root.$modal.show(
      Content,
      { text: 'hi' },
      { name: 'compat', height: 'auto' }
    )
    await settle()

    expect(containerModals()[0].modalAttrs).toMatchObject({
      name: 'compat',
      height: 'auto'
    })
    expect(document.querySelector('.text').textContent).toBe('hi')
  })

  it('merges dynamicDefaults under per-call modal props', async () => {
    root.$modal.show(Content, {}, { width: 300 })
    await settle()

    expect(containerModals()[0].modalAttrs).toMatchObject({
      draggable: true,
      width: 300
    })
  })

  it('forwards modal events to the caller', async () => {
    const opened = vi.fn()
    root.$modal.show(Content, {}, {}, { opened })
    await settle()

    expect(opened).toHaveBeenCalledWith(
      expect.objectContaining({ state: 'opened' })
    )
  })

  it('renders scoped slots passed as functions (5th argument)', async () => {
    root.$modal.show(
      Content,
      {},
      {},
      {},
      {
        footer: ({ answer }) => h('i', `answer ${answer}`)
      }
    )
    await settle()

    expect(document.querySelector('.content i').textContent).toBe('answer 42')
  })

  it('closes and removes itself when the component emits "close"', async () => {
    const beforeClose = vi.fn()
    root.$modal.show(Content, {}, {}, { 'before-close': beforeClose })
    await settle()

    document.querySelector('.content .close').click()
    await settle()

    expect(beforeClose).toHaveBeenCalledWith(
      expect.objectContaining({ params: { via: 'button' } })
    )
    expect(containerModals()).toHaveLength(0)
    expect(document.querySelector('.content')).toBeNull()
  })

  it('survives being re-shown while it is closing', async () => {
    root.$modal.show(Content, {}, { name: 'dyn' })
    await settle()

    root.$modal.hide('dyn')
    root.$modal.show('dyn')
    await settle(12)

    expect(containerModals()).toHaveLength(1)
    expect(document.querySelector('.content')).not.toBeNull()
  })

  it('removes a modal whose before-open was cancelled', async () => {
    root.$modal.show(Content, {}, {}, { 'before-open': e => e.cancel() })
    await settle()

    expect(containerModals()).toHaveLength(0)
    expect(document.querySelector('#modals-container .vm--container')).toBe(
      null
    )
  })

  it('removes a modal hidden in the same tick it was shown', async () => {
    root.$modal.show(Content, {}, { name: 'quick' })
    await root.$nextTick()
    root.$modal.hide('quick')
    await settle()

    expect(containerModals()).toHaveLength(0)
  })

  it('hideAll() removes every dynamic modal', async () => {
    root.$modal.show(Content)
    root.$modal.show(Content)
    await settle()

    root.$modal.hideAll()
    await settle()

    expect(containerModals()).toHaveLength(0)
  })

  it('hideAll() runs the normal close lifecycle', async () => {
    const closed = vi.fn()
    root.$modal.show(Content, {}, {}, { closed })
    await settle()

    root.$modal.hideAll()
    await settle()

    expect(closed).toHaveBeenCalled()
  })
})
