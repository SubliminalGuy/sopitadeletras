import { shallowMount } from '@vue/test-utils'
import LetterShow from '@/components/LetterShow.vue'
import { localVue, createStore } from '../helpers'

const WORDS = [
  { solucion: ['0', '2'], fields: ['0', '1', '2'], color: 'red' },
  { solucion: ['12', '36'], fields: ['12', '24', '36'], color: 'blue' }
]

const GRID = Array.from({ length: 144 }, (_, key) => ({ letra: 'A', key }))

function setup() {
  const store = createStore()
  store.commit('updateAlphabet', GRID)
  store.commit('updatePalabras', WORDS)
  jest.spyOn(store, 'dispatch')
  return store
}

function mountLetter(store, id, props = {}) {
  return shallowMount(LetterShow, { localVue, store, propsData: { id, msg: 'A', ...props } })
}

// simulate a click by the user on the letter with the given id
const click = (store, id) => mountLetter(store, id).trigger('mousedown')

describe('LetterShow.vue', () => {
  it('renders the letter and its background color', () => {
    const wrapper = mountLetter(setup(), 7, { msg: 'Ñ', color: 'green' })
    expect(wrapper.find('h1').text()).toBe('Ñ')
    expect(wrapper.attributes('id')).toBe('7')
    expect(wrapper.element.style.backgroundColor).toBe('green')
  })

  it('first click starts logging and records the key', async () => {
    const store = setup()
    await click(store, 0)
    expect(store.getters.getLoggerStatus).toBe(true)
    expect(store.getters.getCollectedKeys).toEqual(['0'])
  })

  it('second click on a matching end colors the word and resets the selection', async () => {
    const store = setup()
    await click(store, 0)
    await click(store, 2)

    expect(store.getters.getLoggerStatus).toBe(false)
    expect(store.getters.getCollectedKeys).toEqual([])
    expect(store.getters.getFundstueckCount).toBe(1)

    const grid = store.getters.getAlphabet
    expect(grid[0].color).toBe('red')
    expect(grid[1].color).toBe('red')
    expect(grid[2].color).toBe('red')
    expect(grid[3].color).toBeUndefined()
    expect(store.getters.getModal).toBe(false)
  })

  it('does not count a selection made in reverse order', async () => {
    const store = setup()
    await click(store, 2)
    await click(store, 0)
    expect(store.getters.getFundstueckCount).toBe(0)
    expect(store.getters.getAlphabet).toBe(GRID)
  })

  it('a wrong selection changes nothing but still resets the selection', async () => {
    const store = setup()
    await click(store, 0)
    await click(store, 5)
    expect(store.getters.getFundstueckCount).toBe(0)
    expect(store.getters.getAlphabet).toBe(GRID)
    expect(store.getters.getLoggerStatus).toBe(false)
    expect(store.getters.getCollectedKeys).toEqual([])
  })

  it('shows the success modal once all words are found', async () => {
    const store = setup()
    await click(store, 0)
    await click(store, 2)
    expect(store.getters.getModal).toBe(false)
    await click(store, 12)
    await click(store, 36)
    expect(store.getters.getFundstueckCount).toBe(2)
    expect(store.getters.getModal).toBe(true)
    expect(store.dispatch).toHaveBeenCalledWith('showModal')
  })

  it('counts a word found twice only once', async () => {
    const store = setup()
    await click(store, 0)
    await click(store, 2)
    await click(store, 0)
    await click(store, 2)
    expect(store.getters.getFundstueckCount).toBe(1)
    expect(store.getters.getFoundWordIds).toEqual(['0-2'])
    expect(store.getters.getLoggerStatus).toBe(false)
    expect(store.getters.getCollectedKeys).toEqual([])
  })

  it('only shows the success modal when all distinct words are found', async () => {
    const store = setup()
    await click(store, 0)
    await click(store, 2)
    await click(store, 0)
    await click(store, 2)
    expect(store.getters.getFundstueckCount).toBe(1)
    expect(store.getters.getModal).toBe(false)
    expect(store.dispatch).not.toHaveBeenCalledWith('showModal')

    await click(store, 12)
    await click(store, 36)
    expect(store.getters.getFundstueckCount).toBe(2)
    expect(store.getters.getModal).toBe(true)
  })

  it('reacts to touchstart the same way as mousedown', async () => {
    const store = setup()
    await mountLetter(store, 0).trigger('touchstart')
    await mountLetter(store, 2).trigger('touchstart')
    expect(store.getters.getFundstueckCount).toBe(1)
  })

  describe('arrayEquals', () => {
    const { arrayEquals } = LetterShow.methods
    it.each([
      [['1', '2'], ['1', '2'], true],
      [['1', '2'], ['2', '1'], false],
      [['1'], ['1', '2'], false],
      [[], [], true],
      [['1'], [1], false],
      [null, [], false],
      [[], 'x', false]
    ])('arrayEquals(%j, %j) === %s', (a, b, expected) => {
      expect(arrayEquals(a, b)).toBe(expected)
    })
  })
})
