import { describe, expect, it } from 'vitest'
import en from '../../i18n/locales/en.json'
import pt from '../../i18n/locales/pt.json'

type Messages = { [key: string]: string | Messages }

const flatten = (messages: Messages, prefix = ''): Record<string, string> =>
  Object.fromEntries(
    Object.entries(messages).flatMap(([key, value]) =>
      typeof value === 'string' ? [[prefix + key, value]] : Object.entries(flatten(value, `${prefix}${key}.`)),
    ),
  )

const placeholders = (message: string) => [...message.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort()

const ptKeys = flatten(pt)
const enKeys = flatten(en)

describe('i18n catalogues', () => {
  it('pt and en have exactly the same keys', () => {
    expect(Object.keys(enKeys).sort()).toEqual(Object.keys(ptKeys).sort())
  })

  it('every key interpolates the same placeholders in both locales', () => {
    for (const [key, message] of Object.entries(ptKeys)) {
      expect(placeholders(enKeys[key] ?? ''), key).toEqual(placeholders(message))
    }
  })
})
