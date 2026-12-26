import { describe, it, expect, beforeAll } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { getDnd5eFieldMapping } from './pdfFieldMapping'
import { computeArmorClass } from './calculations'
import { generateRandomCharacter } from './randomCharacter'
import { useCharacterStore } from '@/stores/character'
import { preloadVariantData, getClasses, getSpellSlots } from '@/data'
import { translateGameTerm } from '@/i18n/gameTerms'
import type { CharacterData } from '@/stores/character'

/** Id de magia ou equipamento deixado cru, ex. '1-jump' */
const RAW_ID = /^\d+-[a-z-]+$/
/** Código de alinhamento de duas letras, ex. 'cn' */
const ALIGNMENT_CODE = /^(lg|ng|cg|ln|tn|cn|le|ne|ce)$/

/**
 * Ficha PDF do fork: só D&D 2024 (SRD 5.2.1). As fichas de Brancalonia e
 * Apocalisse e os textos em italiano saíram junto com as variantes.
 */
describe('mapa de campos da ficha PDF (2024)', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
    await preloadVariantData('dnd2024')
  })

  /**
   * Impede o retorno do defeito em que a CA do PDF era calculada à parte
   * como 10 + mod DES, enquanto o resumo usava outra conta.
   */
  it('a CA do PDF coincide com a do resumo', () => {
    const store = useCharacterStore()
    for (let i = 0; i < 300; i++) {
      const c = generateRandomCharacter('dnd2024')
      store.character = c
      const expected = computeArmorClass(c)
      const fields = getDnd5eFieldMapping(c, 'en')
      expect(String(fields['AC']), `#${i} (${c.armor || 'sem armadura'})`).toBe(String(expected))
      expect(store.armorClass, `#${i} resumo`).toBe(expected)
    }
  })

  /**
   * Impede o retorno do defeito em que a ficha imprimia os ids crus das
   * magias ('1-jump, 1-alarm') e o código de alinhamento ('cn').
   */
  it('nenhum id cru nem código de alinhamento nos campos', () => {
    let caster: CharacterData | null = null
    for (let i = 0; i < 300 && !caster; i++) {
      const c = generateRandomCharacter('dnd2024')
      if (c.spellcastingAbility && (c.spellsKnown.length || c.cantrips.length)) caster = c
    }
    expect(caster, 'nenhum conjurador sorteado').not.toBeNull()
    caster!.alignment = 'cn'

    const fields = getDnd5eFieldMapping(caster!, 'en')
    for (const [field, value] of Object.entries(fields)) {
      if (typeof value !== 'string' || !value) continue
      for (const piece of value.split(/,\s*|\n/)) {
        expect(RAW_ID.test(piece), `${field}: id cru "${piece}"`).toBe(false)
        expect(ALIGNMENT_CODE.test(piece), `${field}: código de alinhamento "${piece}"`).toBe(false)
      }
    }
  })

  it('em inglês escreve alinhamento e proficiências por extenso', () => {
    const c = generateRandomCharacter('dnd2024')
    c.alignment = 'cn'
    c.proficienciesOther = ['light', 'medium', 'heavy', 'shields', 'simple', 'martial']

    const fields = getDnd5eFieldMapping(c, 'en')
    expect(fields['Alignment']).toBe('Chaotic Neutral')
    expect(String(fields['ProficienciesLang']).split('\n')[0]).toBe(
      'Light Armor, Medium Armor, Heavy Armor, Shields, Simple Weapons, Martial Weapons',
    )
  })

  /**
   * A terceira página não pode ficar vazia: truques, magias conhecidas e
   * preparadas ocupam os quadros 'Spells 10*', sem duplicar quem está nas
   * duas listas. Personagem montado à mão para não depender de magias
   * concedidas por espécie/subclasse/talento.
   */
  it('a página de magias não fica vazia (conhecidas + preparadas, sem duplicar)', () => {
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
    c.cantrips = ['fire-bolt', 'mage-hand']
    c.spellsKnown = ['1-jump', '1-shield', '2-web']
    c.spellsPrepared = ['3-fireball', '1-magic-missile', '1-shield']

    const fields = getDnd5eFieldMapping(c, 'en')
    const written = Object.entries(fields)
      .filter(([k, v]) => k.startsWith('Spells 10') && typeof v === 'string' && v !== '')
    // 2 truques + 3 de 1º (Jump, Shield, Magic Missile) + Web + Fireball
    expect(written).toHaveLength(7)
    const names = written.map(([, v]) => v)
    expect(names).toContain('Fire Bolt')
    expect(names).toContain('Magic Missile')
    expect(names.filter(n => n === 'Shield')).toHaveLength(1)
  })

  /**
   * Os quadros são agrupados por nível e os nomes do modelo não seguem a
   * ordem de impressão: 'Spells 1015' e 'Spells 101014' abrem o bloco de 1º
   * nível mesmo vindo no fim da lista que o pdf-lib devolve.
   */
  it('as magias caem no bloco do próprio nível', () => {
    const c = generateRandomCharacter('dnd2024')
    c.spellcastingAbility = 'int'
    c.spellcastingClass = 'wizard'
    c.cantrips = ['fire-bolt']
    c.spellsKnown = ['1-jump', '2-web', '3-fireball']
    c.spellsPrepared = []

    const fields = getDnd5eFieldMapping(c, 'en')
    expect(fields['Spells 1014']).toBe('Fire Bolt')
    expect(fields['Spells 101014']).toBe('Jump')
    expect(fields['Spells 1046']).toBe('Web')
    expect(fields['Spells 1048']).toBe('Fireball')
  })

  /**
   * Impede o retorno do defeito em que os quadros de espaços ficavam em
   * branco em toda ficha: nenhum dos 18 campos 'Slots*' era escrito.
   */
  it('os espaços de magia caem nos quadros do próprio nível', () => {
    const c = generateRandomCharacter('dnd2024')
    c.classes = []
    c.className = 'wizard'
    c.level = 5
    c.spellcastingAbility = 'int'
    c.spellcastingClass = 'wizard'

    const fields = getDnd5eFieldMapping(c, 'en')
    // Mago de 5º: 4 espaços de 1º, 3 de 2º, 2 de 3º, e nada além
    expect(fields['SlotsTotal 19']).toBe('4')
    expect(fields['SlotsTotal 20']).toBe('3')
    expect(fields['SlotsTotal 21']).toBe('2')
    for (let lv = 4; lv <= 9; lv++) {
      expect(fields[`SlotsTotal ${18 + lv}`], `nível ${lv}`).toBe('')
    }
    // A ficha sai de descanso longo: restantes = totais
    for (let lv = 1; lv <= 9; lv++) {
      expect(fields[`SlotsRemaining ${18 + lv}`], `nível ${lv}`).toBe(fields[`SlotsTotal ${18 + lv}`])
    }

    const slots = getSpellSlots('wizard', 5, 'dnd2024')
    for (let lv = 1; lv <= 9; lv++) {
      const expected = slots[lv] ? String(slots[lv]) : ''
      expect(fields[`SlotsTotal ${18 + lv}`], `nível ${lv}`).toBe(expected)
    }
  })

  /**
   * Os dois quadros de DADOS DE VIDA não podem se contradizer no
   * multiclasse: 'HDTotal' listava '5d10 + 1d6' e 'HD' imprimia '6d10'.
   */
  it('os dados de vida do multiclasse dizem a mesma coisa nos dois quadros', () => {
    const c = generateRandomCharacter('dnd2024')
    c.className = 'fighter'
    c.hitDie = 10
    c.level = 6
    c.classes = [
      { classId: 'fighter', level: 5, hitDie: 10, subclass: '' },
      { classId: 'wizard', level: 1, hitDie: 6, subclass: '' },
    ]

    const fields = getDnd5eFieldMapping(c, 'en')
    expect(fields['HDTotal']).toBe('5d10 + 1d6')
    expect(fields['HD']).toBe('5d10 + 1d6')

    const single = generateRandomCharacter('dnd2024')
    single.classes = []
    single.level = 4
    single.hitDie = 8
    const singleFields = getDnd5eFieldMapping(single, 'en')
    expect(singleFields['HDTotal']).toBe('4d8')
    expect(singleFields['HD']).toBe('4d8')
  })

  it('a classe segue o idioma da ficha (EN)', () => {
    const c = generateRandomCharacter('dnd2024')
    c.className = 'druid'
    c.classes = []
    c.level = 6
    c.spellcastingAbility = 'wis'
    c.spellcastingClass = 'druid'

    expect(getDnd5eFieldMapping(c, 'en')['ClassLevel']).toBe('Druid 6')
    expect(getDnd5eFieldMapping(c, 'en')['Spellcasting Class 2']).toBe('Druid')
  })

  /**
   * A última linha de 'Features and Traits' trazia o id cru do antecedente
   * ('Background: acolyte'), enquanto o campo dedicado o traduzia.
   */
  it('a linha do antecedente é traduzida como o campo dedicado', () => {
    const c = generateRandomCharacter('dnd2024')
    c.background = 'acolyte'
    const fields = getDnd5eFieldMapping(c, 'en')
    const lines = String(fields['Features and Traits']).split('\n')
    expect(lines).toContain(`Background: ${fields['Background']}`)
    expect(lines).toContain('Background: Acolyte')
  })

  /**
   * As proficiências de 2024 não podem ser frases inteiras extraídas do
   * manual ("Simple weapons Tool Proficiencies Herbalism Kit"), e cada uma
   * tem tradução em português na tabela de termos.
   */
  it('proficiências 2024 são itens curtos, um por nome, traduzíveis para PT', () => {
    const c = generateRandomCharacter('dnd2024')
    const cls = getClasses('dnd2024').find(k => k.id === 'barbarian')!
    c.className = cls.id
    c.proficienciesOther = [...cls.armorProficiencies, ...cls.weaponProficiencies, ...cls.toolProficiencies]

    const line = String(getDnd5eFieldMapping(c, 'en')['ProficienciesLang']).split('\n')[0]
    expect(line).toBe('Light Armor, Medium Armor, Shields, Simple Weapons, Martial Weapons')

    for (const k of getClasses('dnd2024')) {
      for (const p of [...k.armorProficiencies, ...k.weaponProficiencies, ...k.toolProficiencies]) {
        expect(p, `${k.id}: "${p}"`).not.toMatch(/Tool Proficiencies/)
        expect(translateGameTerm(p, 'pt', 'proficiency'), `${k.id}: "${p}"`).not.toBe(p)
      }
    }
  })
})

/**
 * Os espaços da ficha saíam da tabela de 2014 mesmo para personagem 2024:
 * paladino de 1º nível saía sem espaços, e o multiclasse contava os níveis
 * de paladino para baixo em vez de para cima.
 */
describe('ficha 2024: espaços vêm das regras de 2024', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
    await preloadVariantData('dnd2024')
  })

  const slotBox = (lv: number) => `SlotsTotal ${18 + lv}`

  function paladin(level: number): CharacterData {
    const c = generateRandomCharacter('dnd2024', level)
    c.className = 'paladin'
    c.level = level
    c.spellcastingAbility = 'cha'
    c.spellcastingClass = 'paladin'
    c.classes = []
    return c
  }

  it('paladino 2024 de 1º nível tem dois espaços de 1º na ficha', () => {
    expect(getDnd5eFieldMapping(paladin(1), 'en')[slotBox(1)]).toBe('2')
  })

  it('em todo nível os quadros seguem a tabela 2024', () => {
    for (let level = 1; level <= 20; level++) {
      const fields = getDnd5eFieldMapping(paladin(level), 'en')
      const slots = getSpellSlots('paladin', level, 'dnd2024')
      for (let lv = 1; lv <= 9; lv++) {
        const expected = slots[lv] ? String(slots[lv]) : ''
        expect(fields[slotBox(lv)], `paladino ${level}, espaços de ${lv}º`).toBe(expected)
      }
    }
  })

  it('multiclasse 2024 conta níveis de paladino para cima', () => {
    // Paladino 1/mago 1: conjurador de 2º nível em 2024 (três espaços de 1º)
    const c = generateRandomCharacter('dnd2024', 2)
    c.className = 'paladin'
    c.level = 2
    c.spellcastingAbility = 'cha'
    c.spellcastingClass = 'paladin'
    c.classes = [
      { classId: 'paladin', level: 1, subclass: '', hitDie: 10 },
      { classId: 'wizard', level: 1, subclass: '', hitDie: 6 },
    ]
    expect(getDnd5eFieldMapping(c, 'en')[slotBox(1)]).toBe('3')
  })
})
