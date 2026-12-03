const {test} = require('node:test')
const assert = require('node:assert/strict')
const boardmatcher = require('..')
const data = require('./data')

let names = (...args) =>
  [...boardmatcher.findPatternsInMove(...args)].map(({pattern}) => pattern.name)

let boardWithStones = stones => {
  let board = [...Array(19)].map(() => Array(19).fill(0))
  for (let [x, y, sign] of stones) board[y][x] = sign

  return board
}

test('should yield only Pass for a pass', () => {
  assert.deepEqual(names(data.unfinished, 1, [-1, -1]), ['Pass'])
})

test('should yield nothing for an occupied point', () => {
  assert.deepEqual(names(data.unfinished, 1, [0, 1]), [])
})

test('should yield only Suicide, even when atari matches', () => {
  let board = boardWithStones([
    [4, 0, -1],
    [4, 1, 1],
    [6, 0, -1],
    [5, 1, -1],
  ])

  assert.deepEqual(names(board, 1, [5, 0]), ['Suicide'])
})

test('should not yield Suicide for a take', () => {
  let custom = JSON.parse(JSON.stringify(data.unfinished))

  custom[6][12] = 1
  custom[8][12] = 1
  custom[7][13] = 1

  assert.ok(!names(custom, -1, [12, 7]).includes('Suicide'))
})

test('should yield Take before Atari', () => {
  let board = boardWithStones([
    [4, 5, -1],
    [4, 4, 1],
    [4, 6, 1],
    [6, 5, -1],
    [6, 4, 1],
    [6, 6, 1],
    [7, 5, 1],
  ])

  assert.deepEqual(names(board, 1, [5, 5]), ['Take', 'Atari'])
})

test('should yield shapes after Atari', () => {
  let board = boardWithStones([
    [3, 0, 1],
    [4, 0, -1],
  ])

  assert.deepEqual(names(board, 1, [4, 1]), ['Atari', 'Hane'])
})

test('should yield Atari once when the move ataris two groups', () => {
  let board = boardWithStones([
    [4, 0, -1],
    [6, 0, -1],
    [4, 1, 1],
    [6, 1, 1],
  ])

  assert.equal(
    names(board, 1, [5, 0]).filter(name => name === 'Atari').length,
    1,
  )
})

test('should yield Fill without Connect', () => {
  let result = names(data.unfinished, -1, [0, 4])

  assert.ok(result.includes('Fill'))
  assert.ok(!result.includes('Connect'))
})

test('should yield hoshis after shapes', () => {
  assert.deepEqual(names(boardWithStones([[9, 4, 1]]), 1, [9, 3]), [
    'Stretch',
    'Hoshi',
  ])
})

test('should yield each match of a shape once', () => {
  assert.equal(
    names(data.unfinished, 1, [3, 3]).filter(name => name === 'Cut').length,
    2,
  )
})

test('should use the match function of a library pattern', () => {
  let board = boardWithStones([
    [3, 0, 1],
    [4, 0, -1],
  ])
  let custom = {
    name: 'Custom',
    vertices: [],
    match: (data, vertex) =>
      data[vertex[1]][vertex[0]] === 1
        ? [{symmetryIndex: 0, invert: false, anchors: [vertex], vertices: []}]
        : [],
  }
  let hane = require('../library').find(({name}) => name === 'Hane')
  let results = [
    ...boardmatcher.findPatternsInMove(board, 1, [4, 1], {
      library: [custom, hane],
    }),
  ]

  assert.deepEqual(
    results.map(({pattern}) => pattern.name),
    ['Atari', 'Custom', 'Hane'],
  )
  assert.equal(results[1].pattern, custom)
})

test('should yield every result of a match function', () => {
  let match = {symmetryIndex: 0, invert: false, anchors: [], vertices: []}
  let custom = {name: 'Custom', vertices: [], match: () => [match, match]}

  assert.deepEqual(names(data.empty, 1, [9, 9], {library: [custom]}), [
    'Custom',
    'Custom',
    'Tengen',
  ])
})

test('should not call match functions for a take', () => {
  let custom = {
    name: 'Custom',
    vertices: [],
    match: () => {
      throw new Error('called')
    },
  }

  assert.deepEqual(names(data.unfinished, -1, [2, 7], {library: [custom]}), [
    'Take',
  ])
})
