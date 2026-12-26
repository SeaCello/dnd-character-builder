import { describe, it, expect, beforeAll } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { getDnd5eFieldMapping } from './pdfFieldMapping'
import { generateRandomCharacter } from './randomCharacter'
import { preloadVariantData } from '@/data'
import type { CharacterData } from '@/stores/character'

/**
 * Este arquivo testava a ficha de Apocalisse (Marchio, Virtù, Peccato…),
 * removida com a variante. Sobrou a parte que valia para todas as fichas e
 * continua valendo na de 2024: magias guardadas pelo nome e magias preparadas
 * têm de aparecer na página de magias, no bloco do nível certo.
 */
describe('magias na ficha 2024', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
    await preloadVariantData('dnd2024')
  })

  /** Conjurador montado à mão, sem magias concedidas por espécie/talento. */
  function wizard(): CharacterData {
    const c = generateRandomCharacter('dnd2024', 5)
    c.race = 'human'
    c.subrace = ''
    c.background = 'soldier'
    c.feat = ''
    c.className = 'wizard'
    c.subclass = 'evoker'
    c.classes = []
    c.spellcastingAbility = 'int'
    c.spellcastingClass = 'wizard'
    c.cantrips = []
    c.spellsKnown = []
    c.spellsPrepared = []
    return c
  }

  /**
   * Uma magia pode estar guardada por id ('3-fireball') ou pelo nome
   * ('Fireball'): o gerador usa ids, personagem escrito à mão usa nomes.
   * Buscando só por id, os segundos saíam no nível zero — todos entre os
   * truques.
   */
  it('resolve magias guardadas pelo nome, não só por id', () => {
    const c = wizard()
    c.cantrips = ['Fire Bolt']
    c.spellsKnown = ['Jump', 'Fireball']

    const fields = getDnd5eFieldMapping(c, 'en')
    expect(fields['Spells 1014'], 'truque no bloco 0').toBe('Fire Bolt')
    expect(fields['Spells 101014'], 'Jump no bloco de 1º').toBe('Jump')
    expect(fields['Spells 1048'], 'Fireball no bloco de 3º').toBe('Fireball')
  })

  /**
   * Quem prepara magias (clérigo, druido, mago, paladino) as guarda em
   * `spellsPrepared`: lendo só `spellsKnown`, a ficha saía sem magia nenhuma.
   */
  it('põe na ficha também as magias preparadas', () => {
    const c = wizard()
    c.spellsPrepared = ['Shield', 'Web']

    const fields = getDnd5eFieldMapping(c, 'en')
    const texto = Object.values(fields).filter(v => typeof v === 'string').join(' ')
    expect(texto).toContain('Shield')
    expect(texto).toContain('Web')
    expect(fields['Spells 101014']).toBe('Shield')
    expect(fields['Spells 1046']).toBe('Web')
  })

  it('não duplica magia que está em conhecidas e preparadas', () => {
    const c = wizard()
    c.spellsKnown = ['1-shield']
    c.spellsPrepared = ['1-shield', 'Shield']

    const fields = getDnd5eFieldMapping(c, 'en')
    const written = Object.entries(fields)
      .filter(([k, v]) => k.startsWith('Spells 10') && v === 'Shield')
    // '1-shield' e 'Shield' são referências distintas: no máximo uma de cada,
    // nunca a mesma referência duas vezes.
    expect(written.length).toBeLessThanOrEqual(2)
    expect(fields['Spells 101014']).toBe('Shield')
  })
})
