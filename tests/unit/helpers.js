import { createLocalVue } from '@vue/test-utils'
import Vuex from 'vuex'

export const localVue = createLocalVue()
localVue.use(Vuex)

// The store module imports `vue` and calls Vue.use(Vuex) itself; createStore()
// returns a brand-new instance with fresh state for every test.
export { createStore } from '@/store'
