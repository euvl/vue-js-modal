import { describe, it, expect, afterEach, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import Dialog from './Dialog.vue'
import {
  createModalVue,
  mountPoint,
  setViewport,
  settle
} from '../__tests__/helpers'

const modalVue = createModalVue({ dialog: true })
let wrapper

const mountDialog = (props = {}) => {
  setViewport(1000, 800)
  wrapper = mount(Dialog, {
    props,
    attachTo: mountPoint(),
    global: {
      plugins: [modalVue.plugin],
      stubs: { transition: false, teleport: true }
    }
  })
  return wrapper
}

const showDialog = async params => {
  modalVue.$modal.show('dialog', params)
  await settle()
}

afterEach(() => wrapper && wrapper.unmount())

describe('Dialog', () => {
  it('several dialogs, each opened by its own name (#722)', async () => {
    const mountNamed = name =>
      mount(Dialog, {
        props: name ? { name } : {},
        attachTo: mountPoint(),
        global: {
          plugins: [modalVue.plugin],
          stubs: { transition: false, teleport: true }
        }
      })
    const plain = mountNamed()
    const confirm = mountNamed('confirm')

    modalVue.$modal.show('confirm', { text: 'Sure?' })
    await settle()
    expect(confirm.text()).toContain('Sure?')
    expect(plain.find('.vm--modal').exists()).toBe(false)

    modalVue.$modal.show('dialog', { text: 'Plain' })
    await settle()
    expect(plain.text()).toContain('Plain')

    modalVue.$modal.hideAll()
    await settle()
    plain.unmount()
    confirm.unmount()
  })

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
    expect(buttons.map(b => b.text())).toEqual(['Cancel', 'Delete'])
    expect(buttons[0].classes()).toContain('vue-dialog-button')
    expect(buttons[1].classes()).toEqual(['danger'])
    expect(buttons[0].attributes('style')).toContain('flex: 1 1 50%')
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
    // Focus starts on the dialog box; Tab moves to its buttons
    const box = wrapper.find('.vm--modal').element
    expect(document.activeElement).toBe(box)
    box.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true
      })
    )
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

    await wrapper.findAll('.vue-dialog-buttons button')[1].trigger('click')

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
      render() {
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
    modalVue.$modal.hide('dialog')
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
    mountDialog({ onBeforeClosed: event => event.cancel() })
    await showDialog({ title: 'Still here', buttons: [{ title: 'OK' }] })

    modalVue.$modal.hide('dialog')
    await settle()

    expect(wrapper.find('.vue-dialog-content-title').text()).toBe('Still here')
    expect(wrapper.findAll('.vue-dialog-buttons button')).toHaveLength(1)
  })

  it('keeps its content while the close transition runs', async () => {
    mountDialog()
    await showDialog({ title: 'Fading' })

    modalVue.$modal.hide('dialog')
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

  it('names itself by its title for screen readers, described by its text', async () => {
    mountDialog()
    await showDialog({ title: 'Delete file?', text: 'Cannot be undone.' })

    const box = wrapper.find('.vm--modal').element
    const label = document.getElementById(box.getAttribute('aria-labelledby'))
    const description = document.getElementById(
      box.getAttribute('aria-describedby')
    )
    expect(label.textContent).toBe('Delete file?')
    expect(description.textContent).toBe('Cannot be undone.')
  })

  it('without a title, is named by its text', async () => {
    mountDialog()
    await showDialog({ text: 'Saved.' })

    const box = wrapper.find('.vm--modal').element
    expect(
      document.getElementById(box.getAttribute('aria-labelledby')).textContent
    ).toBe('Saved.')
    expect(box.hasAttribute('aria-describedby')).toBe(false)
  })

  it('with a component and no title, points aria-labelledby at nothing missing', async () => {
    mountDialog()
    await showDialog({ component: { render: () => h('p', 'custom') } })

    const box = wrapper.find('.vm--modal').element
    expect(box.hasAttribute('aria-labelledby')).toBe(false)
  })
})
