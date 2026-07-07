<script setup lang="ts">
defineProps<{ render: string }>();
const { t } = useI18n();
</script>

<template>
  <div class="render">
    <!-- login -->
    <form v-if="render === 'login'" class="r-card" @submit.prevent>
      <p>
        <b>{{ t("pv.title") }}</b>
      </p>
      <input type="email" :placeholder="t('pv.email')" />
      <input type="password" :placeholder="t('pv.pass')" />
      <button class="r-btn" type="submit">{{ t("pv.btn") }}</button>
    </form>

    <!-- signup -->
    <form v-else-if="render === 'signup'" class="r-card" @submit.prevent>
      <p>
        <b>
          {{ t("g.signup") }}
        </b>
      </p>
      <input type="text" :placeholder="t('g.name')" />
      <input type="email" :placeholder="t('pv.email')" />
      <input type="password" :placeholder="t('pv.pass')" />
      <button class="r-btn" type="submit">{{ t("g.create") }}</button>
    </form>

    <!-- recover / code -->
    <form v-else-if="render === 'recover'" class="r-card" @submit.prevent>
      <p>
        <b>
          {{ t("g.recover") }}
        </b>
      </p>
      <div class="otp">
        <input v-for="n in 4" :key="n" maxlength="1" inputmode="numeric" :aria-label="`Digit ${n}`" />
      </div>
      <button class="r-btn" type="submit">{{ t("g.verify") }}</button>
    </form>

    <!-- carousel -->
    <div v-else-if="render === 'carousel'" class="carousel">
      <div class="slides">
        <span style="background: var(--pink)" />
        <span style="background: var(--blue)" />
        <span style="background: var(--green)" />
      </div>
      <div class="dots"><i class="on" /><i /><i /></div>
    </div>

    <!-- buttons -->
    <div v-else-if="render === 'buttons'" class="stack">
      <button class="r-btn">{{ t("g.primary") }}</button>
      <button class="r-btn ghost">{{ t("g.secondary") }}</button>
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
}
.r-card {
  width: 100%;
  max-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  background: var(--surface);
  border: 2px solid var(--ink);
  border-radius: 14px;
  box-shadow: 4px 4px 0 var(--ink);
}
.r-card h5 {
  font-family: var(--display);
  font-size: 18px;
}
.r-card input {
  padding: 9px 11px;
  font-size: 14px;
  border: 1.5px solid var(--line);
  border-radius: 8px;
  background: var(--bg);
  color: var(--ink);
}
.r-btn {
  padding: 10px 14px;
  font-weight: 700;
  font-size: 14px;
  border: 2px solid var(--ink);
  border-radius: 9px;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
  box-shadow: 3px 3px 0 var(--ink);
}
.r-btn.ghost {
  background: var(--surface);
  color: var(--ink);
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
  border: 2px solid var(--ink);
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
  background: var(--line);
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
  border-radius: 999px;
  border: 2px solid var(--ink);
  color: #fff;
}
.b1 {
  background: var(--green);
}
.b2 {
  background: var(--blue);
}
.b3 {
  background: var(--purple);
}
.b4 {
  background: var(--orange);
}
</style>
