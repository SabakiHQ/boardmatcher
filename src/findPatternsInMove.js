const matchShape = require('./matchPattern')
const {
  equals,
  hasVertex,
  getNeighbors,
  getPseudoLibertyCount,
  getUnnamedHoshis,
} = require('./helper')

function* findPatternsInMove(data, sign, vertex, options) {
  let {library = null} = options || {}
  let height = data.length
  let width = data.length === 0 ? 0 : data[0].length
  let isPass = sign === 0 || vertex == null || !hasVertex(vertex, width, height)

  let getDummyPatternMatch = (name, url = null) => ({
    pattern: {
      name,
      url,
      anchors: isPass ? [] : [[vertex, sign]],
      vertices: [],
    },
    match: {
      symmetryIndex: 0,
      invert: false,
      anchors: isPass ? [] : [vertex],
      vertices: [],
    },
  })

  if (isPass) {
    yield getDummyPatternMatch('Pass', 'https://senseis.xmp.net/?Pass')
    return
  }

  let [x, y] = vertex
  let oldSign = data[y][x]
  if (oldSign !== 0) return
  if (library == null) library = require('../library')

  let equalsVertex = equals(vertex)
  let neighbors = getNeighbors(vertex, width, height)

  // Check atari & capture
  // We want to return suicide before atari,
  // but need to calculate capture before suicide
  // (since a capture is never suicide)

  let isTake = false
  let isAtari = false

  for (let [nx, ny] of neighbors) {
    if (data[ny][nx] !== -sign) continue

    let libertyCount = getPseudoLibertyCount([nx, ny], data)
    if (libertyCount === 1) isTake = true
    if (libertyCount === 2) isAtari = true
  }

  // Check suicide

  let nextData = data.map((row, j) =>
    y !== j ? row : row.map((s, i) => (x !== i ? s : sign)),
  )

  // nextData is the board after the move, but without captured stones removed.
  // Its liberty count is wrong after a take, so we also have to check isTake
  if (!isTake && getPseudoLibertyCount(vertex, nextData) === 0) {
    yield getDummyPatternMatch('Suicide', 'https://senseis.xmp.net/?Suicide')
    return
  }

  if (isTake) yield getDummyPatternMatch('Take')
  if (isAtari)
    yield getDummyPatternMatch('Atari', 'https://senseis.xmp.net/?Atari')

  // Check connection

  let friendlies = neighbors.filter(([nx, ny]) => data[ny][nx] === sign)
  if (friendlies.length === neighbors.length) yield getDummyPatternMatch('Fill')
  else if (friendlies.length >= 2) yield getDummyPatternMatch('Connect')

  // This is like the suicide check above -- nextData includes stones that may
  // have been captured, so we don't want to pattern-match against bad data.
  // (Making nextData accurate would require flood fill.)

  if (!isTake) {
    for (let pattern of library) {
      if (pattern.match != null) {
        for (let match of pattern.match(nextData, vertex)) {
          yield {pattern, match}
        }

        continue
      }

      // A board may match the same pattern in several symmetries
      // We track matched stones so we don't report the same shape twice
      let matchedVertexSets = new Set()

      for (let match of matchShape(nextData, vertex, pattern)) {
        let vertexSet = match.vertices
          .map(v => v.join(','))
          .sort()
          .join(';')
        if (matchedVertexSets.has(vertexSet)) continue

        matchedVertexSets.add(vertexSet)
        yield {pattern, match}
      }
    }
  }

  // Match hoshis

  if (equalsVertex([(width - 1) / 2, (height - 1) / 2]))
    yield getDummyPatternMatch('Tengen', 'https://senseis.xmp.net/?Tengen')
  if (getUnnamedHoshis(width, height).some(equalsVertex))
    yield getDummyPatternMatch('Hoshi', 'https://senseis.xmp.net/?StarPoint')
}

module.exports = findPatternsInMove
