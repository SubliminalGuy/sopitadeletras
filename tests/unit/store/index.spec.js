import store, { createStore } from '@/store'
import data from '@/utils/data.json'
import solution from '@/utils/solution.json'

describe('root store', () => {
  let s
  beforeEach(() => { s = createStore() })

  it('exports a default store instance', () => {
    expect(store.getters.getAlphabet).toBe(data.sopita)
  })

  it('initialises with the default puzzle and recolored solutions', () => {
    expect(s.getters.getAlphabet).toBe(data.sopita)
    expect(s.getters.getPalabrasCount).toBe(solution.palabras.length)
    s.getters.getPalabras.forEach((p, i) => {
      expect(p.solucion).toEqual(solution.palabras[i].solucion)
      expect(p.fields).toEqual(solution.palabras[i].fields)
      expect(p.color).toMatch(/^hsl\(/)
    })
  })

  it('wires up all sub-modules', () => {
    expect(s.getters.getLoggerStatus).toBe(false)
    expect(s.getters.getModal).toBe(false)
    expect(s.getters.getTeacherLoggedIn).toBe(false)
  })

  it('updateAlphabet replaces the grid', () => {
    const grid = [{ letra: 'X', key: 0 }]
    s.dispatch('updateAlphabet', grid)
    expect(s.getters.getAlphabet).toBe(grid)
  })

  it('generateCustomPuzzle builds a new grid and word list on success', async () => {
    const words = ['perro', 'gato', 'casa', 'sol', 'luna']
    const ok = await s.dispatch('generateCustomPuzzle', words)
    expect(ok).toBe(true)
    expect(s.getters.getAlphabet).toHaveLength(144)
    expect(s.getters.getAlphabet).not.toBe(data.sopita)
    expect(s.getters.getPalabrasCount).toBe(5)
  })

  it('generateCustomPuzzle leaves state untouched on failure', async () => {
    const before = { alphabet: s.getters.getAlphabet, palabras: s.getters.getPalabras }
    const ok = await s.dispatch('generateCustomPuzzle', ['abcdefghijklmnop'])
    expect(ok).toBe(false)
    expect(s.getters.getAlphabet).toBe(before.alphabet)
    expect(s.getters.getPalabras).toBe(before.palabras)
  })

  it('resetToDefault restores the default puzzle', async () => {
    await s.dispatch('generateCustomPuzzle', ['perro', 'gato', 'casa', 'sol', 'luna'])
    s.dispatch('resetToDefault')
    expect(s.getters.getAlphabet).toBe(data.sopita)
    expect(s.getters.getPalabrasCount).toBe(solution.palabras.length)
    expect(s.getters.getPalabras[0].fields).toEqual(solution.palabras[0].fields)
  })

  it('does not leak state between store instances', () => {
    s.dispatch('updateFundstueckCount')
    s.dispatch('showModal')
    const other = createStore()
    expect(other.getters.getFundstueckCount).toBe(0)
    expect(other.getters.getModal).toBe(false)
  })
})
