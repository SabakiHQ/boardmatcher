export type Sign = -1 | 0 | 1
export type BoardData = readonly (readonly Sign[])[]
export type Vertex = [x: number, y: number]
export type SignedVertex = readonly [vertex: Readonly<Vertex>, sign: Sign]

export type Pattern = {
  readonly name?: string | null
  readonly url?: string | null
  readonly size?: number | string | null
  readonly type?: 'corner' | null
  readonly anchors?: readonly SignedVertex[] | null
  readonly vertices: readonly SignedVertex[]
  readonly match?:
    ((data: BoardData, vertex: Readonly<Vertex>) => Iterable<Match>) | null
}

export type Match = {
  symmetryIndex: number
  invert: boolean
  anchors: Vertex[]
  vertices: Vertex[]
}

export type PatternMatch = {
  pattern: Pattern
  match: Match
}

export function nameMove(
  data: BoardData,
  sign: Sign,
  vertex: Readonly<Vertex> | null,
  options?: {library?: Iterable<Pattern> | null} | null,
): string | null | undefined

export function findPatternInMove(
  data: BoardData,
  sign: Sign,
  vertex: Readonly<Vertex> | null,
  options?: {library?: Iterable<Pattern> | null} | null,
): PatternMatch | null

export function findPatternsInMove(
  data: BoardData,
  sign: Sign,
  vertex: Readonly<Vertex> | null,
  options?: {library?: Iterable<Pattern> | null} | null,
): Generator<PatternMatch, void, unknown>

export function matchPattern(
  data: BoardData,
  anchor: Readonly<Vertex>,
  pattern: Pattern,
): Generator<Match, void, unknown>

export function matchCorner(
  data: BoardData,
  pattern: Pattern,
): Generator<Match, void, unknown>
