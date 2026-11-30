import { SIZE, randomVibrantColors, applyRandomColors, generateWordSoup } from '@/utils/wordSoup'

const toRowCol = key => ({ r: Math.floor(Number(key) / SIZE), c: Number(key) % SIZE })

describe('randomVibrantColors', () => {
  it('returns the requested number of HSL colors', () => {
    const colors = randomVibrantColors(5)
    expect(colors).toHaveLength(5)
    colors.forEach(c => expect(c).toMatch(/^hsl\(\d{1,3}, 85%, 58%\)$/))
  })

  it('spreads hues evenly around the color wheel', () => {
    const hues = randomVibrantColors(4).map(c => Number(c.match(/hsl\((\d+)/)[1]))
    for (let i = 1; i < hues.length; i++) {
      expect((hues[i] - hues[0] + 360) % 360).toBe(i * 90)
    }
    hues.forEach(h => {
      expect(h).toBeGreaterThanOrEqual(0)
      expect(h).toBeLessThan(360)
    })
  })

  it('returns distinct colors', () => {
    const colors = randomVibrantColors(8)
    expect(new Set(colors).size).toBe(8)
  })
})

describe('applyRandomColors', () => {
  it('assigns a color to every entry without mutating the input', () => {
    const input = [{ fields: ['1'], color: '#000' }, { fields: ['2'], color: '#000' }]
    const result = applyRandomColors(input)
    expect(result).toHaveLength(2)
    expect(result[0]).not.toBe(input[0])
    expect(input[0].color).toBe('#000')
    result.forEach((p, i) => {
      expect(p.fields).toEqual(input[i].fields)
      expect(p.color).toMatch(/^hsl\(/)
    })
  })
})

describe('generateWordSoup', () => {
  const WORDS = ['perro', 'gato', 'casa', 'sol', 'luna', 'agua', 'arbol']

  it('produces a full grid of single letters with sequential keys', () => {
    const { sopita } = generateWordSoup(WORDS)
    expect(sopita).toHaveLength(SIZE * SIZE)
    sopita.forEach((cell, i) => {
      expect(cell.key).toBe(i)
      expect(cell.letra).toMatch(/^[A-Z]$/)
    })
  })

  it('places every word (upper-cased) along a straight, supported direction', () => {
    const { sopita, palabras } = generateWordSoup(WORDS)
    expect(palabras).toHaveLength(WORDS.length)

    palabras.forEach((p, wi) => {
      const word = WORDS[wi].toUpperCase()
      expect(p.fields).toHaveLength(word.length)
      expect(p.solucion).toEqual([p.fields[0], p.fields[p.fields.length - 1]])
      expect(p.color).toMatch(/^hsl\(/)

      // letters in the grid spell the word
      expect(p.fields.map(k => sopita[Number(k)].letra).join('')).toBe(word)

      // consecutive cells move by a constant allowed step
      const allowed = [[0, 1], [1, 0], [1, 1], [1, -1]]
      const a = toRowCol(p.fields[0])
      const b = p.fields.length > 1 ? toRowCol(p.fields[1]) : a
      const step = [b.r - a.r, b.c - a.c]
      expect(allowed).toContainEqual(step)
      p.fields.forEach((k, i) => {
        const { r, c } = toRowCol(k)
        expect(r).toBe(a.r + step[0] * i)
        expect(c).toBe(a.c + step[1] * i)
        expect(r).toBeGreaterThanOrEqual(0)
        expect(r).toBeLessThan(SIZE)
        expect(c).toBeGreaterThanOrEqual(0)
        expect(c).toBeLessThan(SIZE)
      })
    })
  })

  it('uses string keys in solucion and fields (matches the DOM id format)', () => {
    const { palabras } = generateWordSoup(['hola', 'adios', 'gracias', 'bueno', 'malo'])
    palabras.forEach(p => {
      p.solucion.forEach(k => expect(typeof k).toBe('string'))
      p.fields.forEach(k => expect(typeof k).toBe('string'))
    })
  })

  it('trims whitespace and skips empty words', () => {
    const { palabras, sopita } = generateWordSoup(['  sol ', '', '   ', 'mar'])
    expect(palabras).toHaveLength(2)
    expect(palabras[0].fields.map(k => sopita[Number(k)].letra).join('')).toBe('SOL')
    expect(palabras[1].fields.map(k => sopita[Number(k)].letra).join('')).toBe('MAR')
  })

  it('accepts a word exactly as long as the grid', () => {
    const word = 'A'.repeat(SIZE - 1) + 'B'
    const result = generateWordSoup([word])
    expect(result).not.toBeNull()
    expect(result.palabras[0].fields).toHaveLength(SIZE)
  })

  it('returns null when a word is longer than the grid', () => {
    expect(generateWordSoup(['x'.repeat(SIZE + 1)])).toBeNull()
  })

  it('returns null when words cannot all be placed', () => {
    // 13 full-length words made of distinct letters can never cross each other,
    // but a 12x12 grid only fits 12 non-crossing full-length lines
    const words = Array.from({ length: 13 }, (_, i) => String.fromCharCode(65 + i).repeat(SIZE))
    expect(generateWordSoup(words)).toBeNull()
  })

  it('fills free cells with random letters (deterministic with mocked Math.random)', () => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(0)
    try {
      // Math.random() === 0 -> direction "right", row 0, col 0; fillers are 'A'
      const { sopita, palabras } = generateWordSoup(['xyz'])
      expect(palabras[0].fields).toEqual(['0', '1', '2'])
      expect(palabras[0].solucion).toEqual(['0', '2'])
      expect(sopita.slice(0, 3).map(c => c.letra).join('')).toBe('XYZ')
      expect(sopita.slice(3).every(c => c.letra === 'A')).toBe(true)
    } finally {
      spy.mockRestore()
    }
  })

  it('allows words to share a matching letter at an intersection', () => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(0)
    try {
      // both words go right from (0,0); "SOL" then "SO" overlap completely on matching letters
      const result = generateWordSoup(['sol', 'so'])
      expect(result).not.toBeNull()
      expect(result.palabras[1].fields).toEqual(['0', '1'])
    } finally {
      spy.mockRestore()
    }
  })

  it('returns null when the only possible placement conflicts', () => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(0)
    try {
      // with Math.random fixed at 0 every attempt targets (0,0) going right -> conflict
      expect(generateWordSoup(['sol', 'mar'])).toBeNull()
    } finally {
      spy.mockRestore()
    }
  })
})
