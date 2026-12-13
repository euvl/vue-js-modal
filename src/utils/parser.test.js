import { describe, it, expect } from 'vitest'
import { parseNumber, validateNumber } from './parser'

describe('parseNumber', () => {
  it.each([
    [10, { type: 'px', value: 10 }],
    [0, { type: 'px', value: 0 }],
    [12.5, { type: 'px', value: 12.5 }],
    ['10', { type: 'px', value: 10 }],
    ['10px', { type: 'px', value: 10 }],
    ['10.5px', { type: 'px', value: 10.5 }],
    ['.5px', { type: 'px', value: 0.5 }],
    ['-10px', { type: 'px', value: -10 }],
    ['+10px', { type: 'px', value: 10 }],
    ['10%', { type: '%', value: 10 }],
    ['99.9%', { type: '%', value: 99.9 }],
    ['auto', { type: 'auto', value: 0 }]
  ])('parses %j', (input, expected) => {
    expect(parseNumber(input)).toEqual(expected)
  })

  it.each([['10%px'], ['10em'], ['px'], ['abc'], ['']])(
    'returns an empty type for unsupported string %j',
    input => {
      expect(parseNumber(input)).toEqual({ type: '', value: input })
    }
  )

  it.each([[null], [false], [undefined], [{}]])(
    'passes non-number, non-string %j through with an empty type',
    input => {
      expect(parseNumber(input)).toEqual({ type: '', value: input })
    }
  )

  // The float pattern uses an unescaped "." so any character is accepted
  // as the decimal separator; parseFloat then silently truncates.
  it.fails('BUG: rejects a non-dot separator like "1x5px"', () => {
    expect(parseNumber('1x5px').type).toBe('')
  })
})

describe('validateNumber', () => {
  it.each([
    ['10px', true],
    ['10%', true],
    ['10', true],
    ['-10px', false],
    ['10em', false],
    ['auto', false],
    [10, true],
    [0, true],
    [-1, false]
  ])('validateNumber(%j) === %j', (input, expected) => {
    expect(validateNumber(input)).toBe(expected)
  })

  // Numbers accept 0 (value >= 0) but strings require value > 0.
  it.fails('BUG: treats "0px" the same as 0', () => {
    expect(validateNumber('0px')).toBe(validateNumber(0))
  })
})
