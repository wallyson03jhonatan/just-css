import { mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ComponentsPanel from '~/components/dashboard/step3/ComponentsPanel.vue'
import ComponentGallery from '~/components/landing/ComponentGallery.vue'
import ComponentRender from '~/components/shared/ComponentRender.vue'
import components from '~/mock/components.json'

describe('step 3 components page', () => {
  beforeEach(() => {
    useWizardStore().$reset()
  })

  it('the map links every card, in order, to an id that exists on the page', async () => {
    const wrapper = await mountSuspended(ComponentsPanel)
    const hrefs = wrapper.findAll('.cmap a').map(a => a.attributes('href'))
    const ids = wrapper.findAll('.ccard').map(c => c.attributes('id'))

    expect(ids).toEqual(components.map(c => `comp-${c.key}`))
    expect(hrefs.map(h => h?.slice(h.indexOf('#') + 1))).toEqual(ids)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('a map chip scrolls to its card and focuses it without writing the hash', async () => {
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {})
    const wrapper = await mountSuspended(ComponentsPanel, { attachTo: document.body })
    const before = useRoute().fullPath

    await wrapper.find('.cmap a[href="#comp-chart"]').trigger('click')

    expect(scroll).toHaveBeenCalledOnce()
    expect(scroll.mock.contexts[0]).toBe(document.getElementById('comp-chart'))
    expect(document.activeElement?.id).toBe('comp-chart')
    expect(useRoute().fullPath).toBe(before)

    scroll.mockRestore()
    wrapper.unmount()
  })

  it('the map labels follow the gallery card names', async () => {
    const wrapper = await mountSuspended(ComponentsPanel)

    expect(wrapper.findAll('.cmap a').map(a => a.text())).toEqual(wrapper.findAll('.c-name').map(n => n.text()))
  })
})

describe('landing gallery', () => {
  it('shows only the featured components', async () => {
    const wrapper = await mountSuspended(ComponentGallery)
    const featured = components.filter(c => c.landing)

    expect(featured.map(c => c.key)).toEqual(['alert', 'accordion', 'pricing'])
    expect(wrapper.findAll('.g-card')).toHaveLength(featured.length)
    expect(wrapper.find('.r-alert').exists()).toBe(true)
    expect(wrapper.find('.r-accordion').exists()).toBe(true)
    expect(wrapper.find('.r-pricing').exists()).toBe(true)
  })
})

describe('new component renders', () => {
  it('datepicker starts on the 18th and moves the selection on click', async () => {
    // Label activation resolves `for` through the document, so the tree must be attached.
    const wrapper = await mountSuspended(ComponentRender, { props: { render: 'datepicker' }, attachTo: document.body })
    const checked = () =>
      wrapper.findAll<HTMLInputElement>('.r-dp-input').flatMap(i => (i.element.checked ? [i.element.value] : []))

    expect(wrapper.findAll('.r-dp-day')).toHaveLength(30)
    expect(wrapper.findAll('.r-dp-wd')).toHaveLength(7)
    expect(checked()).toEqual(['18'])

    wrapper.findAll<HTMLLabelElement>('.r-dp-day')[4]!.element.click()
    await nextTick()
    expect(checked()).toEqual(['5'])
    wrapper.unmount()
  })

  it('chart draws one bar per day and highlights only the peak', async () => {
    const wrapper = await mountSuspended(ComponentRender, { props: { render: 'chart' } })

    expect(wrapper.findAll('.r-bar')).toHaveLength(7)
    expect(wrapper.findAll('.r-bar-labels span')).toHaveLength(7)
    expect(wrapper.findAll('.r-bar.peak')).toHaveLength(1)
  })

  it('navigation menu opens its dropdown and marks the current page', async () => {
    const wrapper = await mountSuspended(ComponentRender, { props: { render: 'navmenu' } })

    expect(wrapper.find('nav.r-nav').attributes('aria-label')).toBeTruthy()
    expect(wrapper.find('details.r-nav-menu').attributes('open')).toBeDefined()
    expect(wrapper.findAll('.r-nav-drop a')).toHaveLength(3)
    expect(wrapper.findAll('[aria-current="page"]')).toHaveLength(1)
  })

  it('attachment lists images, an uploading file and a finished file', async () => {
    const wrapper = await mountSuspended(ComponentRender, { props: { render: 'attachment' } })
    const files = wrapper.findAll('.r-att-file')

    expect(wrapper.findAll('.r-att-tile')).toHaveLength(3)
    expect(files).toHaveLength(2)
    expect(files[0]!.find('.r-spin[role="status"]').exists()).toBe(true)
    expect(files[0]!.find('.r-att-meta').text()).toContain('64%')
    expect(files[1]!.find('.r-spin').exists()).toBe(false)
    expect(wrapper.findAll('.r-att-remove').map(b => b.attributes('aria-label'))).toEqual([
      expect.stringContaining('sales-dashboard.pdf'),
      expect.stringContaining('message-renderer.tsx'),
    ])
  })

  it('spinner and skeleton announce a busy state', async () => {
    const spinner = await mountSuspended(ComponentRender, { props: { render: 'spinner' } })
    const skeleton = await mountSuspended(ComponentRender, { props: { render: 'skeleton' } })

    expect(spinner.find('[role="status"]').attributes('aria-label')).toBeTruthy()
    expect(skeleton.find('[role="status"]').attributes('aria-busy')).toBe('true')
  })
})
