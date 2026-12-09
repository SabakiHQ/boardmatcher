const {test} = require('node:test')
const assert = require('node:assert/strict')
const boardmatcher = require('..')
const data = require('./data')

test('should match pattern', () => {
  let pattern = {
    anchors: [
      [[0, 2], 1],
      [[2, 2], 1],
    ],
    vertices: [
      [[1, 1], 1],
      [[2, 1], 0],
      [[1, 2], 0],
    ],
  }

  let matches = [
    ...boardmatcher.matchPattern(data.unfinished, [14, 2], pattern),
  ]
  assert.deepEqual(matches.map(x => x.symmetryIndex).sort(), [3, 7])
  assert.deepEqual(matches[0].anchors, [
    [16, 2],
    [14, 2],
  ])
  assert.deepEqual(matches[0].vertices, [
    [15, 3],
    [14, 3],
    [15, 2],
  ])

  matches = [...boardmatcher.matchPattern(data.unfinished, [0, 5], pattern)]
  assert.deepEqual(matches.map(x => x.symmetryIndex).sort(), [0, 1, 5, 7])
})

test('should respect size property of pattern', () => {
  let pattern = {
    anchors: [
      [[0, 2], 1],
      [[2, 2], 1],
    ],
    vertices: [
      [[1, 1], 1],
      [[2, 1], 0],
      [[1, 2], 0],
    ],
    size: 13,
  }

  let matches = [
    ...boardmatcher.matchPattern(data.unfinished, [14, 2], pattern),
  ]

  assert.equal(matches.length, 0)
})

test('should respect corner type of pattern', () => {
  let pattern = {
    anchors: [
      [[0, 2], 1],
      [[2, 2], 1],
    ],
    vertices: [
      [[1, 1], 1],
      [[2, 1], 0],
      [[1, 2], 0],
    ],
    type: 'corner',
  }

  let matches = [
    ...boardmatcher.matchPattern(data.unfinished, [14, 2], pattern),
  ]
  assert.equal(matches.length, 0)

  pattern = {
    anchors: [
      [[2, 2], 1],
      [[4, 2], 1],
    ],
    vertices: [
      [[3, 3], 1],
      [[3, 2], 0],
      [[4, 3], 0],
    ],
    type: 'corner',
  }

  // [14, 2] is the mirror image of the anchor [4, 2], so the pattern can only
  // lie mirrored there, not turned as well.
  matches = [...boardmatcher.matchPattern(data.unfinished, [14, 2], pattern)]
  assert.deepEqual(
    matches.map(x => x.symmetryIndex),
    [1],
  )
})

test('should find corner patterns in every corner of any board', () => {
  // A stone on the 3-4 point, nothing around it.
  let pattern = {
    type: 'corner',
    anchors: [[[2, 3], 1]],
    vertices: [
      [[2, 3], 1],
      [[2, 2], 0],
      [[3, 3], 0],
    ],
  }
  let find = (width, height) => {
    let result = []

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let board = [...Array(height)].map(() => Array(width).fill(0))

        board[y][x] = -1

        for (let match of boardmatcher.matchPattern(board, [x, y], pattern)) {
          assert.equal(match.invert, true)
          assert.deepEqual(match.anchors, [[x, y]])
          result.push([x, y, match.symmetryIndex])
        }
      }
    }

    return result
  }

  // x, y, symmetry
  assert.deepEqual(find(9, 9), [
    [3, 2, 4],
    [5, 2, 5],
    [2, 3, 0],
    [6, 3, 1],
    [2, 5, 2],
    [6, 5, 3],
    [3, 6, 6],
    [5, 6, 7],
  ])
  assert.deepEqual(
    find(13, 13).map(([x, y]) => [x, y]),
    [
      [3, 2],
      [9, 2],
      [2, 3],
      [10, 3],
      [2, 9],
      [10, 9],
      [3, 10],
      [9, 10],
    ],
  )
  // Seven lines: the fourth is the middle and belongs to neither corner, so
  // the point only exists with the three counted from the long side.
  assert.deepEqual(find(11, 7), [
    [3, 2, 4],
    [7, 2, 5],
    [3, 4, 6],
    [7, 4, 7],
  ])
  assert.deepEqual(find(5, 1), [])
})
