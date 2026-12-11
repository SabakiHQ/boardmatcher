const {
  equals,
  hasVertex,
  getSymmetries,
  getBoardSymmetries,
} = require('./helper')

module.exports = function* (data, anchor, pattern) {
  let height = data.length
  let width = data.length === 0 ? 0 : data[0].length
  if (!hasVertex(anchor, width, height)) return
  if (pattern.size != null && (width !== height || width !== +pattern.size))
    return

  let [x, y] = anchor
  let sign = data[y][x]
  if (sign === 0) return

  let equalsVertex = equals(anchor)

  // Without a size, a corner pattern describes one corner, and its anchor has
  // to be nearer to that corner than to the others. (With a size it describes
  // the whole board.) The last four symmetries swap the axes.
  let inCorner = ([ax, ay], symmetryIndex) => {
    let [w, h] = symmetryIndex < 4 ? [width, height] : [height, width]

    return pattern.size != null || (2 * ax < w - 1 && 2 * ay < h - 1)
  }

  for (let [[ax, ay], as] of pattern.anchors || []) {
    // Hypothesize [x, y] === [ax, ay]

    // A corner pattern only fits the way the board symmetry that puts its
    // anchor there turns it.
    let hypotheses =
      pattern.type !== 'corner'
        ? Array(8).fill(true)
        : getBoardSymmetries([ax, ay], width, height).map(
            (v, i) => v != null && equalsVertex(v) && inCorner([ax, ay], i),
          )

    if (!hypotheses.includes(true)) continue

    for (let [[vx, vy], vs] of pattern.vertices) {
      let diff = [vx - ax, vy - ay]
      let symm = getSymmetries(diff)

      for (let k = 0; k < symm.length; k++) {
        if (!hypotheses[k]) continue
        let [wx, wy] = [x + symm[k][0], y + symm[k][1]]

        if (
          !hasVertex([wx, wy], width, height) ||
          data[wy][wx] !== vs * sign * as
        ) {
          hypotheses[k] = false
        }
      }

      if (!hypotheses.includes(true)) break
    }

    for (let i = 0; i < hypotheses.length; i++) {
      if (!hypotheses[i]) continue

      let transform = ([vx, vy]) =>
        getSymmetries([vx - ax, vy - ay])[i].map((d, j) => anchor[j] + d)

      yield {
        symmetryIndex: i,
        invert: sign !== as,
        anchors: pattern.anchors.map(([vertex, _]) => transform(vertex)),
        vertices: pattern.vertices.map(([vertex, _]) => transform(vertex)),
      }
    }
  }
}
