import { beforeEach, describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DashboardPage from '~/pages/dashboard.vue'
import BottomNav from '~/components/dashboard/BottomNav.vue'

// The page always mounts all 3 panels and toggles them with `v-show`, so
// visibility lives in `style.display` of the root <section class="panel">.
const visibility = (wrapper: { findAll: (s: string) => { element: HTMLElement }[] }) =>
  wrapper.findAll('.wrap > .panel').map((p) => p.element.style.display !== 'none')

describe('dashboard wizard flow', () => {
  // The store is a singleton within the file — without a reset, state leaks between its.
  beforeEach(() => {
    useWizardStore().$reset()
  })

  it('starts on step 1 with the back button disabled', async () => {
    const page = await mountSuspended(DashboardPage)
    const nav = await mountSuspended(BottomNav)
    const [back, next] = nav.findAll('.bnav-inner button')

    expect(visibility(page)).toEqual([true, false, false])
    expect(nav.find('.prog').text()).toBe('1 / 3')
    expect(back!.attributes('disabled')).toBeDefined()
    expect(next!.attributes('disabled')).toBeUndefined()
  })

  it('walks forward through all three steps, one panel visible at a time', async () => {
    const page = await mountSuspended(DashboardPage)
    const nav = await mountSuspended(BottomNav)
    const next = nav.findAll('.bnav-inner button')[1]!

    await next.trigger('click')
    expect(useWizardStore().step).toBe(2)
    expect(visibility(page)).toEqual([false, true, false])
    expect(nav.find('.prog').text()).toBe('2 / 3')

    await next.trigger('click')
    expect(useWizardStore().step).toBe(3)
    expect(visibility(page)).toEqual([false, false, true])
    expect(nav.find('.prog').text()).toBe('3 / 3')
  })

  it('disables next on the last step and re-enables back', async () => {
    const wizard = useWizardStore()
    wizard.setStep(3)
    const nav = await mountSuspended(BottomNav)
    const [back, next] = nav.findAll('.bnav-inner button')

    expect(next!.attributes('disabled')).toBeDefined()
    expect(back!.attributes('disabled')).toBeUndefined()
  })

  it('walks back from step 3 to step 2', async () => {
    const wizard = useWizardStore()
    wizard.setStep(3)
    const page = await mountSuspended(DashboardPage)
    const nav = await mountSuspended(BottomNav)

    await nav.findAll('.bnav-inner button')[0]!.trigger('click')

    expect(wizard.step).toBe(2)
    expect(visibility(page)).toEqual([false, true, false])
  })

  it('clamps at both ends', () => {
    const wizard = useWizardStore()

    wizard.prev()
    expect(wizard.step).toBe(1)

    wizard.setStep(3)
    wizard.next()
    expect(wizard.step).toBe(3)
  })
})
