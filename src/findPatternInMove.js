const findPatternsInMove = require('./findPatternsInMove')

module.exports = function (...args) {
  for (let result of findPatternsInMove(...args)) return result

  return null
}
