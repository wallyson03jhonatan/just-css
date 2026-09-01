<script setup lang="ts">
defineProps<{ render: string }>()
const { t } = useI18n()
</script>

<template>
  <div class="render">
    <!-- login -->
    <form v-if="render === 'login'" class="r-card" @submit.prevent>
      <p>
        <b>{{ t("pv.title") }}</b>
      </p>
      <label class="r-field">
        {{ t("pv.email") }}
        <input type="email" autocomplete="email">
      </label>
      <label class="r-field">
        {{ t("pv.pass") }}
        <input type="password" autocomplete="current-password">
      </label>
      <button class="r-btn" type="submit">
        {{ t("pv.btn") }}
      </button>
    </form>

    <!-- signup -->
    <form v-else-if="render === 'signup'" class="r-card" @submit.prevent>
      <p>
        <b>
          {{ t("g.signup") }}
        </b>
      </p>
      <label class="r-field">
        {{ t("g.name") }}
        <input type="text" autocomplete="name">
      </label>
      <label class="r-field">
        {{ t("pv.email") }}
        <input type="email" autocomplete="email">
      </label>
      <label class="r-field">
        {{ t("pv.pass") }}
        <input type="password" autocomplete="new-password">
      </label>
      <button class="r-btn" type="submit">
        {{ t("g.create") }}
      </button>
    </form>

    <!-- recover / code -->
    <form v-else-if="render === 'recover'" class="r-card" @submit.prevent>
      <p>
        <b>
          {{ t("g.recover") }}
        </b>
      </p>
      <div class="otp">
        <input
          v-for="n in 4"
          :key="n"
          maxlength="1"
          inputmode="numeric"
          :aria-label="`Digit ${n}`"
        >
      </div>
      <button class="r-btn" type="submit">
        {{ t("g.verify") }}
      </button>
    </form>

    <!-- carousel -->
    <div v-else-if="render === 'carousel'" class="carousel">
      <div class="slides">
        <span style="background: var(--pink)" />
        <span style="background: var(--blue)" />
        <span style="background: var(--green)" />
      </div>
      <div class="dots">
        <i class="on" /><i /><i />
      </div>
    </div>

    <!-- buttons -->
    <div v-else-if="render === 'buttons'" class="stack">
      <button class="r-btn">
        {{ t("g.primary") }}
      </button>
      <button class="r-btn ghost">
        {{ t("g.secondary") }}
      </button>
    </div>

    <!-- badges -->
    <div v-else-if="render === 'badges'" class="badges">
      <span class="badge b1">New</span>
      <span class="badge b2">Beta</span>
      <span class="badge b3">Pro</span>
      <span class="badge b4">v4.0</span>
    </div>
  </div>
</template>

<style scoped>
.render {
  display: grid;
  place-items: center;
  min-height: 190px;
  width: 100%;
  font-family: var(--m-font, var(--body));
  color: var(--m-ink, var(--ink));
  text-shadow: var(--m-glow, none);
}
.r-card {
  width: 100%;
  max-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  background-color: var(--m-surface, var(--surface));
  background-image: var(--m-surface-img, none);
  border: var(--m-border, 2px solid var(--ink));
  border-radius: var(--m-radius, 14px);
  box-shadow: var(--m-shadow, 4px 4px 0 var(--ink));
  backdrop-filter: var(--m-backdrop, none);
}
.r-card h5 {
  font-family: var(--display);
  font-size: 18px;
}
.r-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
}
.r-card input {
  padding: 9px 11px;
  font-size: 14px;
  font-family: inherit;
  border: var(--m-input-border, 1.5px solid var(--line));
  border-radius: var(--m-input-radius, 8px);
  background: var(--m-input-bg, var(--bg));
  box-shadow: var(--m-input-shadow, none);
  color: inherit;
}
.r-btn {
  padding: 10px 14px;
  font-weight: 700;
  font-size: 14px;
  font-family: inherit;
  border: var(--m-btn-border, 2px solid var(--ink));
  border-radius: var(--m-btn-radius, 9px);
  background: var(--m-btn-bg, var(--accent));
  color: var(--m-btn-ink, #fff);
  cursor: pointer;
  box-shadow: var(--m-btn-shadow, 3px 3px 0 var(--ink));
}
.r-btn.ghost {
  background: var(--m-surface, var(--surface));
  color: var(--m-ink, var(--ink));
}
.otp {
  display: flex;
  gap: 8px;
  justify-content: center;
}
.otp input {
  width: 44px;
  height: 52px;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
}
.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 200px;
}
.carousel {
  width: 100%;
  max-width: 280px;
}
.slides {
  display: flex;
  gap: 8px;
  height: 130px;
}
.slides span {
  flex: 1;
  border-radius: 12px;
  border: var(--m-border, 2px solid var(--ink));
}
.slides span:first-child {
  flex: 2;
}
.dots {
  display: flex;
  gap: 6px;
  justify-content: center;
  margin-top: 12px;
}
.dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--m-line, var(--line));
}
.dots i.on {
  background: var(--accent);
  width: 22px;
  border-radius: 4px;
}
.badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.badge {
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: var(--m-badge-radius, 999px);
  border: var(--m-badge-border, 2px solid var(--ink));
  box-shadow: var(--m-badge-shadow, none);
  color: var(--m-badge-ink, #fff);
}
.b1 {
  background: var(--m-badge-bg, var(--green));
}
.b2 {
  background: var(--m-badge-bg, var(--blue));
}
.b3 {
  background: var(--m-badge-bg, var(--purple));
}
.b4 {
  background: var(--m-badge-bg, var(--orange));
}
</style>
