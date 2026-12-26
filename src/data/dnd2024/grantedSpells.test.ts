import { describe, it, expect } from 'vitest'
import { grantedSpellsFor, unlockedGrantedSpells, eligibleSpellLists } from './grantedSpells'

const base = {
  level: 1, race: 'elf', subrace: 'wood-elf', className: 'ranger',
  subclass: '', background: 'soldier', feat: '', classes: [],
}

describe('magias concedidas SRD 5.2.1', () => {
  it('Wood Elf Ranger nível 1: Druidcraft + Hunter\'s Mark travada, futuros 3/5', () => {
    const all = grantedSpellsFor(base)
    const unlocked = unlockedGrantedSpells(base)
    expect(unlocked.map(g => g.spellId)).toContain('druidcraft')
    const hm = unlocked.find(g => g.spellId === '1-hunters-mark')
    expect(hm).toMatchObject({ origin: 'class', freeCasts: 2, unlocked: true })
    const future = all.filter(g => !g.unlocked)
    expect(future).toEqual(expect.arrayContaining([
      expect.objectContaining({ spellId: '1-longstrider', unlockLevel: 3, origin: 'species' }),
      expect.objectContaining({ spellId: '2-pass-without-trace', unlockLevel: 5, origin: 'species' }),
    ]))
    // Concedidas não são as 2 preparadas livres do Ranger: são extras.
    expect(unlocked).toHaveLength(2)
  })

  it('Hunter\'s Mark usos gratuitos escalam 2→6', () => {
    for (const [level, uses] of [[1, 2], [5, 3], [9, 4], [13, 5], [17, 6]] as const) {
      const hm = grantedSpellsFor({ ...base, level }).find(g => g.spellId === '1-hunters-mark')
      expect(hm?.freeCasts).toBe(uses)
    }
  })

  it('Paladin Divine Smite (2) e Find Steed (5)', () => {
    const g = grantedSpellsFor({ ...base, race: 'human', subrace: '', className: 'paladin', level: 5 })
    expect(g).toEqual(expect.arrayContaining([
      expect.objectContaining({ spellId: '1-divine-smite', unlockLevel: 2, freeCasts: 1, unlocked: true }),
      expect.objectContaining({ spellId: '2-find-steed', unlockLevel: 5, freeCasts: 1, unlocked: true }),
    ]))
  })

  it('Tiefling legado + Thaumaturgy; Forest Gnome PB usos', () => {
    const t = unlockedGrantedSpells({ ...base, race: 'tiefling', subrace: 'infernal', className: 'fighter' })
    expect(t.map(g => g.spellId)).toEqual(expect.arrayContaining(['fire-bolt', 'thaumaturgy']))
    const gnome = grantedSpellsFor({ ...base, race: 'gnome', subrace: 'forest-gnome', className: 'fighter', level: 5 })
    expect(gnome.find(g => g.spellId === '1-speak-with-animals')?.freeCasts).toBe(3)
  })

  it('Magic Initiate do antecedente pendente e depois escolhido; Human Versatile repete', () => {
    const pending = grantedSpellsFor({ ...base, background: 'acolyte' })
    expect(pending.some(g => g.pendingChoice && g.origin === 'background')).toBe(true)
    const chosen = grantedSpellsFor({
      ...base, race: 'human', subrace: '', background: 'sage', feat: 'magic-initiate',
      spellChoices: {
        magicInitiate: [
          { source: 'background', list: 'wizard', cantrips: ['light', 'mage-hand'], spell: '1-magic-missile', ability: 'int' },
          { source: 'versatile', list: 'cleric', cantrips: ['guidance'], spell: '1-bless', ability: 'wis' },
        ],
      },
    })
    expect(chosen.filter(g => g.originId === 'magic-initiate').map(g => g.spellId))
      .toEqual(expect.arrayContaining(['light', 'mage-hand', '1-magic-missile', 'guidance', '1-bless']))
    expect(chosen.find(g => g.spellId === '1-bless')).toMatchObject({ origin: 'feat', freeCasts: 1 })
  })

  it('subclasses SRD e Circle of the Land por terra', () => {
    const life = grantedSpellsFor({ ...base, className: 'cleric', subclass: 'life-domain', level: 3 })
    expect(life.filter(g => g.unlocked && g.origin === 'subclass').map(g => g.spellId))
      .toEqual(expect.arrayContaining(['1-bless', '2-aid', '1-cure-wounds']))
    const land = grantedSpellsFor({
      ...base, className: 'druid', subclass: 'circle-of-the-land', level: 5,
      spellChoices: { landType: 'arid' },
    })
    expect(land.map(g => g.spellId)).toContain('3-fireball')
    const fiend = grantedSpellsFor({ ...base, className: 'warlock', subclass: 'fiend-patron', level: 3 })
    expect(fiend.map(g => g.spellId)).toContain('1-burning-hands')
  })

  it('Order truque extra, Magical Discoveries e Magical Secrets', () => {
    const cleric = grantedSpellsFor({
      ...base, className: 'cleric',
      spellChoices: { orderChoice: 'thaumaturge', orderCantrip: 'guidance' },
    })
    expect(cleric).toEqual(expect.arrayContaining([
      expect.objectContaining({ spellId: 'guidance', origin: 'choice' }),
    ]))
    const lore = grantedSpellsFor({
      ...base, className: 'bard', subclass: 'college-of-lore', level: 6,
      spellChoices: { magicalDiscoveries: ['1-cure-wounds', 'guidance'] },
    })
    expect(lore.map(g => g.spellId)).toEqual(expect.arrayContaining(['1-cure-wounds', 'guidance']))
    expect(eligibleSpellLists('bard', 10)).toEqual(['bard', 'cleric', 'druid', 'wizard'])
    expect(eligibleSpellLists('bard', 9)).toEqual(['bard'])
  })

  it('deduplica mesma origem, mantém origens distintas', () => {
    const g = grantedSpellsFor({ ...base, level: 5 })
    const pwt = g.filter(x => x.spellId === '2-pass-without-trace')
    expect(pwt).toHaveLength(1)
  })
})
