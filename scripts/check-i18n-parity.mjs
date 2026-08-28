import { readFileSync } from 'node:fs'

const load = (locale) =>
  JSON.parse(readFileSync(new URL(`../i18n/locales/${locale}.json`, import.meta.url), 'utf8'))

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? flatten(value, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  )

const pt = new Set(flatten(load('pt')))
const en = new Set(flatten(load('en')))
const missing = (from, other) => [...from].filter((key) => !other.has(key))

const missingInEn = missing(pt, en)
const missingInPt = missing(en, pt)

if (missingInEn.length || missingInPt.length) {
  if (missingInEn.length) console.error(`  missing in en.json: ${missingInEn.join(', ')}`)
  if (missingInPt.length) console.error(`  missing in pt.json: ${missingInPt.join(', ')}`)
  process.exit(1)
}

console.log(`i18n parity ok (${pt.size} keys)`)
