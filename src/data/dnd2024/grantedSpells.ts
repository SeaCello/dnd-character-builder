// Magias concedidas do SRD 5.2.1 (CC BY 4.0): sempre preparadas/conhecidas
// por classe, subclasse, espécie/linhagem, antecedente ou talento.
// Não contam no limite de magias preparadas nem de truques da classe.

export type GrantedOrigin = 'class' | 'subclass' | 'species' | 'background' | 'feat' | 'choice'
export type AbilityId = 'int' | 'wis' | 'cha'

export interface MagicInitiateChoice {
  source: 'background' | 'versatile'
  list: 'cleric' | 'druid' | 'wizard'
  cantrips: string[]
  spell: string
  ability: AbilityId
}

export interface SpellChoices {
  speciesAbility?: AbilityId
  landType?: 'arid' | 'polar' | 'temperate' | 'tropical'
  orderChoice?: string // 'thaumaturge' | 'protector' | 'magician' | 'warden'
  orderCantrip?: string
  magicInitiate?: MagicInitiateChoice[]
  magicalDiscoveries?: string[]
}

export interface GrantedSpell {
  spellId: string
  origin: GrantedOrigin
  originId: string
  /** Nível (de personagem ou da classe, conforme origin) em que desbloqueia. */
  unlockLevel: number
  unlocked: boolean
  kind: 'alwaysPrepared' | 'knownCantrip'
  /** Conjurações sem espaço por descanso longo; 0 = nenhuma. */
  freeCasts: number
  ability?: AbilityId | string
  /** Escolha do jogador ainda pendente (ex.: Magic Initiate sem seleção). */
  pendingChoice?: boolean
}

export interface GrantedInput {
  level: number
  race: string
  subrace: string
  className: string
  subclass: string
  background: string
  /** Talento de origem extra (Human Versatile), id do talento. */
  feat?: string
  classes?: { classId: string; subclass: string; level: number }[]
  spellChoices?: SpellChoices
}

const pb = (level: number) => 2 + Math.floor((Math.max(1, level) - 1) / 4)
const huntersMarkUses = (rangerLevel: number) =>
  rangerLevel >= 17 ? 6 : rangerLevel >= 13 ? 5 : rangerLevel >= 9 ? 4 : rangerLevel >= 5 ? 3 : 2

type Row = [spellId: string, unlock: number, free?: number | 'pb' | 'huntersMark']
const rows = (
  out: GrantedSpell[], origin: GrantedOrigin, originId: string,
  currentLevel: number, charLevel: number, list: Row[], ability?: string,
) => {
  for (const [spellId, unlockLevel, free] of list) {
    out.push({
      spellId, origin, originId, unlockLevel,
      unlocked: currentLevel >= unlockLevel,
      kind: unlockLevel === 1 && !spellId.includes('-') ? 'knownCantrip' : 'alwaysPrepared',
      freeCasts: free === 'pb' ? pb(charLevel)
        : free === 'huntersMark' ? huntersMarkUses(currentLevel)
        : free ?? 0,
      ability,
    })
  }
}

const SPECIES: Record<string, Row[]> = {
  drow: [['dancing-lights', 1], ['1-faerie-fire', 3, 1], ['2-darkness', 5, 1]],
  'high-elf': [['prestidigitation', 1], ['1-detect-magic', 3, 1], ['2-misty-step', 5, 1]],
  'wood-elf': [['druidcraft', 1], ['1-longstrider', 3, 1], ['2-pass-without-trace', 5, 1]],
  abyssal: [['poison-spray', 1], ['1-ray-of-sickness', 3, 1], ['2-hold-person', 5, 1]],
  chthonic: [['chill-touch', 1], ['1-false-life', 3, 1], ['2-ray-of-enfeeblement', 5, 1]],
  infernal: [['fire-bolt', 1], ['1-hellish-rebuke', 3, 1], ['2-darkness', 5, 1]],
  'forest-gnome': [['minor-illusion', 1], ['1-speak-with-animals', 1, 'pb']],
  'rock-gnome': [['mending', 1], ['prestidigitation', 1]],
}

const LAND: Record<string, Row[]> = {
  arid: [['fire-bolt', 3], ['2-blur', 3], ['1-burning-hands', 3], ['3-fireball', 5], ['4-blight', 7], ['5-wall-of-stone', 9]],
  polar: [['ray-of-frost', 3], ['1-fog-cloud', 3], ['2-hold-person', 3], ['3-sleet-storm', 5], ['4-ice-storm', 7], ['5-cone-of-cold', 9]],
  temperate: [['shocking-grasp', 3], ['1-sleep', 3], ['2-misty-step', 3], ['3-lightning-bolt', 5], ['4-freedom-of-movement', 7], ['5-tree-stride', 9]],
  tropical: [['acid-splash', 3], ['1-ray-of-sickness', 3], ['2-web', 3], ['3-stinking-cloud', 5], ['4-polymorph', 7], ['5-insect-plague', 9]],
}

const SUBCLASS: Record<string, Row[]> = {
  'life-domain': [
    ['2-aid', 3], ['1-bless', 3], ['1-cure-wounds', 3], ['2-lesser-restoration', 3],
    ['3-mass-healing-word', 5], ['3-revivify', 5],
    ['4-aura-of-life', 7], ['4-death-ward', 7],
    ['5-greater-restoration', 9], ['5-mass-cure-wounds', 9],
  ],
  'oath-of-devotion': [
    ['1-protection-from-evil-and-good', 3], ['1-shield-of-faith', 3],
    ['2-aid', 5], ['2-zone-of-truth', 5],
    ['3-beacon-of-hope', 9], ['3-dispel-magic', 9],
    ['4-freedom-of-movement', 13], ['4-guardian-of-faith', 13],
    ['5-commune', 17], ['5-flame-strike', 17],
  ],
  'fiend-patron': [
    ['1-burning-hands', 3], ['1-command', 3], ['2-scorching-ray', 3], ['2-suggestion', 3],
    ['3-fireball', 5], ['3-stinking-cloud', 5],
    ['4-fire-shield', 7], ['4-wall-of-fire', 7],
    ['5-geas', 9], ['5-insect-plague', 9],
  ],
  'draconic-sorcery': [
    ['2-alter-self', 3], ['1-chromatic-orb', 3], ['1-command', 3], ['2-dragon-s-breath', 3],
    ['3-fear', 5], ['3-fly', 5],
    ['4-arcane-eye', 7], ['4-charm-monster', 7],
    ['5-legend-lore', 9], ['5-summon-dragon', 9],
  ],
}

const CLASS_ABILITY: Record<string, string> = {
  bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha',
  ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int',
}

/** Todas as magias concedidas (desbloqueadas e futuras), deduplicadas por magia+origem. */
export function grantedSpellsFor(input: GrantedInput): GrantedSpell[] {
  const out: GrantedSpell[] = []
  const choices = input.spellChoices ?? {}
  const speciesAbility = choices.speciesAbility ?? 'wis'

  if (SPECIES[input.subrace]) {
    rows(out, 'species', input.subrace, input.level, input.level, SPECIES[input.subrace]!, speciesAbility)
  }
  if (input.race === 'tiefling') {
    rows(out, 'species', 'tiefling', input.level, input.level, [['thaumaturgy', 1]], speciesAbility)
  }

  const entries = input.classes && input.classes.length >= 2
    ? input.classes
    : [{ classId: input.className, subclass: input.subclass, level: input.level }]

  for (const e of entries) {
    const ability = CLASS_ABILITY[e.classId]
    if (e.classId === 'ranger') {
      rows(out, 'class', 'ranger', e.level, input.level, [['1-hunters-mark', 1, 'huntersMark']], ability)
    }
    if (e.classId === 'paladin') {
      rows(out, 'class', 'paladin', e.level, input.level,
        [['1-divine-smite', 2, 1], ['2-find-steed', 5, 1]], ability)
    }
    if (e.classId === 'bard') {
      rows(out, 'class', 'bard', e.level, input.level,
        [['9-power-word-heal', 20], ['9-power-word-kill', 20]], ability)
    }
    if ((e.classId === 'cleric' && choices.orderChoice === 'thaumaturge')
      || (e.classId === 'druid' && choices.orderChoice === 'magician')) {
      if (choices.orderCantrip) {
        rows(out, 'choice', e.classId === 'cleric' ? 'divine-order' : 'primal-order',
          e.level, input.level, [[choices.orderCantrip, 1]], ability)
      }
    }
    if (e.subclass === 'circle-of-the-land') {
      const land = LAND[choices.landType ?? 'temperate']!
      rows(out, 'subclass', 'circle-of-the-land', e.level, input.level, land, ability)
    } else if (SUBCLASS[e.subclass]) {
      rows(out, 'subclass', e.subclass, e.level, input.level, SUBCLASS[e.subclass]!, ability)
    }
    if (e.subclass === 'college-of-lore' && e.level >= 6) {
      for (const spellId of choices.magicalDiscoveries ?? []) {
        rows(out, 'choice', 'magical-discoveries', e.level, input.level, [[spellId, 6]], ability)
      }
    }
  }

  // Magic Initiate: antecedente (lista fixa) e/ou Human Versatile (escolha).
  const miSources: { source: 'background' | 'versatile'; fixedList?: MagicInitiateChoice['list'] }[] = []
  if (input.background === 'acolyte') miSources.push({ source: 'background', fixedList: 'cleric' })
  if (input.background === 'sage') miSources.push({ source: 'background', fixedList: 'wizard' })
  if (input.race === 'human' && input.feat === 'magic-initiate') miSources.push({ source: 'versatile' })

  for (const { source, fixedList } of miSources) {
    const choice = (choices.magicInitiate ?? []).find(c => c.source === source)
    const origin: GrantedOrigin = source === 'background' ? 'background' : 'feat'
    if (!choice || (!choice.spell && choice.cantrips.length === 0)) {
      out.push({
        spellId: '', origin, originId: 'magic-initiate', unlockLevel: 1, unlocked: true,
        kind: 'alwaysPrepared', freeCasts: 1, pendingChoice: true,
        ability: choice?.ability,
      })
      continue
    }
    void fixedList
    for (const cantrip of choice.cantrips) {
      rows(out, origin, 'magic-initiate', input.level, input.level, [[cantrip, 1]], choice.ability)
    }
    if (choice.spell) {
      rows(out, origin, 'magic-initiate', input.level, input.level, [[choice.spell, 1, 1]], choice.ability)
    }
  }

  // Deduplica mesma magia da mesma origem; origens distintas coexistem.
  const seen = new Set<string>()
  return out.filter(g => {
    const key = `${g.spellId}|${g.origin}|${g.originId}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function unlockedGrantedSpells(input: GrantedInput): GrantedSpell[] {
  return grantedSpellsFor(input).filter(g => g.unlocked && g.spellId)
}

/** Bard Magical Secrets (nível 10+): listas elegíveis expandidas. */
export function eligibleSpellLists(classId: string, classLevel: number): string[] {
  if (classId === 'bard' && classLevel >= 10) return ['bard', 'cleric', 'druid', 'wizard']
  return [classId]
}
