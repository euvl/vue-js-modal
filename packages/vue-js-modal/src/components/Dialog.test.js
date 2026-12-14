import { describe, it, expect, afterEach, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import Dialog from './Dialog.vue'
import {
  createModalVue,
  keyup,
  mountPoint,
  setViewport,
  settle
} from '../__tests__/helpers'

const modalVue = createModalVue({ dialog: true })
const $modal = () => modalVue.$modal
const wrappers = []

const mountDialog = (props = {}, options = {}) => {
  setViewport(1000, 800)
  const wrapper = mount(Dialog, {
    props,
    attachTo: mountPoint(),
    ...options,
    global: {
      plugins: [modalVue.plugin],
      stubs: { transition: false, teleport: true }
    }
  })
  wrappers.push(wrapper)
  return wrapper
}

/** A v-model dialog inside a parent, as an app would write it */
const mountBound = (props = {}) => {
  const open = ref(false)
  setViewport(1000, 800)
  const parent = mount(
    {
      render: () =>
        h(Dialog, {
          ...props,
          modelValue: open.value,
          'onUpdate:modelValue': value => (open.value = value)
        })
    },
    {
      attachTo: mountPoint(),
      global: {
        plugins: [modalVue.plugin],
        stubs: { transition: false, teleport: true }
      }
    }
  )
  wrappers.push(parent)
  return { open, wrapper: parent }
}

const buttons = wrapper => wrapper.findAll('.vue-dialog-buttons button')
const clickButton = async (wrapper, index) => {
  await buttons(wrapper)[index].trigger('click')
  await settle()
}

/** Settled state of a promise, after pending microtasks have run */
const state = async promise => {
  await new Promise(resolve => setTimeout(resolve))
  const pending = Symbol('pending')
  const value = await Promise.race([promise, Promise.resolve(pending)])
  return value === pending ? 'pending' : { value }
}

const confirmParams = {
  title: 'Delete file?',
  buttons: [
    { title: 'Cancel', value: false },
    { title: 'Delete', value: true }
  ]
}

afterEach(async () => {
  $modal().hideAll()
  await settle(2)
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
})

describe('awaiting a dialog: $modal.open(name, params)', () => {
  it('resolves with the value of the button clicked', async () => {
    const wrapper = mountDialog()
    const answer = $modal().open('dialog', confirmParams)
    await settle()

    await clickButton(wrapper, 1)

    await expect(answer).resolves.toBe(true)
    expect(wrapper.find('.vm--modal').exists()).toBe(false)
  })

  it.each([
    ['Escape', () => keyup(window, 27, 'Escape')],
    ['an overlay click', w => w.find('.vm--overlay').trigger('click')],
    ['hideAll', () => $modal().hideAll()]
  ])('resolves with undefined when dismissed by %s', async (_, dismiss) => {
    const wrapper = mountDialog()
    const answer = $modal().open('dialog', confirmParams)
    await settle()

    await dismiss(wrapper)
    await settle()

    expect(await state(answer)).toEqual({ value: undefined })
  })

  it('stays pending while before-closed cancels, then takes the real answer', async () => {
    let allowClose = false
    const wrapper = mountDialog({
      onBeforeClosed: event => allowClose || event.cancel()
    })
    const answer = $modal().open('dialog', confirmParams)
    await settle()

    await clickButton(wrapper, 0)
    expect(await state(answer)).toBe('pending')
    // Content is still there to click again
    expect(buttons(wrapper)).toHaveLength(2)

    allowClose = true
    await clickButton(wrapper, 1)
    expect(await state(answer)).toEqual({ value: true })
  })

  it('each open() gets its own answer, not a previous one', async () => {
    const wrapper = mountDialog()

    const first = $modal().open('dialog', confirmParams)
    await settle()
    await clickButton(wrapper, 0)

    const second = $modal().open('dialog', confirmParams)
    await settle()
    expect(await state(second)).toBe('pending')
    await clickButton(wrapper, 1)

    expect(await first).toBe(false)
    expect(await second).toBe(true)
  })

  it('opening an open dialog again waits for the same close', async () => {
    const wrapper = mountDialog()
    const first = $modal().open('dialog', confirmParams)
    await settle()
    const again = $modal().open('dialog', { title: 'ignored' })

    // Already open: the content is not replaced
    expect(wrapper.find('.vue-dialog-content-title').text()).toBe(
      'Delete file?'
    )
    await clickButton(wrapper, 1)

    expect([await first, await again]).toEqual([true, true])
  })

  it('a handler decides when to close, and with what', async () => {
    let finish
    const save = vi.fn((index, event, { close }) => {
      finish = () => close('saved')
    })
    const wrapper = mountDialog()
    const answer = $modal().open('dialog', {
      buttons: [{ title: 'Save', handler: save }]
    })
    await settle()

    await clickButton(wrapper, 0)
    expect(save).toHaveBeenCalledWith(0, expect.any(MouseEvent), {
      source: 'click',
      close: expect.any(Function)
    })
    // Still open while the handler's work runs
    expect(await state(answer)).toBe('pending')
    expect(wrapper.find('.vm--modal').exists()).toBe(true)

    finish()
    await settle()
    expect(await answer).toBe('saved')
  })

  it('handle.close(value) and hide(name, value) resolve it', async () => {
    mountDialog()
    const viaHandle = $modal().open('dialog', confirmParams)
    await settle()
    viaHandle.close('handle')
    expect(await viaHandle).toBe('handle')
    expect(viaHandle.name).toBe('dialog')

    await settle()
    const viaHide = $modal().open('dialog', confirmParams)
    await settle()
    $modal().hide('dialog', 'hide')
    expect(await viaHide).toBe('hide')
  })

  it('resolves with undefined, at once, when nothing can open', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await state($modal().open('nobody-home'))).toEqual({
      value: undefined
    })
    expect(warn.mock.calls[0][0]).toContain('nobody-home')

    mountDialog({ onBeforeOpened: event => event.cancel() })
    expect(await state($modal().open('dialog', confirmParams))).toEqual({
      value: undefined
    })
  })

  it('does not hang when the dialog is removed while open', async () => {
    const wrapper = mountDialog()
    const answer = $modal().open('dialog', confirmParams)
    await settle()

    wrapper.unmount()
    wrappers.splice(wrappers.indexOf(wrapper), 1)

    expect(await state(answer)).toEqual({ value: undefined })
  })

  it('the closed event carries the answer too', async () => {
    const onClosed = vi.fn()
    const wrapper = mountDialog({ onClosed })
    $modal().open('dialog', confirmParams)
    await settle()
    await clickButton(wrapper, 1)

    expect(onClosed.mock.calls[0][0].params).toBe(true)
  })
})

describe('in the template, with v-model', () => {
  it('opens with its props and v-model follows a button close', async () => {
    const { open, wrapper } = mountBound(confirmParams)

    open.value = true
    await settle()
    expect(wrapper.find('.vue-dialog-content-title').text()).toBe(
      'Delete file?'
    )

    await clickButton(wrapper, 1)
    expect(open.value).toBe(false)
    expect(wrapper.find('.vm--modal').exists()).toBe(false)
  })

  it("is not opened by $modal.show('dialog') meant for the global one", async () => {
    const { wrapper: bound } = mountBound(confirmParams)
    const global = mountDialog()

    $modal().show('dialog', { title: 'Global' })
    await settle()

    expect(global.find('.vm--modal').exists()).toBe(true)
    expect(bound.find('.vm--modal').exists()).toBe(false)
  })

  it('params override props, and do not stick around for the next open', async () => {
    const wrapper = mountDialog({ name: 'ask', ...confirmParams })

    $modal().show('ask', { title: 'Overridden' })
    await settle()
    expect(wrapper.find('.vue-dialog-content-title').text()).toBe('Overridden')
    // Props fill in what params leave out
    expect(buttons(wrapper).map(b => b.text())).toEqual(['Cancel', 'Delete'])

    $modal().hide('ask')
    await settle()
    $modal().show('ask')
    await settle()
    expect(wrapper.find('.vue-dialog-content-title').text()).toBe(
      'Delete file?'
    )
  })
})

describe('content', () => {
  it('several dialogs, each opened by its own name (#722)', async () => {
    const plain = mountDialog()
    const confirm = mountDialog({ name: 'confirm' })

    $modal().show('confirm', { text: 'Sure?' })
    await settle()
    expect(confirm.text()).toContain('Sure?')
    expect(plain.find('.vm--modal').exists()).toBe(false)
  })

  it('buttons share the width; a button class replaces the default one', async () => {
    const wrapper = mountDialog()
    $modal().show('dialog', {
      class: 'warning',
      buttons: [{ title: 'A' }, { title: 'B', class: 'danger' }, { title: 'C' }]
    })
    await settle()

    expect(wrapper.find('.vm--modal').classes()).toContain('warning')
    expect(buttons(wrapper)[1].classes()).toEqual(['danger'])
    expect(buttons(wrapper)[0].attributes('style')).toMatch(/flex: 1 1 33\.33/)
  })

  it('renders a custom component with props instead of text', async () => {
    const Body = {
      props: ['who'],
      render() {
        return h('p', { class: 'body' }, `hi ${this.who}`)
      }
    }
    const wrapper = mountDialog()
    $modal().show('dialog', { component: Body, props: { who: 'there' } })
    await settle()

    expect(wrapper.find('.body').text()).toBe('hi there')
  })

  it('keeps its content while the close transition runs', async () => {
    const wrapper = mountDialog()
    $modal().show('dialog', { title: 'Fading' })
    await settle()

    $modal().hide('dialog')
    await nextTick()

    expect(wrapper.find('.vue-dialog-content-title').text()).toBe('Fading')
  })

  it('html false renders params and props as plain text', async () => {
    const wrapper = mountDialog({ html: false, text: '<b>prop</b>' })
    $modal().show('dialog', {
      title: '<img src=x onerror="alert(1)">',
      buttons: [{ title: '<i>ok</i>' }]
    })
    await settle()

    expect(
      wrapper.find('.vue-dialog img, .vue-dialog b, .vue-dialog i').exists()
    ).toBe(false)
    expect(wrapper.find('.vue-dialog-content-title').text()).toBe(
      '<img src=x onerror="alert(1)">'
    )
    expect(wrapper.text()).toContain('<b>prop</b>')
  })
})

describe('focus and screen readers', () => {
  it('focus starts on the dialog box; Tab moves to its buttons and stays inside', async () => {
    const wrapper = mountDialog()
    $modal().show('dialog', { text: 'x', buttons: [{ title: 'OK' }] })
    await settle()

    const box = wrapper.find('.vm--modal').element
    expect(document.activeElement).toBe(box)

    const tab = () =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Tab',
          bubbles: true,
          cancelable: true
        })
      )
    tab()
    expect(document.activeElement.textContent).toBe('OK')
    tab()
    expect(document.activeElement.textContent).toBe('OK')
  })

  it('is named by its title and described by its text', async () => {
    const wrapper = mountDialog()
    $modal().show('dialog', {
      title: 'Delete file?',
      text: 'Cannot be undone.'
    })
    await settle()

    const box = wrapper.find('.vm--modal').element
    const byId = attr => document.getElementById(box.getAttribute(attr))
    expect(byId('aria-labelledby').textContent).toBe('Delete file?')
    expect(byId('aria-describedby').textContent).toBe('Cannot be undone.')
  })

  it('without a title, is named by its text; with a component, by nothing missing', async () => {
    const wrapper = mountDialog()
    $modal().show('dialog', { text: 'Saved.' })
    await settle()
    const box = () => wrapper.find('.vm--modal').element
    expect(
      document.getElementById(box().getAttribute('aria-labelledby')).textContent
    ).toBe('Saved.')
    expect(box().hasAttribute('aria-describedby')).toBe(false)

    $modal().hide('dialog')
    await settle()
    $modal().show('dialog', { component: { render: () => h('p', 'custom') } })
    await settle()
    expect(box().hasAttribute('aria-labelledby')).toBe(false)
  })
})
