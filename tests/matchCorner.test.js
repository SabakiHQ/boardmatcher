const {test} = require('node:test')
const assert = require('node:assert/strict')
const boardmatcher = require('..')
const data = require('./data')

test('should match corner', () => {
  let vertices = []
  let height = data.finished.length
  let width = data.finished[0].length

  for (let x = 0; x <= 5; x++) {
    for (let y = 0; y <= 5; y++) {
      if (data.finished[y][x] !== 0) {
        vertices.push([[x, y], data.finished[y][x]])
      }
    }
  }

  let matches = [...boardmatcher.matchCorner(data.finished, {vertices})]

  assert.deepEqual(matches[0], {
    symmetryIndex: 0,
    invert: false,
    anchors: [],
    vertices: vertices.map(([v, _]) => v),
  })

  matches = [
    ...boardmatcher.matchCorner(data.finished, {
      vertices: vertices.map(([v, s]) => [v, -s]),
    }),
  ]

  assert.deepEqual(matches[0], {
    symmetryIndex: 0,
    invert: true,
    anchors: [],
    vertices: vertices.map(([v, _]) => v),
  })

  matches = [
    ...boardmatcher.matchCorner(data.finished, {
      vertices: vertices.map(([[x, y], s]) => [
        [width - x - 1, height - y - 1],
        s,
      ]),
    }),
  ]

  assert.deepEqual(matches[0], {
    symmetryIndex: 3,
    invert: false,
    anchors: [],
    vertices: vertices.map(([v, _]) => v),
  })
})

test('should not match patterns in the center of the board', () => {
  let vertices = []

  for (let x = 5; x <= 10; x++) {
    for (let y = 5; y <= 10; y++) {
      if (data.finished[y][x] !== 0) {
        vertices.push([[x - 5, y - 5], data.finished[y][x]])
      }
    }
  }

  let matches = [...boardmatcher.matchCorner(data.finished, {vertices})]

  assert.equal(matches.length, 0)
})

test('should match corner patterns on the edge and on boards of any shape', () => {
  let match = (width, height, stone, vertex) => {
    let board = [...Array(height)].map(() => Array(width).fill(0))

    board[stone[1]][stone[0]] = 1

    return [...boardmatcher.matchCorner(board, {vertices: [[vertex, 1]]})].map(
      x => x.symmetryIndex,
    )
  }

  // The last line used to be taken for the first one.
  assert.deepEqual(match(19, 19, [18, 0], [18, 0]), [0, 7])
  assert.deepEqual(match(19, 19, [0, 0], [18, 0]), [1, 6])
  assert.deepEqual(match(19, 19, [18, 5], [0, 5]), [1])
  assert.deepEqual(match(19, 9, [3, 7], [15, 3]), [])
  assert.deepEqual(match(19, 9, [3, 5], [15, 3]), [3])
  assert.deepEqual(match(7, 1, [6, 0], [0, 0]), [1, 3, 5, 7])
})
