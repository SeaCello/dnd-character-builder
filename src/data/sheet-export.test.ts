import { describe, it, expect, beforeAll } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { generateRandomCharacter } from '@/utils/randomCharacter'
import { preloadVariantData } from '@/data'
import { getDnd5eFieldMapping } from '@/utils/pdfFieldMapping'
import { encodeCharacterToUrl, decodeCharacterFromUrl } from '@/utils/shareCharacter'

/** A ficha 2024 tem de chegar inteira ao PDF e ao link de compartilhamento. */
describe('exportação da ficha (D&D 2024)', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
    await preloadVariantData('dnd2024')
  })

  it('preenche os campos do PDF', () => {
    const c = generateRandomCharacter('dnd2024')
    const fields = getDnd5eFieldMapping(c)

    const text = Object.entries(fields).filter(([, v]) => typeof v === 'string' && v)
    expect(text.length, 'PDF quase vazio').toBeGreaterThan(15)

    const asString = JSON.stringify(fields)
    expect(asString, 'nome').toContain(c.name)
    expect(asString, 'nível').toContain(String(c.level))
    expect(Object.values(fields).some(v => String(v) === String(c.maxHp)), 'pontos de vida').toBe(true)

    for (const [k, v] of text) {
      expect(String(v), k).not.toMatch(/undefined|\[object Object\]|NaN/)
    }
  })

  it('sobrevive à ida e volta do compartilhamento', () => {
    const c = generateRandomCharacter('dnd2024')
    const decoded = decodeCharacterFromUrl(encodeCharacterToUrl(c))
    expect(decoded, 'link ilegível').not.toBeNull()
    expect(decoded!.variant).toBe('dnd2024')
    expect(decoded!.name).toBe(c.name)
    expect(decoded!.race).toBe(c.race)
    expect(decoded!.className).toBe(c.className)
    expect(decoded!.level).toBe(c.level)
    expect(decoded!.abilityScores).toEqual(c.abilityScores)
    // O codificador omite arrays vazios para encurtar o link, e o
    // decodificador devolve um Partial que o app funde com os padrões.
    expect(decoded!.spellsKnown ?? []).toEqual(c.spellsKnown)
  })

})
