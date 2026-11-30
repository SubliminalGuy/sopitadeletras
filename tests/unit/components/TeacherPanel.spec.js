import { mount } from '@vue/test-utils'
import TeacherPanel from '@/components/TeacherPanel.vue'
import { localVue, createStore } from '../helpers'
import data from '@/utils/data.json'

const flush = () => new Promise(resolve => setTimeout(resolve))

function mountPanel(store = createStore()) {
  return { store, wrapper: mount(TeacherPanel, { localVue, store }) }
}

async function login(wrapper, username = 'teresa', password = 'teresa') {
  await wrapper.find('input[type="text"]').setValue(username)
  await wrapper.find('input[type="password"]').setValue(password)
  await wrapper.find('.teacher-btn').trigger('click')
  await flush()
}

async function fillWords(wrapper, words) {
  const inputs = wrapper.findAll('input.teacher-input')
  for (let i = 0; i < words.length; i++) {
    await inputs.at(i).setValue(words[i])
  }
}

const clickButton = (wrapper, label) =>
  wrapper.findAll('button').filter(b => b.text() === label).at(0).trigger('click')

describe('TeacherPanel.vue', () => {
  it('shows the login step when not logged in', () => {
    const { wrapper } = mountPanel()
    expect(wrapper.find('.teacher-title').text()).toBe('Acceso del profesor')
  })

  it('starts on the words step when already logged in', () => {
    const store = createStore()
    store.commit('teacherLogin')
    const { wrapper } = mountPanel(store)
    expect(wrapper.find('.teacher-title').text()).toBe('Configurar palabras')
    expect(wrapper.findAll('input.teacher-input')).toHaveLength(7)
  })

  it('shows an error for wrong credentials', async () => {
    const { wrapper, store } = mountPanel()
    await login(wrapper, 'teresa', 'nope')
    expect(wrapper.find('.teacher-error').exists()).toBe(true)
    expect(store.getters.getTeacherLoggedIn).toBe(false)
  })

  it('logs in via Enter key and switches to the words step', async () => {
    const { wrapper, store } = mountPanel()
    await wrapper.find('input[type="text"]').setValue('teresa')
    const pw = wrapper.find('input[type="password"]')
    await pw.setValue('teresa')
    await pw.trigger('keyup.enter')
    await flush()
    expect(store.getters.getTeacherLoggedIn).toBe(true)
    expect(wrapper.find('.teacher-title').text()).toBe('Configurar palabras')
  })

  it('requires at least 5 non-empty words', async () => {
    const { wrapper, store } = mountPanel()
    await login(wrapper)
    await fillWords(wrapper, ['uno', 'dos', '   ', 'tres', 'cuatro'])
    await clickButton(wrapper, 'Aplicar')
    await flush()
    expect(wrapper.find('.teacher-error').text()).toContain('al menos 5 palabras')
    expect(store.getters.getCustomWords).toEqual([])
    expect(wrapper.emitted('close')).toBeFalsy()
  })

  it('generates a custom puzzle with trimmed words and closes', async () => {
    const { wrapper, store } = mountPanel()
    store.commit('showModal')
    store.commit('updateFundstueckCount')
    await login(wrapper)
    await fillWords(wrapper, [' perro ', 'gato', 'casa', 'sol', 'luna', '', 'mar'])
    await clickButton(wrapper, 'Aplicar')
    await flush()

    const words = ['perro', 'gato', 'casa', 'sol', 'luna', 'mar']
    expect(store.getters.getCustomWords).toEqual(words)
    expect(store.getters.getPalabrasCount).toBe(6)
    expect(store.getters.getAlphabet).not.toBe(data.sopita)
    expect(store.getters.getModal).toBe(false)
    expect(store.getters.getFundstueckCount).toBe(0)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('shows an error if the words cannot be placed', async () => {
    const { wrapper, store } = mountPanel()
    await login(wrapper)
    await fillWords(wrapper, ['unapalabramuylarga', 'dos', 'tres', 'cuatro', 'cinco'])
    await clickButton(wrapper, 'Aplicar')
    await flush()
    expect(wrapper.find('.teacher-error').text()).toContain('No se pudieron colocar')
    expect(store.getters.getCustomWords).toEqual([])
    expect(store.getters.getAlphabet).toBe(data.sopita)
    expect(wrapper.emitted('close')).toBeFalsy()
  })

  it('logout resets everything and closes', async () => {
    const { wrapper, store } = mountPanel()
    await login(wrapper)
    await store.dispatch('generateCustomPuzzle', ['perro', 'gato', 'casa', 'sol', 'luna'])
    store.commit('setCustomWords', ['perro'])
    store.commit('updateFundstueckCount')
    store.commit('showModal')

    await clickButton(wrapper, 'Salir')

    expect(store.getters.getTeacherLoggedIn).toBe(false)
    expect(store.getters.getCustomWords).toEqual([])
    expect(store.getters.getAlphabet).toBe(data.sopita)
    expect(store.getters.getFundstueckCount).toBe(0)
    expect(store.getters.getModal).toBe(false)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it.each(['.teacher-close', '.teacher-backdrop'])('emits close when %s is clicked', async selector => {
    const { wrapper } = mountPanel()
    await wrapper.find(selector).trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
