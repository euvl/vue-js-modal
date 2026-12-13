import { describe, it, expect, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Dialog from './Dialog.vue'
import {
  createModalVue,
  mountPoint,
  setViewport,
  settle
} from '../__tests__/helpers'

const localVue = createModalVue({ dialog: true })
let wrapper

const mountDialog = (propsData = {}) => {
  setViewport(1000, 800)
  wrapper = mount(Dialog, {
    localVue,
    propsData,
    attachTo: mountPoint(),
    stubs: { transition: false }
  })
  return wrapper
}

const showDialog = async params => {
  localVue.prototype.$modal.show('dialog', params)
  await settle()
}

afterEach(() => wrapper && wrapper.destroy())

describe('Dialog', () => {
  it('renders title, text and buttons from show() params', async () => {
    mountDialog()
    await showDialog({
      title: 'Delete?',
      text: 'This <b>cannot</b> be undone',
      buttons: [{ title: 'Cancel' }, { title: 'Delete', class: 'danger' }]
    })

    expect(wrapper.find('.vue-dialog-content-title').text()).toBe('Delete?')
    expect(wrapper.find('.vue-dialog-content b').text()).toBe('cannot')

    const buttons = wrapper.findAll('.vue-dialog-buttons button')
    expect(buttons.wrappers.map(b => b.text())).toEqual(['Cancel', 'Delete'])
    expect(buttons.at(0).classes()).toContain('vue-dialog-button')
    expect(buttons.at(1).classes()).toEqual(['danger'])
    expect(buttons.at(0).attributes('style')).toContain('flex: 1 1 50%')
  })

  it('is a 400px adaptive, auto-height modal named "dialog" with a focus trap', async () => {
    mountDialog()
    await showDialog({ text: 'x', buttons: [{ title: 'OK' }] })

    const modal = wrapper.findComponent({ name: 'VueJsModal' })
    expect(modal.props()).toMatchObject({
      name: 'dialog',
      width: 400,
      height: 'auto',
      adaptive: true,
      focusTrap: true,
      shiftY: 0.3
    })
    expect(document.activeElement.textContent).toBe('OK')
  })

  it('adds params.class to the modal classes', async () => {
    mountDialog()
    await showDialog({ text: 'x', class: 'warning' })

    expect(wrapper.find('.vm--modal').classes()).toEqual(
      expect.arrayContaining(['vue-dialog', 'warning'])
    )
  })

  it('calls the button handler with (index, event, { source })', async () => {
    const handler = vi.fn()
    mountDialog()
    await showDialog({ buttons: [{ title: 'A' }, { title: 'B', handler }] })

    await wrapper.findAll('.vue-dialog-buttons button').at(1).trigger('click')

    expect(handler).toHaveBeenCalledWith(1, expect.any(MouseEvent), {
      source: 'click'
    })
  })

  it('ignores clicks on buttons without a handler', async () => {
    mountDialog()
    await showDialog({ buttons: [{ title: 'A' }] })

    await expect(
      wrapper.find('.vue-dialog-buttons button').trigger('click')
    ).resolves.not.toThrow()
  })

  it('renders a custom component with props instead of text', async () => {
    const Body = {
      props: ['who'],
      render(h) {
        return h('p', { class: 'body' }, `hi ${this.who}`)
      }
    }
    mountDialog()
    await showDialog({ component: Body, props: { who: 'there' } })

    expect(wrapper.find('.body').text()).toBe('hi there')
  })

  it('re-emits lifecycle events and clears params on close', async () => {
    mountDialog()
    await showDialog({ title: 'T' })
    localVue.prototype.$modal.hide('dialog')
    await settle()

    expect(Object.keys(wrapper.emitted())).toEqual(
      expect.arrayContaining([
        'before-opened',
        'opened',
        'before-closed',
        'closed'
      ])
    )
    expect(wrapper.vm.params).toEqual({})
  })

  it('keeps its content when before-closed cancels the close', async () => {
    mountDialog()
    wrapper.vm.$on('before-closed', event => event.cancel())
    await showDialog({ title: 'Still here', buttons: [{ title: 'OK' }] })

    localVue.prototype.$modal.hide('dialog')
    await settle()

    expect(wrapper.find('.vue-dialog-content-title').text()).toBe('Still here')
    expect(wrapper.findAll('.vue-dialog-buttons button')).toHaveLength(1)
  })

  it('keeps its content while the close transition runs', async () => {
    mountDialog()
    await showDialog({ title: 'Fading' })

    localVue.prototype.$modal.hide('dialog')
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.vue-dialog-content-title').text()).toBe('Fading')
  })

  it('passes clickToClose and transition through', () => {
    mountDialog({ clickToClose: false, transition: 'fade' })
    const modal = wrapper.findComponent({ name: 'VueJsModal' })
    expect(modal.props('clickToClose')).toBe(false)
    expect(modal.props('transition')).toBe('fade')
  })

  it('renders the spacer instead of an empty bar when there are no buttons', async () => {
    mountDialog()
    await showDialog({ text: 'no buttons' })

    expect(wrapper.find('.vue-dialog-buttons').exists()).toBe(false)
    expect(wrapper.find('.vue-dialog-buttons-none').exists()).toBe(true)
  })

  it('renders title, text and button titles as plain text when html is false', async () => {
    mountDialog({ html: false })
    await showDialog({
      title: '<b>title</b>',
      text: '<img src=x onerror="alert(1)">',
      buttons: [{ title: '<i>ok</i>' }]
    })

    expect(wrapper.find('.vue-dialog-content img').exists()).toBe(false)
    expect(wrapper.find('.vue-dialog-content b').exists()).toBe(false)
    expect(wrapper.find('.vue-dialog-content-title').text()).toBe(
      '<b>title</b>'
    )
    expect(wrapper.find('.vue-dialog-buttons button').text()).toBe('<i>ok</i>')
  })
})
