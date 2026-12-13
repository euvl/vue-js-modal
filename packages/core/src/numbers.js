/**
 * Clamps value to [from, to]. With an inverted range (from > to) values
 * below `from` become `from`, everything else `to`.
 */
export const inRange = (from, to, value) => {
  return value < from ? from : value > to ? to : value
}
