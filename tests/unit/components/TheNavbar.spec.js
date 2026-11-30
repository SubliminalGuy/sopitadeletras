import { shallowMount } from '@vue/test-utils'
import TheNavbar from '@/components/TheNavbar.vue'

describe('TheNavbar.vue', () => {
  it('renders the title', () => {
    const wrapper = shallowMount(TheNavbar)
    expect(wrapper.find('h2').text()).toBe('Sopa de letras: Los colores')
  })

  it('emits open-teacher when the teacher button is clicked', async () => {
    const wrapper = shallowMount(TheNavbar)
    await wrapper.find('.teacher-nav-btn').trigger('click')
    expect(wrapper.emitted('open-teacher')).toHaveLength(1)
  })
})
