import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import MoodPanel from '~/components/dashboard/step2/MoodPanel.vue'
import { MOOD_KEYS } from '~/utils/moods'

describe('DashboardStep2MoodPanel', () => {
  it('renders one card per mood, with the right data-mood', async () => {
    const wrapper = await mountSuspended(MoodPanel)
    const cards = wrapper.findAll('.mcard')
    expect(cards).toHaveLength(MOOD_KEYS.length)
    expect(cards.map((c) => c.attributes('data-mood'))).toEqual([...MOOD_KEYS])
  })

  it('selecting a card updates the wizard store and marks it active', async () => {
    const wrapper = await mountSuspended(MoodPanel)
    const wizard = useWizardStore()
    expect(wizard.mood).toBe('neobrutal')

    const terminalCard = wrapper.find("[data-mood='terminal']")
    await terminalCard.find('button').trigger('click')

    expect(wizard.mood).toBe('terminal')
    expect(terminalCard.classes()).toContain('on')
  })
})
