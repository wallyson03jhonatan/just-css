<script setup lang="ts">
import presets from '~/mock/presets.json'
const { t } = useI18n()
const wizard = useWizardStore()

const tab = ref<'base' | 'image' | 'preset'>('base')
const scale = computed(() => buildScale(wizard.baseHue))
const contrast = computed(() => mockContrast(wizard.baseHue))
const base = computed(() => `oklch(0.6 0.19 ${wizard.baseHue})`)

const tokens = computed(() =>
  ':root {\n' +
  scale.value.map((s) => `  --primary-${s.step}: ${s.css};`).join('\n') +
  `\n  --accent: ${wizard.accent};\n}`
)

const { copy, copied } = useClipboard()
const lastCopied = ref('')
function copyChip(css: string) {
  copy(css)
  lastCopied.value = css
}
</script>

<template>
  <section class="panel">
    <header class="p-head">
      <span class="kicker mono">{{ t('dash.s1kicker') }}</span>
      <h2>{{ t('dash.s1title') }}</h2>
      <p class="sub">{{ t('dash.s1sub') }}</p>
    </header>

    <div class="grid">
      <!-- generator -->
      <div class="card gen">
        <h3>{{ t('dash.s1gen') }}</h3>
        <div class="seg">
          <button :aria-pressed="tab === 'base'" @click="tab = 'base'">{{ t('dash.s1base') }}</button>
          <button :aria-pressed="tab === 'image'" @click="tab = 'image'">{{ t('dash.s1image') }}</button>
          <button :aria-pressed="tab === 'preset'" @click="tab = 'preset'">{{ t('dash.s1preset') }}</button>
        </div>

        <div v-if="tab === 'base'" class="gen-body">
          <p class="muted">{{ t('dash.s1pickbase') }}</p>
          <div class="bigswatch" :style="{ background: base }" />
          <input
            v-model.number="wizard.baseHue"
            type="range"
            min="0"
            max="360"
            :style="{ accentColor: base }"
            aria-label="hue"
          >
          <code class="mono hueval">hue {{ wizard.baseHue }}°</code>
        </div>

        <div v-else-if="tab === 'image'" class="gen-body drop">
          <Icon name="carbon:image" />
          <p>{{ t('dash.s1drop') }}</p>
          <span class="muted">{{ t('dash.s1drophint') }}</span>
        </div>

        <div v-else class="gen-body presets">
          <button
            v-for="p in presets"
            :key="p.name"
            class="preset"
            :class="{ on: wizard.baseHue === p.hue }"
            @click="wizard.setHue(p.hue)"
          >
            <span class="chips">
              <i v-for="(c, i) in p.chips" :key="i" :style="{ background: c }" />
            </span>
            {{ p.name }}
          </button>
        </div>
      </div>

      <!-- live preview -->
      <div class="card preview" :style="{ '--accent': base }">
        <div class="pv-bar">
          <h3>{{ t('dash.s1preview') }}</h3>
          <span class="lock mono">🔒 {{ t('dash.s1locked') }}</span>
        </div>
        <div class="pv-demo">
          <SharedComponentRender render="login" />
        </div>
      </div>
    </div>

    <!-- scale -->
    <div class="card">
      <div class="card-bar">
        <h3>{{ t('dash.s1scale') }}</h3>
        <span class="muted">{{ t('dash.s1clickcopy') }}</span>
      </div>
      <div class="scale">
        <button
          v-for="s in scale"
          :key="s.step"
          class="chip"
          :style="{ background: s.css }"
          :title="s.css"
          @click="copyChip(s.css)"
        >
          <span class="step mono" :class="{ light: s.l < 0.55 }">{{ s.step }}</span>
          <span v-if="copied && lastCopied === s.css" class="ok">✓</span>
        </button>
      </div>
    </div>

    <div class="row2">
      <!-- contrast -->
      <div class="card">
        <h3>{{ t('dash.s1contrast') }}</h3>
        <div class="contrast">
          <div v-for="c in contrast" :key="c.nameKey" class="crow">
            <span class="cprev" :style="{ background: c.bg, color: c.fg }">Aa</span>
            <span class="cratio mono">{{ c.ratio }}:1</span>
            <span class="cgrade" :class="c.grade">{{ c.grade }}</span>
          </div>
        </div>
      </div>

      <!-- tokens -->
      <div class="card">
        <div class="card-bar">
          <h3>{{ t('dash.s1tokens') }}</h3>
          <button class="btn sm" type="button" @click="copy(tokens)">
            {{ copied && !lastCopied ? t('exp.copied') : t('exp.copy') }}
          </button>
        </div>
        <pre class="tokens mono"><code>{{ tokens }}</code></pre>
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel {
  padding: 40px 0;
}
.p-head {
  max-width: 60ch;
  margin-bottom: 32px;
}
.kicker {
  color: var(--accent);
  font-size: 13px;
}
.p-head h2 {
  font-size: clamp(28px, 4vw, 40px);
  margin: 12px 0;
}
.sub {
  color: var(--ink-soft);
  font-size: 17px;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
  margin-bottom: 22px;
}
.row2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
  margin-top: 22px;
}
.card {
  border: 2px solid var(--ink);
  border-radius: var(--radius);
  background: var(--surface);
  padding: 22px;
  box-shadow: 5px 5px 0 var(--ink);
}
.card h3 {
  font-size: 19px;
  margin-bottom: 14px;
}
.card-bar,
.pv-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.card-bar h3,
.pv-bar h3 {
  margin: 0;
}
.muted {
  color: var(--ink-soft);
  font-size: 13px;
}
.gen .seg {
  margin-bottom: 18px;
}
.bigswatch {
  height: 120px;
  border-radius: 14px;
  border: 2px solid var(--ink);
  margin-bottom: 16px;
}
.gen-body input[type='range'] {
  width: 100%;
}
.hueval {
  display: inline-block;
  margin-top: 8px;
  font-size: 13px;
  color: var(--ink-soft);
}
.drop {
  display: grid;
  place-items: center;
  gap: 8px;
  text-align: center;
  border: 2px dashed var(--line);
  border-radius: 14px;
  padding: 40px 20px;
  font-size: 32px;
  color: var(--ink-soft);
}
.drop p {
  font-size: 15px;
  color: var(--ink);
}
.presets {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.preset {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 2px solid var(--line);
  border-radius: 12px;
  padding: 10px 12px;
  background: var(--bg);
  color: var(--ink);
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
}
.preset.on {
  border-color: var(--ink);
  box-shadow: 3px 3px 0 var(--ink);
}
.preset .chips {
  display: flex;
}
.preset .chips i {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid var(--ink);
  margin-left: -5px;
}
.preset .chips i:first-child {
  margin-left: 0;
}
.lock {
  font-size: 12px;
  color: var(--ink-soft);
}
.pv-demo {
  background: var(--bg);
  border-radius: 12px;
  padding: 20px;
}
.scale {
  display: grid;
  grid-template-columns: repeat(11, 1fr);
  gap: 6px;
}
.chip {
  position: relative;
  aspect-ratio: 0.8;
  border-radius: 9px;
  border: 1.5px solid var(--ink);
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 6px;
}
.chip .step {
  font-size: 11px;
  color: var(--ink);
}
.chip .step.light {
  color: #fff;
}
.chip .ok {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: color-mix(in oklch, var(--ink) 55%, transparent);
  color: #fff;
  border-radius: 8px;
  font-weight: 700;
}
.contrast {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.crow {
  display: flex;
  align-items: center;
  gap: 12px;
}
.cprev {
  width: 46px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  border: 2px solid var(--ink);
  font-weight: 700;
}
.cratio {
  font-size: 14px;
  color: var(--ink-soft);
}
.cgrade {
  margin-left: auto;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  border: 2px solid var(--ink);
}
.cgrade.AAA {
  background: var(--green);
  color: #fff;
}
.cgrade.AA {
  background: var(--yellow);
  color: var(--ink);
}
.cgrade.fail {
  background: var(--pink);
  color: #fff;
}
.tokens {
  margin: 0;
  background: var(--bg);
  border-radius: 12px;
  padding: 16px;
  font-size: 12.5px;
  line-height: 1.7;
  overflow: auto;
  max-height: 220px;
}
@media (max-width: 880px) {
  .grid,
  .row2 {
    grid-template-columns: 1fr;
  }
  .scale {
    grid-template-columns: repeat(6, 1fr);
  }
}
</style>
