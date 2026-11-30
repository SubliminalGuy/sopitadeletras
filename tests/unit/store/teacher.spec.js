import Vue from 'vue'
import Vuex from 'vuex'
import teacher from '@/store/modules/teacher'

Vue.use(Vuex)

describe('teacher store module', () => {
  let store
  beforeEach(() => { store = new Vuex.Store({ modules: { teacher } }) })

  it('starts logged out with no custom words', () => {
    expect(store.getters.getTeacherLoggedIn).toBe(false)
    expect(store.getters.getCustomWords).toEqual([])
  })

  it('logs in with valid credentials', async () => {
    const ok = await store.dispatch('teacherLogin', { username: 'teresa', password: 'teresa' })
    expect(ok).toBe(true)
    expect(store.getters.getTeacherLoggedIn).toBe(true)
  })

  it.each([
    ['teresa', 'wrong'],
    ['wrong', 'teresa'],
    ['', ''],
    ['Teresa', 'teresa']
  ])('rejects invalid credentials (%s / %s)', async (username, password) => {
    const ok = await store.dispatch('teacherLogin', { username, password })
    expect(ok).toBe(false)
    expect(store.getters.getTeacherLoggedIn).toBe(false)
  })

  it('stores custom words and clears them on logout', async () => {
    await store.dispatch('teacherLogin', { username: 'teresa', password: 'teresa' })
    store.dispatch('setCustomWords', ['uno', 'dos'])
    expect(store.getters.getCustomWords).toEqual(['uno', 'dos'])
    store.dispatch('teacherLogout')
    expect(store.getters.getTeacherLoggedIn).toBe(false)
    expect(store.getters.getCustomWords).toEqual([])
  })
})
