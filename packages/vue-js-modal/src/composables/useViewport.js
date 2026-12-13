import { onBeforeMount, onBeforeUnmount, reactive } from 'vue'
import { Dom } from '@vue-js-modal/core'

/**
 * Window size without the scrollbar, kept up to date. Measured from
 * beforeMount, so it stays 0×0 during SSR. onChange runs after each update.
 */
export const useViewport = onChange => {
  const viewport = reactive({ width: 0, height: 0 })

  const update = () => {
    viewport.width = Dom.windowWidthWithoutScrollbar()
    viewport.height = window.innerHeight
    onChange?.()
  }

  onBeforeMount(() => {
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    update()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', update)
    window.removeEventListener('orientationchange', update)
  })

  return viewport
}
