import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import Drawer from './Drawer.vue'
import {
  createModalVue,
  keyup,
  mountPoint,
  setViewport,
  settle,
  toListenerProps
} from '../__tests__/helpers'

const modalVue = createModalVue({ drawer: true })
let wrapper

const mountDrawer = (props = {}, { listeners = {}, ...options } = {}) => {
  wrapper = mount(Drawer, {
    props: { name: 'drawer', ...toListenerProps(listeners), ...props },
    slots: { default: () => h('button', { class: 'inside' }, 'Inside') },
    attachTo: mountPoint(),
    ...options,
    global: {
      plugins: [modalVue.plugin],
      stubs: { transition: false, teleport: true }
    }
  })
  return wrapper
}

const innerModal = () => wrapper.findComponent({ name: 'VueJsModal' })

const openDrawer = async (props, options) => {
  mountDrawer(props, options)
  modalVue.$modal.show('drawer')
  await settle()
  return innerModal().vm
}

/** Where the drawer box sits, in px */
const box = vm => ({
  left: vm.position.left,
  top: vm.position.top,
  width: vm.trueModalWidth,
  height: vm.trueModalHeight
})

beforeEach(() => setViewport(1000, 800))
afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.body.className = ''
})

describe('placement', () => {
  it('on the right by default: 320px wide, full height, flush right', async () => {
    const vm = await openDrawer()
    expect(box(vm)).toEqual({ left: 680, top: 0, width: 320, height: 800 })
    expect(wrapper.find('.vm--modal').classes()).toEqual(
      expect.arrayContaining(['vm--drawer', 'vm--drawer-right'])
    )
  })

  it('on the left: flush left', async () => {
    const vm = await openDrawer({ side: 'left', size: '40%' })
    expect(box(vm)).toEqual({ left: 0, top: 0, width: 400, height: 800 })
  })

  it('at the top: full width, a fixed height', async () => {
    const vm = await openDrawer({ side: 'top', size: 240 })
    expect(box(vm)).toEqual({ left: 0, top: 0, width: 1000, height: 240 })
  })

  it('at the bottom: as tall as its content, flush with the bottom', async () => {
    const vm = await openDrawer({ side: 'bottom' })
    // jsdom has no ResizeObserver: report the measured height by hand
    vm.modal.renderedHeight = 250
    await nextTick()
    expect(box(vm)).toEqual({ left: 0, top: 550, width: 1000, height: 250 })
    // At most the window, then its content scrolls
    expect(wrapper.find('.vm--modal').element.style.maxHeight).toBe('800px')
  })

  it('fits a window narrower than its size', async () => {
    setViewport(300, 600)
    const vm = await openDrawer({ size: 480 })
    expect(box(vm)).toMatchObject({ left: 0, width: 300 })
  })

  it('follows the window when it resizes', async () => {
    const vm = await openDrawer()
    setViewport(1200, 900)
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(box(vm)).toEqual({ left: 880, top: 0, width: 320, height: 900 })
  })

  it('keeps its placement over props passed through to the modal', async () => {
    const vm = await openDrawer({ draggable: true, width: 50, shiftX: 0.5 })
    expect(innerModal().props()).toMatchObject({
      draggable: false,
      width: 320,
      shiftX: 1
    })
    expect(box(vm).left).toBe(680)
  })

  it('slides in from its side', async () => {
    mountDrawer({ side: 'left' })
    expect(innerModal().props('transition')).toBe('vm-transition--drawer-left')
    wrapper.setProps({ transition: 'fade' })
    await nextTick()
    expect(innerModal().props('transition')).toBe('fade')
  })

  it('adds its classes to the drawer box', async () => {
    await openDrawer({ classes: 'settings' })
    expect(wrapper.find('.vm--modal').classes()).toEqual(
      expect.arrayContaining(['vm--drawer', 'settings'])
    )
  })

  it('wraps the content in a scrolling body', async () => {
    await openDrawer()
    expect(wrapper.find('.vm--drawer-body .inside').exists()).toBe(true)
  })
})

describe('as a modal', () => {
  it('opens with v-model and reports closing back', async () => {
    const open = ref(false)
    wrapper = mount(
      {
        render: () =>
          h(Drawer, {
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

    open.value = true
    await settle()
    expect(wrapper.find('.vm--drawer').exists()).toBe(true)

    keyup(window, 27, 'Escape')
    await settle()
    expect(open.value).toBe(false)
    expect(wrapper.find('.vm--drawer').exists()).toBe(false)
  })

  it('closes on an overlay click, unless clickToClose is false', async () => {
    await openDrawer({ clickToClose: false })
    await wrapper.find('.vm--overlay').trigger('click')
    await settle()
    expect(modalVue.$modal.isOpen('drawer')).toBe(true)

    wrapper.setProps({ clickToClose: true })
    await nextTick()
    await wrapper.find('.vm--overlay').trigger('click')
    await settle()
    expect(modalVue.$modal.isOpen('drawer')).toBe(false)
  })

  it('emits the modal events', async () => {
    const seen = []
    const record = event => seen.push(event.state)
    await openDrawer(
      {},
      {
        listeners: {
          'before-open': record,
          opened: record,
          'before-close': record,
          closed: record
        }
      }
    )
    modalVue.$modal.hide('drawer')
    await settle()
    expect(seen).toEqual(['before-open', 'opened', 'before-close', 'closed'])
  })

  it('moves focus in and keeps Tab inside', async () => {
    await openDrawer()
    const drawerBox = wrapper.find('.vm--modal').element
    expect(document.activeElement).toBe(drawerBox)
    drawerBox.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true
      })
    )
    expect(document.activeElement.className).toBe('inside')
  })

  it('names the dialog with aria-label', async () => {
    await openDrawer({ 'aria-label': 'Filters' })
    expect(wrapper.find('[role="dialog"]').attributes('aria-label')).toBe(
      'Filters'
    )
  })

  it('opens and closes through a template ref', async () => {
    mountDrawer()
    expect(wrapper.vm.isOpen).toBe(false)
    wrapper.vm.toggle(true)
    await settle()
    expect(wrapper.vm.isOpen).toBe(true)
    wrapper.vm.toggle(false)
    await settle()
    expect(wrapper.find('.vm--drawer').exists()).toBe(false)
  })
})

describe('scroll lock', () => {
  const locked = () => document.body.classList.contains('vm--block-scroll')

  it('locks the page while open', async () => {
    await openDrawer()
    expect(locked()).toBe(true)
    modalVue.$modal.hide('drawer')
    await settle()
    expect(locked()).toBe(false)
  })

  it('not with lockScroll false', async () => {
    await openDrawer({ lockScroll: false })
    expect(locked()).toBe(false)
  })

  it('unlocks when removed while open', async () => {
    await openDrawer()
    wrapper.unmount()
    wrapper = null
    expect(locked()).toBe(false)
  })
})

describe('resizable', () => {
  it.each([
    ['right', 'l', 'vue-modal-left'],
    ['left', 'r', 'vue-modal-right'],
    ['top', 'b', 'vue-modal-bottom'],
    ['bottom', 't', 'vue-modal-top']
  ])('on the %s, by the edge facing the page', async (side, edge, handle) => {
    await openDrawer({ side, size: 300, resizable: true })
    expect(innerModal().props('resizeEdges')).toEqual([edge])
    expect(wrapper.findAll('.vm--modal [class^="vue-modal-"]')).toHaveLength(1)
    expect(wrapper.find(`.${handle}`).exists()).toBe(true)
  })

  it('grows towards the page and stays full height', async () => {
    const vm = await openDrawer({ resizable: true })
    vm.onModalResize({
      size: { width: 400, height: 800 },
      direction: 'vue-modal-left',
      dimGrowth: { width: 80, height: 0 }
    })
    await nextTick()
    expect(box(vm)).toEqual({ left: 600, top: 0, width: 400, height: 800 })

    // Still the window's height after it grows
    setViewport(1000, 900)
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(box(vm)).toEqual({ left: 600, top: 0, width: 400, height: 900 })
  })

  it('has no handle with size "auto"', async () => {
    await openDrawer({ side: 'bottom', resizable: true })
    expect(wrapper.find('.vue-modal-top').exists()).toBe(false)
  })
})

describe('dynamic drawers', () => {
  let app
  let root

  const Panel = {
    emits: ['close'],
    render() {
      return h('button', {
        class: 'panel',
        onClick: () => this.$emit('close', 'saved')
      })
    }
  }

  beforeEach(() => {
    const { plugin } = createModalVue({ dynamicDefaults: { draggable: true } })
    app = createApp({ render: () => h('div') }).use(plugin)
    root = app.mount(document.createElement('div'))
  })

  afterEach(() => {
    app.unmount()
    document.body.innerHTML = ''
  })

  it('open(component, props, { drawer: side }) renders it in a drawer', async () => {
    const result = root.$modal.open(Panel, {}, { drawer: 'left', size: 280 })
    await settle()

    const drawer = document.querySelector('.vm--drawer')
    expect(drawer.classList).toContain('vm--drawer-left')
    expect(drawer.style.width).toBe('280px')
    expect(drawer.style.left).toBe('0px')
    expect(root.$modal.isOpen(result.name)).toBe(true)

    document.querySelector('.panel').click()
    await expect(result).resolves.toBe('saved')
    await settle()
    expect(document.querySelector('.vm--drawer')).toBe(null)
  })

  it('drawer: true is the right side; dynamicDefaults do not make it draggable', async () => {
    root.$modal.show(Panel, {}, { drawer: true, name: 'side' })
    await settle()

    const drawer = document.querySelector('.vm--drawer')
    expect(drawer.classList).toContain('vm--drawer-right')
    expect(drawer.getAttribute('drawer')).toBe(null)

    root.$modal.hide('side')
    await settle()
    expect(document.querySelector('.vm--drawer')).toBe(null)
  })
})

describe('plugin', () => {
  it('registers <VDrawer> with { drawer: true }', () => {
    const app = createApp({})
    app.use(createModalVue({ drawer: true }).plugin)
    expect(app.component('VDrawer')).toBe(Drawer)
  })
})
