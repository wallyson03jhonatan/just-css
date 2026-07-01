/**
 * Dark mode — escreve `data-theme="light|dark"` no <html>,
 * persistindo a escolha (localStorage). Base: useColorMode (@vueuse/nuxt).
 */
export function useTheme() {
  const mode = useColorMode({
    attribute: 'data-theme',
    initialValue: 'light',
    storageKey: 'jc-theme',
    modes: { light: 'light', dark: 'dark' }
  })

  const isDark = computed(() => mode.value === 'dark')
  const toggle = () => {
    mode.value = mode.value === 'dark' ? 'light' : 'dark'
  }

  return { mode, isDark, toggle }
}
