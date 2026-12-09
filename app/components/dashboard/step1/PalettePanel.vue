<script setup lang="ts">
import presetsData from '~/mock/presets.json'
import type { HarmonyScheme, Preset } from '~/utils/palette'

const { t } = useI18n()
const wizard = useWizardStore()

const tabs = ['base', 'image', 'preset'] as const
const tab = ref<(typeof tabs)[number]>('base')
const contrast = computed(() => buildContrast(wizard.baseHue))

const schemes: { key: HarmonyScheme; labelKey: string }[] = [
  { key: 'analogous', labelKey: 'scheme.analogous' },
  { key: 'triadic', labelKey: 'scheme.triadic' },
  { key: 'split-complementary', labelKey: 'scheme.split' },
]

const presetList = (presetsData as Preset[]).map(p => ({
  ...p,
  chips: buildPalette(p.hue, p.scheme).colors.map(c => c.css),
}))

const tokens = computed(
  () =>
    ':root {\n' +
    wizard.scale.map(s => `  --primary-${s.step}: ${s.css};`).join('\n') +
    `\n  --accent: ${wizard.accent};` +
    `\n  --accent-2: ${wizard.accent2};\n}`,
)

const dropRef = ref<HTMLElement | null>(null)
const { file, previewUrl, swatches, busy, error, accept, clear } = useImagePalette()

async function onFile(f?: File | null) {
  const hue = await accept(f)
  if (hue !== null) wizard.setHue(hue)
}
const { isOverDropZone } = useDropZone(dropRef, {
  onDrop: files => onFile(files?.[0]),
})

function onPick(e: Event) {
  const input = e.target as HTMLInputElement
  onFile(input.files?.[0])
  input.value = ''
}

const { copy, copied } = useClipboard()
const copiedKey = ref('')
function copyValue(value: string, key: string) {
  copy(value)
  copiedKey.value = key
}
function isCopied(key: string) {
  return copied.value && copiedKey.value === key
}

function pickSwatch(s: { h: number; css: string; role: string }) {
  wizard.setHue(s.h)
  copyValue(s.css, 'image-' + s.role)
}
function applyPreset(p: Preset) {
  wizard.setHue(p.hue)
  wizard.setScheme(p.scheme)
}
</script>

<template>
  <section class="panel">
    <header class="p-head">
      <span class="kicker mono">{{ t('dash.s1kicker') }}</span>
      <h2>{{ t('dash.s1title') }}</h2>
      <p class="sub">
        {{ t('dash.s1sub') }}
      </p>
    </header>

    <div class="grid">
      <div class="card gen">
        <h3>{{ t('dash.s1gen') }}</h3>
        <div class="seg">
          <button v-for="k in tabs" :key="k" :aria-pressed="tab === k" @click="tab = k">
            {{ t(`dash.s1${k}`) }}
          </button>
        </div>

        <div v-if="tab === 'base'" class="gen-body">
          <p class="muted">
            {{ t('dash.s1pickbase') }}
          </p>
          <div class="bigswatch" :style="{ background: wizard.primary }" />
          <input
            v-model.number="wizard.baseHue"
            type="range"
            min="0"
            max="360"
            :style="{ accentColor: wizard.primary }"
            aria-label="hue"
          />
          <code class="mono hueval">hue {{ wizard.baseHue }}°</code>
        </div>

        <div
          v-else-if="tab === 'image'"
          ref="dropRef"
          class="gen-body imgtab"
          :class="{ drop: !file, over: isOverDropZone }"
        >
          <template v-if="!file">
            <Icon name="carbon:image" />
            <p>{{ t('dash.s1drop') }}</p>
            <span class="muted">{{ t('dash.s1drophint') }}</span>
            <label class="img-pick btn sm ghost">
              {{ t('dash.s1imgpick') }}
              <input class="img-file" type="file" accept="image/*" @change="onPick" />
            </label>
          </template>

          <template v-else>
            <div class="img-head">
              <img v-if="previewUrl" class="img-thumb" :src="previewUrl" :alt="t('dash.s1imgalt')" />
              <div class="img-info">
                <span class="mono">{{ t('dash.s1imgcolors') }}</span>
                <span class="muted">{{ t('dash.s1imgapply') }}</span>
                <button class="img-clear btn sm ghost" type="button" @click="clear">
                  <Icon name="carbon:reset" /> {{ t('dash.s1imgclear') }}
                </button>
              </div>
            </div>
            <div class="img-swatches">
              <button
                v-for="s in swatches"
                :key="s.role"
                class="img-swatch"
                type="button"
                :class="{ on: wizard.baseHue === s.h }"
                :style="{ background: s.css }"
                :title="s.css"
                :data-role="s.role"
                :aria-label="s.css"
                @click="pickSwatch(s)"
              >
                <span class="hrole mono">{{ t('role.' + s.role) }}</span>
                <span v-if="isCopied('image-' + s.role)" class="ok">{{ t('exp.copied') }}</span>
              </button>
            </div>
          </template>

          <p v-if="busy" class="img-busy mono">
            {{ t('dash.s1imgbusy') }}
          </p>
          <p v-else-if="error" class="img-error" :data-err="error" role="alert">
            {{ t('dash.s1imgerr' + error) }}
          </p>
        </div>

        <div v-else class="gen-body presets">
          <button
            v-for="p in presetList"
            :key="p.name"
            class="preset"
            :class="{ on: wizard.baseHue === p.hue && wizard.scheme === p.scheme }"
            @click="applyPreset(p)"
          >
            <span class="chips">
              <i v-for="(c, i) in p.chips" :key="i" :style="{ background: c }" />
            </span>
            {{ p.name }}
          </button>
        </div>
      </div>

      <div class="card preview" :style="{ '--accent': wizard.primary }">
        <div class="pv-bar">
          <h3>{{ t('dash.s1preview') }}</h3>
          <span class="lock mono">🔒 {{ t('dash.s1locked') }}</span>
        </div>
        <DashboardStep1PreviewCarousel />
      </div>
    </div>

    <div class="card">
      <div class="card-bar">
        <h3>{{ t('dash.s1palette') }}</h3>
        <div class="seg schemeseg">
          <button
            v-for="sc in schemes"
            :key="sc.key"
            :aria-pressed="wizard.scheme === sc.key"
            @click="wizard.setScheme(sc.key)"
          >
            {{ t(sc.labelKey) }}
          </button>
        </div>
      </div>
      <div class="harmony">
        <button
          v-for="c in wizard.palette.colors"
          :key="c.role"
          class="hcolor"
          :style="{ background: c.css }"
          :title="c.css"
          @click="copyValue(c.css, 'harmony-' + c.role)"
        >
          <span class="hrole mono">{{ t('role.' + c.role) }}</span>
          <span v-if="isCopied('harmony-' + c.role)" class="ok">{{ t('exp.copied') }}</span>
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-bar">
        <h3>{{ t('dash.s1scale') }}</h3>
        <span class="muted">{{ t('dash.s1clickcopy') }}</span>
      </div>
      <div class="scale">
        <button
          v-for="s in wizard.scale"
          :key="s.step"
          class="chip"
          :style="{ background: s.css }"
          :title="s.css"
          @click="copyValue(s.css, 'scale-' + s.step)"
        >
          <span class="step mono" :class="{ light: s.l < 0.55 }">{{ s.step }}</span>
          <span v-if="isCopied('scale-' + s.step)" class="ok">{{ t('exp.copied') }}</span>
        </button>
      </div>
    </div>

    <div class="row2">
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

      <div class="card">
        <div class="card-bar">
          <h3>{{ t('dash.s1tokens') }}</h3>
          <button class="btn sm" type="button" @click="copyValue(tokens, 'tokens')">
            {{ isCopied('tokens') ? t('exp.copied') : t('exp.copy') }}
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
.imgtab:not(.drop) {
  display: grid;
  gap: 14px;
}
.imgtab.over {
  border-style: solid;
  border-color: var(--ink);
  background: color-mix(in oklch, var(--accent) 8%, transparent);
}
.img-pick {
  position: relative;
  margin-top: 6px;
}
.img-file {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
.img-pick:focus-within {
  box-shadow: 3px 3px 0 var(--ink);
  transform: translate(-1px, -1px);
}
.imgtab .img-busy {
  font-size: 13px;
  color: var(--ink-soft);
}
.imgtab .img-error {
  max-width: 34ch;
  padding: 8px 12px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  background: var(--pink);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}
.img-head {
  display: flex;
  align-items: center;
  gap: 14px;
}
.img-thumb {
  flex: 0 0 auto;
  width: 72px;
  height: 72px;
  object-fit: cover;
  border: 2px solid var(--ink);
  border-radius: 12px;
  box-shadow: 3px 3px 0 var(--ink);
}
.img-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  font-size: 13px;
}
.img-info .mono {
  font-weight: 700;
}
.img-clear {
  gap: 6px;
  margin-top: 4px;
}
.img-swatches {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.img-swatch {
  position: relative;
  display: flex;
  align-items: flex-end;
  aspect-ratio: 1.4;
  padding: 10px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  cursor: pointer;
  transition: 0.2s;
}
.img-swatch.on {
  box-shadow: 3px 3px 0 var(--ink);
  transform: translate(-1px, -1px);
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

.preview {
  width: 100%;
  min-width: 0;
  max-width: 600px;
  margin: 0 auto;
}

.schemeseg {
  flex: 0 0 auto;
}
.harmony {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.hcolor {
  position: relative;
  height: 92px;
  border-radius: 12px;
  border: 2px solid var(--ink);
  box-shadow: 3px 3px 0 var(--ink);
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  padding: 10px;
}
.hrole {
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 2px color-mix(in oklch, var(--ink) 60%, transparent);
}
.hcolor .ok,
.img-swatch .ok,
.chip .ok {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: color-mix(in oklch, var(--ink) 55%, transparent);
  color: #fff;
  border-radius: 10px;
  font-weight: 700;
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
  border-radius: 8px;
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
  font-family: var(--font-mono);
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
