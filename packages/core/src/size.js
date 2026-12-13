const floatRegexp = '[-+]?[0-9]*\\.?[0-9]+'

const types = [
  {
    name: 'px',
    regexp: new RegExp(`^${floatRegexp}px$`)
  },
  {
    name: '%',
    regexp: new RegExp(`^${floatRegexp}%$`)
  },
  /**
   * Fallback option
   * If no suffix specified, assigning "px"
   */
  {
    name: 'px',
    regexp: new RegExp(`^${floatRegexp}$`)
  }
]

const getType = value => {
  if (value === 'auto') {
    return {
      type: value,
      value: 0
    }
  }

  const type = types.find(type => type.regexp.test(value))

  if (type) {
    return {
      type: type.name,
      value: parseFloat(value)
    }
  }

  return {
    type: '',
    value: value
  }
}

/** "10px", "50%", 10 or "auto" -> { type, value } */
export const parse = value => {
  switch (typeof value) {
    case 'number':
      return { type: 'px', value }
    case 'string':
      return getType(value)
    default:
      return { type: '', value }
  }
}

/** A non-negative px or % size */
export const isValid = value => {
  if (typeof value === 'string') {
    const num = parse(value)

    return (num.type === '%' || num.type === 'px') && num.value >= 0
  }

  return value >= 0
}
