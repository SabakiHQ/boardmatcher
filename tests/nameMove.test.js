const {test} = require('node:test')
const assert = require('node:assert/strict')
const boardmatcher = require('..')
const data = require('./data')

test('should name passes', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [-1, -1]), 'Pass')
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [-1, -1]), 'Pass')
  assert.equal(boardmatcher.nameMove(data.unfinished, 0, [0, 0]), 'Pass')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [19, 19]), 'Pass')
})

test('should name suicides', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [0, 0]), 'Suicide')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [1, 5]), 'Suicide')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [0, 4]), 'Suicide')
})

test('should name suicide, not atari, when both match', () => {
  let board = [...Array(19)].map(() => Array(19).fill(0))

  board[0][4] = -1
  board[1][4] = 1
  board[0][6] = -1
  board[1][5] = -1

  assert.equal(boardmatcher.nameMove(board, 1, [5, 0]), 'Suicide')
})

test('should name takes', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [0, 0]), 'Take')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [14, 15]), 'Take')
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [2, 7]), 'Take')
})

test('should be able to distinguish between suicides and takes', () => {
  let custom = JSON.parse(JSON.stringify(data.unfinished))

  custom[6][12] = 1
  custom[8][12] = 1
  custom[7][13] = 1

  assert.equal(boardmatcher.nameMove(custom, -1, [12, 7]), 'Take')
})

test('should name ataris', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [17, 15]), 'Atari')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [18, 15]), 'Atari')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [15, 2]), 'Atari')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [3, 3]), 'Atari')
})

test('should name fills', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [0, 4]), 'Fill')
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [1, 5]), 'Fill')
})

test('should name connections', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [1, 2]), 'Connect')
  assert.equal(boardmatcher.nameMove(data.unfinished, -1, [1, 12]), 'Connect')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [12, 15]), 'Connect')
})

test('should name some shapes', () => {
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [7, 1]), 'Stretch')
  assert.equal(boardmatcher.nameMove(data.unfinished, 1, [10, 16]), 'Cut')
})

test('should name hoshis correctly', () => {
  assert.equal(boardmatcher.nameMove(data.empty, -1, [9, 9]), 'Tengen')
  assert.equal(boardmatcher.nameMove(data.empty, -1, [9, 3]), 'Hoshi')
  assert.equal(boardmatcher.nameMove(data.empty, 1, [9, 15]), 'Hoshi')
  assert.equal(boardmatcher.nameMove(data.empty, 1, [3, 3]), '4-4 Point')
  assert.equal(boardmatcher.nameMove(data.empty, 1, [15, 15]), '4-4 Point')
})
