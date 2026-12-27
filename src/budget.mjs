// One direction, one wavelength. Integer arithmetic in millionths of a dB.
const keys = 'txMin txMax sensitivity overload reserve km attenuation connections connectionLoss splices spliceLoss splitterLoss minLoss'.split(' ')

export function budget(input) {
  if (!input || typeof input !== 'object' || Object.keys(input).length !== keys.length) {
    throw new TypeError('Expected exactly the fields in examples/link.json')
  }
  const values = keys.map((key, i) => {
    const n = input[key]
    const count = key === 'connections' || key === 'splices'
    if (!Number.isFinite(n) || Math.abs(n) > 1000 || (i >= 4 && n < 0) ||
        (count ? !Number.isInteger(n) : Math.round(n * 1000) / 1000 !== n)) {
      throw new RangeError('Invalid field: ' + key)
    }
    return count ? n : Math.round(n * 1000)
  })
  const [low, high, sensitivity, overload, reserve, km, rate, pairs, pairLoss,
    joints, jointLoss, splitter, min] = values
  if (high < low || sensitivity >= overload) throw new RangeError('Reversed power limits')
  const parts = [km * rate, pairs * pairLoss * 1000, joints * jointLoss * 1000, splitter * 1000]
  const loss = parts.reduce((a, b) => a + b)
  if (loss < min * 1000) throw new RangeError('Minimum exceeds maximum path loss')
  const weak = low * 1000 - loss
  const strong = (high - min) * 1000
  const margin = weak - (sensitivity + reserve) * 1000
  const headroom = overload * 1000 - strong
  const warnings = []
  if (margin < 0) warnings.push('LOW_MARGIN')
  if (headroom < 0) warnings.push('OVERLOAD')
  return {
    lossDb: loss / 1e6, componentsDb: parts.map(x => x / 1e6),
    weakestDbm: weak / 1e6, strongestDbm: strong / 1e6,
    marginDb: margin / 1e6, overloadHeadroomDb: headroom / 1e6, warnings
  }
}
