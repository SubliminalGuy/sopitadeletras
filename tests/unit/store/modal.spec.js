import Vue from 'vue'
import Vuex from 'vuex'
import modal from '@/store/modules/modal'

Vue.use(Vuex)

describe('modal store module', () => {
  it('is hidden initially and can be shown and hidden', () => {
    const store = new Vuex.Store({ modules: { modal } })
    expect(store.getters.getModal).toBe(false)
    store.dispatch('showModal')
    expect(store.getters.getModal).toBe(true)
    store.dispatch('hideModal')
    expect(store.getters.getModal).toBe(false)
  })
})
