import { mount } from '@vue/test-utils'
import App from '@/App.vue'
import { localVue, createStore } from '../helpers'

const chips = wrapper => wrapper.findAll('.word-chip').wrappers.map(w => w.text())

describe('App.vue', () => {
  beforeEach(() => jest.spyOn(console, 'log').mockImplementation(() => {}))
  afterEach(() => jest.restoreAllMocks())

  it('renders the default color words and a 12x12 grid', () => {
    const wrapper = mount(App, { localVue, store: createStore() })
    expect(wrapper.find('.headline').text()).toContain('colores')
    expect(chips(wrapper)).toEqual(['Amarillo', 'Azul', 'Blanco', 'Naranja', 'Negro', 'Rojo', 'Rosa', 'Verde'])
    expect(wrapper.findAll('.letter-box')).toHaveLength(144)
  })

  it('shows the teacher words when a teacher set custom words', async () => {
    const store = createStore()
    const wrapper = mount(App, { localVue, store })
    store.commit('teacherLogin')
    store.commit('setCustomWords', ['perro', 'gato'])
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.headline').text()).toBe('Buscad las siguientes palabras:')
    expect(chips(wrapper)).toEqual(['perro', 'gato'])
  })

  it('keeps the default words when logged in without custom words', async () => {
    const store = createStore()
    store.commit('teacherLogin')
    const wrapper = mount(App, { localVue, store })
    expect(chips(wrapper)).toHaveLength(8)
  })

  it('opens and closes the teacher panel', async () => {
    const wrapper = mount(App, { localVue, store: createStore() })
    expect(wrapper.find('.teacher-overlay').exists()).toBe(false)
    await wrapper.find('.teacher-nav-btn').trigger('click')
    expect(wrapper.find('.teacher-overlay').exists()).toBe(true)
    await wrapper.find('.teacher-close').trigger('click')
    expect(wrapper.find('.teacher-overlay').exists()).toBe(false)
  })
})
