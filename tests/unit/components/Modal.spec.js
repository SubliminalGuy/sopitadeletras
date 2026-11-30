import { shallowMount } from '@vue/test-utils'
import Modal from '@/components/Modal.vue'
import { localVue, createStore } from '../helpers'

describe('Modal.vue', () => {
  it('is not rendered while the modal is hidden', () => {
    const wrapper = shallowMount(Modal, { localVue, store: createStore() })
    expect(wrapper.find('.modalUpper').exists()).toBe(false)
  })

  it('renders the success message when shown', () => {
    const store = createStore()
    store.commit('showModal')
    const wrapper = shallowMount(Modal, { localVue, store })
    expect(wrapper.find('.modal-title').text()).toContain('Lo has logrado')
  })

  it('"Gracias" hides the modal, clears the colors and resets the counter', async () => {
    const store = createStore()
    store.commit('showModal')
    store.commit('updateFundstueckCount')
    store.commit('updateAlphabet', [
      { letra: 'A', key: 0, color: 'red' },
      { letra: 'B', key: 1 }
    ])
    const wrapper = shallowMount(Modal, { localVue, store })

    await wrapper.find('.ok-button').trigger('click')

    expect(store.getters.getModal).toBe(false)
    expect(store.getters.getFundstueckCount).toBe(0)
    expect(store.getters.getAlphabet).toEqual([
      { letra: 'A', key: 0, color: 'white' },
      { letra: 'B', key: 1, color: 'white' }
    ])
    expect(wrapper.find('.modalUpper').exists()).toBe(false)
  })
})
