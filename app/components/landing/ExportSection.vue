<script setup lang="ts">
const { t } = useI18n()

const hue = 305
const scale = buildScale(hue)
const fmt = ref<'css' | 'tw' | 'tokens'>('css')

const code = computed(() => {
  if (fmt.value === 'css') {
    return ':root {\n' + scale.map(s => `  --primary-${s.step}: ${s.css};`).join('\n') + '\n}'
  }
  if (fmt.value === 'tw') {
    return 'colors: {\n  primary: {\n'
      + scale.map(s => `    ${s.step}: '${s.css}',`).join('\n')
      + '\n  }\n}'
  }
  return '{\n  "primary": {\n'
    + scale.map(s => `    "${s.step}": { "value": "${s.css}" },`).join('\n')
    + '\n  }\n}'
})

const { copy, copied } = useClipboard({ source: code })
const tabs = [
  { key: 'css', label: 'CSS' },
  { key: 'tw', label: 'Tailwind' },
  { key: 'tokens', label: 'Tokens' },
] as const
</script>

<template>
  <section id="export" class="export">
    <div class="wrap">
      <div class="sec-head">
        <span class="kicker mono">{{ t('exp.kicker') }}</span>
        <h2>{{ t('exp.title') }}</h2>
        <p class="sub">
          {{ t('exp.sub') }}
        </p>
      </div>

      <div class="code-card">
        <div class="code-bar">
          <div class="seg">
            <button
              v-for="tb in tabs"
              :key="tb.key"
              :aria-pressed="fmt === tb.key"
              @click="fmt = tb.key"
            >
              {{ tb.label }}
            </button>
          </div>
          <button class="btn sm copy-btn" type="button" @click="copy()">
            {{ copied ? t('exp.copied') : t('exp.copy') }}
          </button>
        </div>
        <pre class="code mono"><code>{{ code }}</code></pre>
      </div>
    </div>
  </section>
</template>

<style scoped>
.export {
  padding: 72px 0;
  background: var(--surface-2);
  border-block: 1px solid var(--line);
}
.sec-head {
  text-align: center;
  margin-bottom: 40px;
}
.kicker {
  color: var(--accent);
  font-size: 13px;
}
.sec-head h2 {
  font-size: clamp(28px, 4vw, 42px);
  margin: 14px 0;
}
.sub {
  color: var(--ink-soft);
  font-size: 18px;
  max-width: 56ch;
  margin: 0 auto;
}
.code-card {
  max-width: 760px;
  margin: 0 auto;
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: 8px 8px 0 var(--ink);
  background: var(--surface);
}
.code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}
.copy-btn {
  box-shadow: 2px 2px 0 var(--ink);
}
.code {
  margin: 0;
  padding: 20px 22px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink);
  background: var(--bg);
  overflow-x: auto;
  max-height: 340px;
}
</style>
