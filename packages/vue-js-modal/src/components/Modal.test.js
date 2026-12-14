import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import Modal from './Modal.vue'
import {
  createModalVue,
  mountModal,
  mountPoint,
  setViewport,
  settle,
  keyup
} from '../__tests__/helpers'

const modalVue = createModalVue()
const wrappers = []

const open = async (props, mountOptions) => {
  const wrapper = mountModal(modalVue, props, mountOptions)
  wrappers.push(wrapper)
  return wrapper
}

const $modal = () => modalVue.$modal

const mouse = (target, type, clientX, clientY) =>
  target.dispatchEvent(
    new MouseEvent(type, { clientX, clientY, bubbles: true, cancelable: true })
  )

beforeEach(() => setViewport(1000, 800))

afterEach(() => {
  while (wrappers.length) wrappers.pop().unmount()
  document.body.className = ''
})

describe('opening and closing', () => {
  it('emits "closed" once when re-opened and closed before rendering', async () => {
    const closed = vi.fn()
    const wrapper = await open({}, { listeners: { closed } })
    $modal().show('test')
    await settle()
    $modal().hide('test')
    await settle()

    $modal().show('test')
    await wrapper.vm.$nextTick() // container rendered, transitions not yet
    $modal().hide('test')
    await settle()

    expect(closed).toHaveBeenCalledTimes(2)
    expect(wrapper.vm.visible).toBe(false)
  })

  it('renders nothing until shown', async () => {
    const wrapper = await open()
    expect(wrapper.find('.vm--container').exists()).toBe(false)
  })

  it('show(name, params) runs before-open → opened and renders an accessible dialog', async () => {
    const wrapper = await open({}, { slots: { default: '<p>Hello</p>' } })

    $modal().show('test', { id: 7 })
    await settle()

    const [beforeOpen] = wrapper.emitted('before-open')[0]
    expect(beforeOpen).toMatchObject({
      name: 'test',
      state: 'before-open',
      params: { id: 7 }
    })
    expect(typeof beforeOpen.cancel).toBe('function')

    const [opened] = wrapper.emitted('opened')[0]
    expect(opened.state).toBe('opened')
    expect(opened.ref).toBe(wrapper.find('.vm--modal').element)

    const dialog = wrapper.find('[role="dialog"]')
    expect(dialog.attributes('aria-modal')).toBe('true')
    expect(dialog.text()).toBe('Hello')
    expect(wrapper.find('.vm--overlay').attributes('data-modal')).toBe('test')
  })

  it('hide(name, params) runs before-close → closed and unmounts the container', async () => {
    const wrapper = await open()
    $modal().show('test')
    await settle()

    $modal().hide('test', { reason: 'done' })
    await settle()

    expect(wrapper.emitted('before-close')[0][0]).toMatchObject({
      state: 'before-close',
      params: { reason: 'done' }
    })
    expect(wrapper.emitted('closed')[0][0].state).toBe('closed')
    expect(wrapper.find('.vm--container').exists()).toBe(false)
    expect(wrapper.vm.visible).toBe(false)
  })

  it('show then hide in the same tick leaves it closed', async () => {
    const wrapper = await open()

    $modal().show('test')
    $modal().hide('test')
    await settle()

    expect(wrapper.vm.isOpen).toBe(false)
    expect(wrapper.find('.vm--container').exists()).toBe(false)
    expect(wrapper.emitted('closed')).toHaveLength(1)

    // and it still opens normally afterwards
    $modal().show('test')
    await settle()
    expect(wrapper.find('.vm--modal').exists()).toBe(true)
  })

  it('toggle(name) flips the state', async () => {
    const wrapper = await open()

    $modal().toggle('test')
    await settle()
    expect(wrapper.vm.visible).toBe(true)

    $modal().toggle('test')
    await settle()
    expect(wrapper.vm.visible).toBe(false)
  })

  it('ignores events for other names and repeated show()', async () => {
    const wrapper = await open()

    $modal().show('other')
    await settle()
    expect(wrapper.vm.visible).toBe(false)

    $modal().show('test')
    $modal().show('test')
    await settle()
    expect(wrapper.emitted('before-open')).toHaveLength(1)
  })

  it('before-open can be cancelled', async () => {
    const wrapper = await open(
      {},
      { listeners: { 'before-open': event => event.cancel() } }
    )

    $modal().show('test')
    await settle()

    expect(wrapper.vm.visible).toBe(false)
    expect(wrapper.emitted('opened')).toBeUndefined()
  })

  it('before-close can be cancelled', async () => {
    const wrapper = await open(
      {},
      { listeners: { 'before-close': event => event.cancel() } }
    )
    $modal().show('test')
    await settle()

    $modal().hide('test')
    await settle()

    expect(wrapper.vm.visible).toBe(true)
    expect(wrapper.emitted('closed')).toBeUndefined()
  })

  it('renders the top-right slot inside the overlay', async () => {
    const wrapper = await open(
      {},
      { slots: { 'top-right': '<button class="x">×</button>' } }
    )
    $modal().show('test')
    await settle()

    expect(wrapper.find('.vm--overlay .vm--top-right-slot .x').exists()).toBe(
      true
    )
  })

  it('applies classes and string styles to the modal', async () => {
    const wrapper = await open({
      classes: 'custom',
      styles: 'background-color:red'
    })
    $modal().show('test')
    await settle()

    const modal = wrapper.find('.vm--modal')
    expect(modal.classes()).toContain('custom')
    expect(modal.element.style.backgroundColor).toBe('red')
  })

  it('stops listening after destroy', async () => {
    const wrapper = await open()
    wrapper.unmount()
    wrappers.pop()

    expect(() => $modal().show('test')).not.toThrow()
    expect(() => window.dispatchEvent(new Event('resize'))).not.toThrow()
  })

  it('show() during the closing transition re-opens the modal', async () => {
    const wrapper = await open()
    $modal().show('test')
    await settle()

    $modal().hide('test')
    $modal().show('test')
    await settle(12)

    expect(wrapper.vm.visible).toBe(true)
    expect(wrapper.find('.vm--modal').exists()).toBe(true)
    expect(wrapper.find('.vm--overlay').exists()).toBe(true)
    expect(wrapper.emitted('opened')).toHaveLength(2)
    // Dynamic modals remove themselves on "closed", so it must not fire.
    expect(wrapper.emitted('closed')).toBeUndefined()

    $modal().hide('test')
    await settle()
    expect(wrapper.vm.visible).toBe(false)
  })
})

describe('ResizeObserver', () => {
  // jsdom has none; browsers do. Vue 3 clears refs before leave transitions,
  // so the observer must be given the element, not this.$refs.modal.
  it('observes the modal element while open and lets go on close', async () => {
    const calls = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe(el) {
          if (!(el instanceof Element)) throw new TypeError('not an Element')
          calls.push(['observe', el])
        }
        unobserve(el) {
          if (!(el instanceof Element)) throw new TypeError('not an Element')
          calls.push(['unobserve', el])
        }
        disconnect() {}
      }
    )
    const errors = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const wrapper = await open()
      $modal().show('test')
      await settle()
      const el = wrapper.find('.vm--modal').element

      $modal().hide('test')
      await settle()

      expect(calls).toEqual([
        ['observe', el],
        ['unobserve', el]
      ])
      expect(wrapper.emitted('closed')).toHaveLength(1)
      expect(errors).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('hideAll', () => {
  it('closes static modals too, through the normal lifecycle', async () => {
    const a = await open({ name: 'a' })
    const b = await open({ name: 'b' })
    $modal().show('a')
    $modal().show('b')
    await settle()

    $modal().hideAll()
    await settle()

    expect(a.vm.visible).toBe(false)
    expect(b.vm.visible).toBe(false)
    expect(a.emitted('closed')).toHaveLength(1)
    expect(b.emitted('closed')).toHaveLength(1)
  })

  it('leaves closed modals alone and respects a cancelled before-close', async () => {
    const closed = await open({ name: 'closed' })
    const stubborn = await open(
      { name: 'stubborn' },
      { listeners: { 'before-close': event => event.cancel() } }
    )
    $modal().show('stubborn')
    await settle()

    $modal().hideAll()
    await settle()

    expect(closed.emitted('before-close')).toBeUndefined()
    expect(stubborn.vm.visible).toBe(true)
  })
})

describe('closing by the user', () => {
  it('closes on overlay click', async () => {
    const wrapper = await open()
    $modal().show('test')
    await settle()

    await wrapper.find('.vm--overlay').trigger('click')
    await settle()

    expect(wrapper.vm.visible).toBe(false)
  })

  it('does not close on clicks inside the modal', async () => {
    const wrapper = await open()
    $modal().show('test')
    await settle()

    await wrapper.find('.vm--modal').trigger('click')
    await settle()

    expect(wrapper.vm.visible).toBe(true)
  })

  it('closes on Escape', async () => {
    const wrapper = await open()
    $modal().show('test')
    await settle()

    keyup(window, 27, 'Escape')
    await settle()

    expect(wrapper.vm.visible).toBe(false)
  })

  it('ignores overlay clicks and Escape when clickToClose is false', async () => {
    const wrapper = await open({ clickToClose: false })
    $modal().show('test')
    await settle()

    await wrapper.find('.vm--overlay').trigger('click')
    keyup(window, 27, 'Escape')
    await settle()

    expect(wrapper.vm.visible).toBe(true)
  })

  it('Escape closes only the top-most of stacked modals', async () => {
    const bottom = await open({ name: 'bottom' })
    const top = await open({ name: 'top' })
    $modal().show('bottom')
    await settle()
    $modal().show('top')
    await settle()

    keyup(window, 27, 'Escape')
    await settle()

    expect(top.vm.visible).toBe(false)
    expect(bottom.vm.visible).toBe(true)

    keyup(window, 27, 'Escape')
    await settle()

    expect(bottom.vm.visible).toBe(false)
  })

  // Listeners run in mount order; the top modal may have mounted first.
  it('one Escape closes one modal when the top one mounted first', async () => {
    const top = await open({ name: 'top' })
    const bottom = await open({ name: 'bottom' })
    $modal().show('bottom')
    await settle()
    $modal().show('top')
    await settle()

    keyup(window, 27, 'Escape')
    await settle()

    expect(top.vm.visible).toBe(false)
    expect(bottom.vm.visible).toBe(true)
  })

  it('a top-most modal with clickToClose=false swallows Escape', async () => {
    const bottom = await open({ name: 'bottom' })
    const top = await open({ name: 'top', clickToClose: false })
    $modal().show('bottom')
    await settle()
    $modal().show('top')
    await settle()

    keyup(window, 27, 'Escape')
    await settle()

    expect(top.vm.visible).toBe(true)
    expect(bottom.vm.visible).toBe(true)
  })

  const stacked = async (bottomProps, topProps) => {
    const bottom = await open({ name: 'bottom', ...bottomProps })
    const top = await open({ name: 'top', ...topProps })
    $modal().show('bottom')
    await settle()
    $modal().show('top')
    await settle()
    keyup(window, 27, 'Escape')
    await settle()
    return [bottom.vm.visible, top.vm.visible]
  }

  it.each([
    // [top escape, top clickToClose, bottom escape] -> [bottom, top] visible
    ['close', false, undefined, [true, false]],
    ['none', true, undefined, [true, true]],
    ['pass', true, undefined, [false, true]],
    ['pass', true, 'none', [true, true]],
    ['pass', true, 'pass', [true, true]]
  ])(
    'escape="%s" (clickToClose %s) over escape=%s',
    async (topEscape, clickToClose, bottomEscape, expected) => {
      expect(
        await stacked(
          { escape: bottomEscape },
          { escape: topEscape, clickToClose }
        )
      ).toEqual(expected)
    }
  )

  it('escape="none" still closes on overlay click', async () => {
    const wrapper = await open({ escape: 'none' })
    $modal().show('test')
    await settle()

    keyup(window, 27, 'Escape')
    await settle()
    expect(wrapper.vm.visible).toBe(true)

    await wrapper.find('.vm--overlay').trigger('click')
    await settle()
    expect(wrapper.vm.visible).toBe(false)
  })

  it('reads escape when Escape is pressed, not at mount', async () => {
    const wrapper = await open({ escape: 'none' })
    $modal().show('test')
    await settle()

    await wrapper.setProps({ escape: 'close' })
    keyup(window, 27, 'Escape')
    await settle()

    expect(wrapper.vm.visible).toBe(false)
  })

  it('reads clickToClose when Escape is pressed, not at mount', async () => {
    const wrapper = await open({ clickToClose: false })
    $modal().show('test')
    await settle()

    await wrapper.setProps({ clickToClose: true })
    keyup(window, 27, 'Escape')
    await settle()

    expect(wrapper.vm.visible).toBe(false)
  })
})

describe('scrollable', () => {
  it('locks body scroll while open', async () => {
    await open({ scrollable: true, height: 'auto' })

    $modal().show('test')
    await settle()
    expect(document.body.classList.contains('vm--block-scroll')).toBe(true)

    $modal().hide('test')
    await settle()
    expect(document.body.classList.contains('vm--block-scroll')).toBe(false)
  })

  it('adds the scrollable container class only with height: auto', async () => {
    const wrapper = await open({ scrollable: true, height: 'auto' })
    $modal().show('test')
    await settle()
    expect(wrapper.find('.vm--container').classes()).toContain('scrollable')
  })

  it('keeps the lock until the last scrollable modal closes', async () => {
    await open({ name: 'a', scrollable: true, height: 'auto' })
    await open({ name: 'b', scrollable: true, height: 'auto' })
    $modal().show('a')
    $modal().show('b')
    await settle()

    $modal().hide('a')
    await settle()
    expect(document.body.classList.contains('vm--block-scroll')).toBe(true)

    $modal().hide('b')
    await settle()
    expect(document.body.classList.contains('vm--block-scroll')).toBe(false)
  })

  it('does not lock scroll when before-open is cancelled', async () => {
    await open(
      { scrollable: true, height: 'auto' },
      { listeners: { 'before-open': event => event.cancel() } }
    )
    $modal().show('test')
    await settle()

    expect(document.body.classList.contains('vm--block-scroll')).toBe(false)
  })

  it('warns when scrollable is used without height: auto', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await open({ scrollable: true })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('scrollable'))
  })

  it('a cancelled before-close keeps the scroll lock', async () => {
    await open(
      { scrollable: true, height: 'auto' },
      { listeners: { 'before-close': event => event.cancel() } }
    )
    $modal().show('test')
    await settle()

    $modal().hide('test')
    await settle()

    expect(document.body.classList.contains('vm--block-scroll')).toBe(true)
  })

  it("destroying an unrelated modal keeps another modal's scroll lock", async () => {
    await open({ name: 'a', scrollable: true, height: 'auto' })
    const other = await open({ name: 'b' })
    $modal().show('a')
    await settle()

    other.unmount()
    wrappers.splice(wrappers.indexOf(other), 1)

    expect(document.body.classList.contains('vm--block-scroll')).toBe(true)
  })
})

describe('reset', () => {
  const growAndReopen = async wrapper => {
    $modal().show('test')
    await settle()
    wrapper.vm.onModalResize({
      size: { width: 700, height: 400 },
      direction: 'vue-modal-bottomRight',
      dimGrowth: { width: 100, height: 100 }
    })
    wrapper.vm.shiftLeft = 30
    $modal().hide('test')
    await settle()
    $modal().show('test')
    await settle()
  }

  it('restores the initial size and position on every open when set', async () => {
    const wrapper = await open({ reset: true, width: '50%' })
    await growAndReopen(wrapper)

    expect(wrapper.vm.modal).toMatchObject({ width: 50, widthType: '%' })
    expect(wrapper.vm.shiftLeft).toBe(0)
  })

  it('keeps the user-resized size otherwise', async () => {
    const wrapper = await open({ width: '50%' })
    await growAndReopen(wrapper)

    expect(wrapper.vm.modal).toMatchObject({ width: 700, widthType: 'px' })
    expect(wrapper.vm.shiftLeft).toBe(30)
  })
})

describe('draggable', () => {
  it('a selector handle rendered after opening still drags', async () => {
    const ready = ref(false)
    const wrapper = await open(
      { draggable: '.handle' },
      {
        slots: {
          default: () =>
            ready.value ? h('div', { class: 'handle' }, 'grip') : h('p', '…')
        }
      }
    )
    $modal().show('test')
    await settle()
    ready.value = true
    await nextTick()

    const handle = wrapper.find('.handle').element
    mouse(handle, 'mousedown', 100, 100)
    mouse(document, 'mousemove', 140, 120)
    mouse(document, 'mouseup', 140, 120)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([40, 20])

    // Presses outside the handle do not drag
    mouse(wrapper.find('.vm--modal').element, 'mousedown', 0, 0)
    mouse(document, 'mousemove', 50, 50)
    mouse(document, 'mouseup', 50, 50)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([40, 20])
  })

  it('ignores the right mouse button', async () => {
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()

    wrapper.find('.vm--modal').element.dispatchEvent(
      new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        button: 2,
        bubbles: true
      })
    )
    mouse(document, 'mousemove', 150, 150)
    mouse(document, 'mouseup', 150, 150)

    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([0, 0])
    expect(document.documentElement.classList.contains('vm--dragging')).toBe(
      false
    )
  })

  it('can be switched on and off while open (#741)', async () => {
    const wrapper = await open({ draggable: false })
    $modal().show('test')
    await settle()
    // Looked up each time: the teleport stub re-renders the modal
    const drag = (dx, dy) => {
      mouse(wrapper.find('.vm--modal').element, 'mousedown', 100, 100)
      mouse(document, 'mousemove', 100 + dx, 100 + dy)
      mouse(document, 'mouseup', 100 + dx, 100 + dy)
    }

    drag(50, 30)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([0, 0])

    await wrapper.setProps({ draggable: true })
    await settle()
    drag(50, 30)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([50, 30])

    await wrapper.setProps({ draggable: false })
    await settle()
    drag(20, 20)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([50, 30])
  })

  it('moves the modal with the pointer and stops on mouseup', async () => {
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()
    const modal = wrapper.find('.vm--modal').element

    mouse(modal, 'mousedown', 100, 100)
    mouse(document, 'mousemove', 150, 130)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([50, 30])

    mouse(document, 'mouseup', 150, 130)
    mouse(document, 'mousemove', 400, 400)
    expect([wrapper.vm.shiftLeft, wrapper.vm.shiftTop]).toEqual([50, 30])
  })

  it('lets taps through and blocks page scroll while touch-dragging', async () => {
    const add = vi.spyOn(window, 'addEventListener')
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()

    const modal = wrapper.find('.vm--modal').element
    const touch = type => {
      const event = new Event(type, { bubbles: true, cancelable: true })
      event.touches = event.changedTouches = [{ clientX: 10, clientY: 10 }]
      return event
    }

    modal.dispatchEvent(touch('touchstart'))
    const move = add.mock.calls.find(([type]) => type === 'touchmove')
    expect(move[2]).toEqual({ passive: false })

    const end = touch('touchend')
    document.dispatchEvent(end)
    // preventDefault() on touchend would cancel the tap's click
    expect(end.defaultPrevented).toBe(false)
  })

  it('disables text selection only while dragging', async () => {
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()
    const html = document.documentElement

    mouse(wrapper.find('.vm--modal').element, 'mousedown', 0, 0)
    expect(html.classList.contains('vm--dragging')).toBe(true)

    mouse(document, 'mouseup', 0, 0)
    expect(html.classList.contains('vm--dragging')).toBe(false)

    mouse(wrapper.find('.vm--modal').element, 'mousedown', 0, 0)
    wrapper.unmount()
    wrappers.pop()
    expect(html.classList.contains('vm--dragging')).toBe(false)
  })

  it('clamps into the window on drop', async () => {
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()
    const modal = wrapper.find('.vm--modal').element

    mouse(modal, 'mousedown', 0, 0)
    mouse(document, 'mousemove', 5000, 5000)
    mouse(document, 'mouseup', 5000, 5000)

    expect(wrapper.vm.position).toEqual({ left: 400, top: 500 })
  })

  it('only drags from the selector handle when draggable is a string', async () => {
    const wrapper = await open(
      { draggable: '.handle' },
      {
        slots: {
          default: '<div class="handle">drag</div><div class="body">x</div>'
        }
      }
    )
    $modal().show('test')
    await settle()

    mouse(wrapper.find('.body').element, 'mousedown', 0, 0)
    mouse(document, 'mousemove', 50, 50)
    expect(wrapper.vm.shiftLeft).toBe(0)

    mouse(wrapper.find('.handle').element, 'mousedown', 0, 0)
    mouse(document, 'mousemove', 50, 50)
    expect(wrapper.vm.shiftLeft).toBe(50)
    mouse(document, 'mouseup', 50, 50)
  })

  it('stops dragging when the modal is destroyed mid-drag', async () => {
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()
    const remove = vi.spyOn(window, 'removeEventListener')

    mouse(wrapper.find('.vm--modal').element, 'mousedown', 0, 0)
    wrapper.unmount()
    wrappers.pop()

    expect(remove).toHaveBeenCalledWith('mousemove', expect.any(Function))
    expect(remove).toHaveBeenCalledWith('mouseup', expect.any(Function))
  })

  it('stops dragging when the modal starts closing', async () => {
    const wrapper = await open({ draggable: true })
    $modal().show('test')
    await settle()

    mouse(wrapper.find('.vm--modal').element, 'mousedown', 0, 0)
    $modal().hide('test')
    await settle()
    const shift = wrapper.vm.shiftLeft
    mouse(document, 'mousemove', 300, 300)

    expect(wrapper.vm.shiftLeft).toBe(shift)
  })

  it('does not start a drag from form inputs', async () => {
    const wrapper = await open(
      { draggable: true },
      { slots: { default: '<input class="field" />' } }
    )
    $modal().show('test')
    await settle()

    mouse(wrapper.find('.field').element, 'mousedown', 0, 0)
    mouse(document, 'mousemove', 50, 50)

    expect(wrapper.vm.shiftLeft).toBe(0)
  })
})

describe('focus', () => {
  const trigger = () => {
    const button = document.createElement('button')
    document.body.appendChild(button)
    button.focus()
    return button
  }

  const tab = (target, shiftKey = false) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true
      })
    )

  it('moves focus to the modal box on open', async () => {
    const button = trigger()
    const wrapper = await open(
      {},
      { slots: { default: '<button class="first">a</button>' } }
    )
    $modal().show('test')
    await settle()

    const box = wrapper.find('.vm--modal').element
    expect(document.activeElement).toBe(box)
    expect(box.getAttribute('tabindex')).toBe('-1')
    button.remove()
  })

  it('focuses an [autofocus] element inside instead', async () => {
    const wrapper = await open(
      {},
      {
        slots: {
          default: '<button>a</button><input class="name" autofocus />'
        }
      }
    )
    $modal().show('test')
    await settle()

    expect(document.activeElement).toBe(wrapper.find('.name').element)
  })

  it('hands focus back on close, without focusTrap', async () => {
    const button = trigger()
    await open()

    $modal().show('test')
    await settle()
    expect(document.activeElement).not.toBe(button)

    $modal().hide('test')
    await settle()
    expect(document.activeElement).toBe(button)
    button.remove()
  })

  it('hands focus back when closed before it rendered', async () => {
    const button = trigger()
    await open()

    $modal().show('test')
    $modal().hide('test')
    await settle()

    expect(document.activeElement).toBe(button)
    button.remove()
  })

  it('stacked modals hand focus back one by one', async () => {
    const button = trigger()
    const first = await open(
      {},
      { slots: { default: '<button class="inner">open next</button>' } }
    )
    const second = await open({ name: 'second' })

    $modal().show('test')
    await settle()
    first.find('.inner').element.focus()
    $modal().show('second')
    await settle()
    expect(document.activeElement).toBe(second.find('.vm--modal').element)

    $modal().hide('second')
    await settle()
    expect(document.activeElement).toBe(first.find('.inner').element)

    $modal().hide('test')
    await settle()
    expect(document.activeElement).toBe(button)
    button.remove()
  })

  it('leaves focus alone on close when it moved outside the modal', async () => {
    const button = trigger()
    await open()
    $modal().show('test')
    await settle()

    const elsewhere = document.createElement('input')
    document.body.appendChild(elsewhere)
    elsewhere.focus()
    $modal().hide('test')
    await settle()

    expect(document.activeElement).toBe(elsewhere)
    button.remove()
    elsewhere.remove()
  })

  it('does not restore focus to an element removed while open', async () => {
    const button = trigger()
    await open(
      { focusTrap: true },
      { slots: { default: '<button>x</button>' } }
    )

    $modal().show('test')
    await settle()
    button.remove()

    $modal().hide('test')
    await expect(settle()).resolves.toBeUndefined()
    expect(document.activeElement).not.toBe(button)
  })

  it('focusTrap: Tab from the box enters the modal and stays inside', async () => {
    const wrapper = await open(
      { focusTrap: true },
      {
        slots: {
          default:
            '<button class="first">a</button><button class="last">b</button>'
        }
      }
    )
    $modal().show('test')
    await settle()
    const box = wrapper.find('.vm--modal').element
    expect(document.activeElement).toBe(box)

    tab(box)
    expect(document.activeElement).toBe(wrapper.find('.first').element)

    box.focus()
    tab(box, true)
    expect(document.activeElement).toBe(wrapper.find('.last').element)
  })
})

describe('focus on unmount', () => {
  it('hands focus back when an open modal is removed (v-if, route change)', async () => {
    const button = document.createElement('button')
    document.body.appendChild(button)
    button.focus()
    const wrapper = mountModal(
      modalVue,
      { focusTrap: true },
      {
        slots: { default: '<button>inside</button>' }
      }
    )
    $modal().show('test')
    await settle()
    expect(document.activeElement).not.toBe(button)

    wrapper.unmount()

    expect(document.activeElement).toBe(button)
    button.remove()
  })
})

describe('aria attributes', () => {
  it('label the dialog element; other attributes stay on the container', async () => {
    const wrapper = await open(
      {},
      {
        attrs: {
          'aria-label': 'Settings',
          'aria-describedby': 'settings-help',
          class: 'mine'
        }
      }
    )
    $modal().show('test')
    await settle()

    const box = wrapper.find('.vm--modal').element
    expect(box.getAttribute('aria-label')).toBe('Settings')
    expect(box.getAttribute('aria-describedby')).toBe('settings-help')
    expect(box.classList.contains('mine')).toBe(false)

    const container = wrapper.find('.vm--container').element
    expect(container.classList.contains('mine')).toBe(true)
    expect(container.hasAttribute('aria-label')).toBe(false)
  })
})

describe('teleport', () => {
  const mountReal = (props = {}, attrs = {}) => {
    const wrapper = mount(Modal, {
      attachTo: mountPoint(),
      props: { name: 'test', ...props },
      attrs,
      global: { plugins: [modalVue.plugin], stubs: { transition: false } }
    })
    wrappers.push(wrapper)
    return wrapper
  }

  it('renders into <body> by default, outside the parent', async () => {
    const wrapper = mountReal({}, { class: 'mine', 'data-test': 'x' })
    $modal().show('test')
    await settle()

    const container = document.querySelector('.vm--container')
    expect(container.parentElement).toBe(document.body)
    expect(wrapper.element.parentElement.contains(container)).toBe(false)
    // Attributes land on the container
    expect(container.classList.contains('mine')).toBe(true)
    expect(container.dataset.test).toBe('x')
  })

  it('renders into a selector, or in place with teleport=false', async () => {
    const target = document.createElement('section')
    target.id = 'modals'
    document.body.appendChild(target)

    mountReal({ name: 'a', teleport: '#modals' })
    const inPlace = mountReal({ name: 'b', teleport: false })
    $modal().show('a')
    $modal().show('b')
    await settle()

    expect(target.querySelector('.vm--container')).not.toBeNull()
    expect(
      inPlace.element.parentElement.querySelector('.vm--container')
    ).not.toBeNull()
    target.remove()
  })

  it('opens, drags and closes through the teleport', async () => {
    const closed = vi.fn()
    mountReal({ draggable: true, onClosed: closed })
    $modal().show('test')
    await settle()
    const modal = document.querySelector('.vm--modal')

    mouse(modal, 'mousedown', 100, 100)
    mouse(document, 'mousemove', 140, 120)
    mouse(document, 'mouseup', 140, 120)
    expect(modal.style.left).not.toBe('')

    $modal().hide('test')
    await settle()
    expect(document.querySelector('.vm--container')).toBeNull()
    expect(closed).toHaveBeenCalledTimes(1)
  })
})

describe('v-model', () => {
  /** Mounts like <Modal v-model="open">, with the parent's state in props */
  const withModel = (modelValue, props = {}, options) => {
    const wrapper = mountModal(
      modalVue,
      {
        name: undefined,
        modelValue,
        'onUpdate:modelValue': value => wrapper.setProps({ modelValue: value }),
        ...props
      },
      options
    )
    wrappers.push(wrapper)
    return wrapper
  }
  const isShown = wrapper => wrapper.find('.vm--modal').exists()

  it('opens and closes with the bound value, no name needed', async () => {
    const wrapper = withModel(false)
    await settle()
    expect(isShown(wrapper)).toBe(false)

    await wrapper.setProps({ modelValue: true })
    await settle()
    expect(isShown(wrapper)).toBe(true)

    await wrapper.setProps({ modelValue: false })
    await settle()
    expect(isShown(wrapper)).toBe(false)
  })

  it('opens on mount when bound to true', async () => {
    const wrapper = withModel(true)
    await settle()
    expect(isShown(wrapper)).toBe(true)
  })

  it('reports closing by Escape, overlay click or $modal.hide()', async () => {
    const wrapper = withModel(true, { name: 'named' })
    await settle()

    keyup(window, 27, 'Escape')
    await settle()
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([false])
    expect(wrapper.props('modelValue')).toBe(false)

    $modal().show('named')
    await settle()
    expect(wrapper.props('modelValue')).toBe(true)

    await wrapper.find('.vm--overlay').trigger('click')
    await settle()
    expect(wrapper.props('modelValue')).toBe(false)
  })

  it('puts the value back when before-open or before-close cancels', async () => {
    const wrapper = withModel(
      false,
      {},
      { listeners: { 'before-open': event => event.cancel() } }
    )
    await wrapper.setProps({ modelValue: true })
    await settle()

    expect(isShown(wrapper)).toBe(false)
    expect(wrapper.props('modelValue')).toBe(false)
  })
})
