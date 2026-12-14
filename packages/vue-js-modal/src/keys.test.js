import { describe, it, expect } from 'vitest'
import { ModalApiKey, ModalRegistryKey } from './keys'

describe('injection keys', () => {
  it('are shared by every build (Symbol.for), so mixed imports work', () => {
    expect(ModalApiKey).toBe(Symbol.for('vue-js-modal'))
    expect(ModalRegistryKey).toBe(Symbol.for('vue-js-modal registry'))
  })
})
