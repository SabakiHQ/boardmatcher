const t = require('tap')
const boardmatcher = require('..')
const data = require('./data')

let names = (...args) =>
  [...boardmatcher.findPatternsInMove(...args)].map(({pattern}) => pattern.name)

let boardWithStones = stones => {
  let board = [...Array(19)].map(() => Array(19).fill(0))
  for (let [x, y, sign] of stones) board[y][x] = sign

  return board
}

t.test('should yield only Pass for a pass', t => {
  t.same(names(data.unfinished, 1, [-1, -1]), ['Pass'])
  t.end()
})

t.test('should yield nothing for an occupied point', t => {
  t.same(names(data.unfinished, 1, [0, 1]), [])
  t.end()
})

t.test('should yield only Suicide, even when atari matches', t => {
  let board = boardWithStones([
    [4, 0, -1],
    [4, 1, 1],
    [6, 0, -1],
    [5, 1, -1],
  ])

  t.same(names(board, 1, [5, 0]), ['Suicide'])
  t.end()
})

t.test('should not yield Suicide for a take', t => {
  let custom = JSON.parse(JSON.stringify(data.unfinished))

  custom[6][12] = 1
  custom[8][12] = 1
  custom[7][13] = 1

  t.notOk(names(custom, -1, [12, 7]).includes('Suicide'))
  t.end()
})

t.test('should yield Take before Atari', t => {
  let board = boardWithStones([
    [4, 5, -1],
    [4, 4, 1],
    [4, 6, 1],
    [6, 5, -1],
    [6, 4, 1],
    [6, 6, 1],
    [7, 5, 1],
  ])

  t.same(names(board, 1, [5, 5]), ['Take', 'Atari'])
  t.end()
})

t.test('should yield shapes after Atari', t => {
  let board = boardWithStones([
    [3, 0, 1],
    [4, 0, -1],
  ])

  t.same(names(board, 1, [4, 1]), ['Atari', 'Hane'])
  t.end()
})

t.test('should yield Atari once when the move ataris two groups', t => {
  let board = boardWithStones([
    [4, 0, -1],
    [6, 0, -1],
    [4, 1, 1],
    [6, 1, 1],
  ])

  t.equal(names(board, 1, [5, 0]).filter(name => name === 'Atari').length, 1)
  t.end()
})

t.test('should yield Fill without Connect', t => {
  let result = names(data.unfinished, -1, [0, 4])

  t.ok(result.includes('Fill'))
  t.notOk(result.includes('Connect'))
  t.end()
})

t.test('should yield hoshis after shapes', t => {
  t.same(names(boardWithStones([[9, 4, 1]]), 1, [9, 3]), ['Stretch', 'Hoshi'])
  t.end()
})

t.test('should yield each match of a shape once', t => {
  t.equal(
    names(data.unfinished, 1, [3, 3]).filter(name => name === 'Cut').length,
    2,
  )
  t.end()
})
