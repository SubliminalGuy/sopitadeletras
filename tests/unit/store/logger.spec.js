import Vue from 'vue'
import Vuex from 'vuex'
import logger from '@/store/modules/logger'

Vue.use(Vuex)

const makeStore = () => new Vuex.Store({ modules: { logger } })

describe('logger store module', () => {
  let store
  beforeEach(() => { store = makeStore() })

  it('has a fresh initial state for every store', () => {
    store.dispatch('startLogging')
    store.dispatch('updateCollectedKeys', '1')
    const other = makeStore()
    expect(other.getters.getLoggerStatus).toBe(false)
    expect(other.getters.getCollectedKeys).toEqual([])
    expect(other.getters.getFundstueckCount).toBe(0)
    expect(other.getters.getFoundWordIds).toEqual([])
  })

  it('starts and stops logging', () => {
    store.dispatch('startLogging')
    expect(store.getters.getLoggerStatus).toBe(true)
    store.dispatch('stopLogging')
    expect(store.getters.getLoggerStatus).toBe(false)
  })

  it('collects keys and empties them in place', () => {
    store.dispatch('updateCollectedKeys', '5')
    store.dispatch('updateCollectedKeys', '9')
    const keys = store.getters.getCollectedKeys
    expect(keys).toEqual(['5', '9'])
    store.dispatch('emptyArray')
    expect(store.getters.getCollectedKeys).toEqual([])
    expect(store.getters.getCollectedKeys).toBe(keys)
  })

  it('increments and resets the found-word counter', () => {
    store.dispatch('updateFundstueckCount')
    store.dispatch('updateFundstueckCount')
    expect(store.getters.getFundstueckCount).toBe(2)
    store.dispatch('deleteFundstueckCount')
    expect(store.getters.getFundstueckCount).toBe(0)
  })

  it('counts the same word id only once', () => {
    store.dispatch('updateFundstueckCount', 'a')
    store.dispatch('updateFundstueckCount', 'a')
    expect(store.getters.getFundstueckCount).toBe(1)
    expect(store.getters.getFoundWordIds).toEqual(['a'])
    store.dispatch('updateFundstueckCount', 'b')
    expect(store.getters.getFundstueckCount).toBe(2)
    expect(store.getters.getFoundWordIds).toEqual(['a', 'b'])
  })

  it('resetting clears the found word ids so words can be found again', () => {
    store.dispatch('updateFundstueckCount', 'a')
    store.dispatch('deleteFundstueckCount')
    expect(store.getters.getFundstueckCount).toBe(0)
    expect(store.getters.getFoundWordIds).toEqual([])
    store.dispatch('updateFundstueckCount', 'a')
    expect(store.getters.getFundstueckCount).toBe(1)
  })
})
