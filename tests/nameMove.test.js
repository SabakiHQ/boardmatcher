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

test('should use the given library, or the default without options', () => {
  let board = [...Array(9)].map(() => Array(9).fill(0))
  let library = [{name: 'Anything', anchors: [[[0, 0], 1]], vertices: []}]

  board[2][2] = 1

  assert.equal(boardmatcher.nameMove(board, 1, [6, 6], {library}), 'Anything')
  assert.equal(boardmatcher.nameMove(board, 1, [6, 6], {library: []}), null)

  for (let options of [undefined, null, {}, {library: null}]) {
    assert.equal(boardmatcher.nameMove(board, 1, [3, 3], options), 'Diagonal')
  }
})

test('should name corner points by their distance on any board size', () => {
  let name = (size, vertex) =>
    boardmatcher.nameMove(
      [...Array(size)].map(() => Array(size).fill(0)),
      1,
      vertex,
    )

  for (let size of [9, 13, 19]) {
    let far = size - 1

    assert.equal(name(size, [2, 2]), '3-3 Point')
    assert.equal(name(size, [3, 2]), '3-4 Point')
    assert.equal(name(size, [far - 2, 3]), '3-4 Point')
    assert.equal(name(size, [3, far - 3]), '4-4 Point')
  }

  for (let size of [13, 19]) {
    let far = size - 1

    assert.equal(name(size, [4, 2]), '3-5 Point')
    assert.equal(name(size, [far - 3, 4]), '4-5 Point')
    assert.equal(name(size, [4, far - 4]), '5-5 Point')
    assert.equal(name(size, [far - 2, far - 5]), '6-3 Point')
    assert.equal(name(size, [5, 3]), '6-4 Point')
  }

  // On 9x9 the fifth line is the middle: these belong to no corner.
  assert.equal(name(9, [4, 2]), 'Hoshi')
  assert.equal(name(9, [4, 3]), null)
  assert.equal(name(9, [4, 4]), 'Tengen')
})

test('should name approaches and enclosures on smaller boards', () => {
  let board = [...Array(13)].map(() => Array(13).fill(0))

  board[3][10] = -1
  assert.equal(boardmatcher.nameMove(board, 1, [8, 2]), 'Low Approach')
  assert.equal(boardmatcher.nameMove(board, -1, [8, 2]), 'Low Enclosure')
})

test('should not take shapes near a corner for corner patterns', () => {
  let board = stones => {
    let result = [...Array(19)].map(() => Array(19).fill(0))

    for (let [x, y, sign] of stones) result[y][x] = sign

    return result
  }

  // One-point jumps along and towards the fourth line, corner empty. Turned
  // the other way round, these stones are a high enclosure.
  assert.equal(
    boardmatcher.nameMove(board([[12, 3, 1]]), 1, [14, 3]),
    'One-Point Jump',
  )
  assert.equal(
    boardmatcher.nameMove(board([[14, 5, 1]]), 1, [14, 3]),
    'One-Point Jump',
  )

  // Black encloses his own corner with a white stone far away on the side.
  assert.equal(
    boardmatcher.nameMove(
      board([
        [16, 3, 1],
        [12, 3, -1],
      ]),
      1,
      [14, 2],
    ),
    'Low Enclosure',
  )
})

test('should name the side star points by board size', () => {
  let names = (size, sign = 1) => {
    let board = [...Array(size)].map(() => Array(size).fill(0))
    let result = []

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (boardmatcher.nameMove(board, sign, [x, y]) === 'Hoshi')
          result.push([x, y])
      }
    }

    return result
  }

  assert.deepEqual(names(7), [])
  assert.deepEqual(names(13), [
    [6, 3],
    [3, 6],
    [9, 6],
    [6, 9],
  ])
  assert.deepEqual(names(19, -1), [
    [9, 3],
    [3, 9],
    [15, 9],
    [9, 15],
  ])
})

// '.' empty, 'X' black, 'O' white
function parseBoard(rows) {
  return rows.map(row =>
    [...row.replace(/\s/g, '')].map(c => (c === 'X' ? 1 : c === 'O' ? -1 : 0)),
  )
}

test('should count the liberties of bent groups correctly', () => {
  // The black three have one liberty, which both of its neighbours share.
  // Counting it twice used to leak into the white stones around.
  let capture = parseBoard([
    'X X O . . . .',
    'X . O . . . .',
    'O O . . . . .',
    '. . . . . . .',
    '. . . . . . .',
    '. . . . . . .',
    '. . . . . . .',
  ])

  assert.equal(boardmatcher.nameMove(capture, -1, [1, 1]), 'Take')

  // Capturing with a stone that has no liberty of its own until then.
  let captureInside = parseBoard([
    'X X O . . . .',
    'X . X X . . .',
    'O X . X . . .',
    '. X X . . . .',
    '. . . . . . .',
    '. . . . . . .',
    '. . . . . . .',
  ])

  assert.equal(boardmatcher.nameMove(captureInside, -1, [1, 1]), 'Take')

  let atari = parseBoard([
    'X X X . . . .',
    'X . O . . . .',
    'O O . . . . .',
    '. . . . . . .',
    '. . . . . . .',
    '. . . . . . .',
    '. . . . . . .',
  ])

  assert.equal(boardmatcher.nameMove(atari, -1, [3, 0]), 'Atari')
})

test('should agree with the rules about takes, suicides and ataris', () => {
  // Reference: flood fill the chain at a vertex and collect its liberties.
  let getLiberties = (board, [x, y]) => {
    let sign = board[y][x]
    let chain = new Set([`${x},${y}`])
    let liberties = new Set()
    let queue = [[x, y]]

    while (queue.length > 0) {
      let [vx, vy] = queue.pop()

      for (let [nx, ny] of [
        [vx - 1, vy],
        [vx + 1, vy],
        [vx, vy - 1],
        [vx, vy + 1],
      ]) {
        if (board[ny] == null || board[ny][nx] == null) continue

        let key = `${nx},${ny}`

        if (board[ny][nx] === 0) {
          liberties.add(key)
        } else if (board[ny][nx] === sign && !chain.has(key)) {
          chain.add(key)
          queue.push([nx, ny])
        }
      }
    }

    return liberties.size
  }

  let checked = 0

  for (let board of [data.unfinished, data.finished]) {
    for (let y = 0; y < board.length; y++) {
      for (let x = 0; x < board[y].length; x++) {
        if (board[y][x] !== 0) continue

        for (let sign of [1, -1]) {
          let enemies = [
            [x - 1, y],
            [x + 1, y],
            [x, y - 1],
            [x, y + 1],
          ]
            .filter(([nx, ny]) => board[ny] != null && board[ny][nx] === -sign)
            .map(vertex => getLiberties(board, vertex))
          let after = board.map(row => [...row])

          after[y][x] = sign

          let expected = enemies.includes(1)
            ? 'Take'
            : getLiberties(after, [x, y]) === 0
              ? 'Suicide'
              : enemies.includes(2)
                ? 'Atari'
                : null
          let name = boardmatcher.nameMove(board, sign, [x, y])

          if (expected != null || ['Take', 'Suicide', 'Atari'].includes(name)) {
            assert.equal(
              name,
              expected,
              `${sign > 0 ? 'black' : 'white'} at ${x}, ${y}`,
            )
          }

          checked++
        }
      }
    }
  }

  assert.equal(checked, 608)
})
