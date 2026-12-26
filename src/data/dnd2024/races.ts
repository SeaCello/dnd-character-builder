// Specie di D&D 2024 — System Reference Document 5.2.1 (CC-BY-4.0).
//
// La differenza che si nota per prima rispetto al 2014: la specie NON dà
// bonus alle caratteristiche. Quelli arrivano dal background, che nel 2024
// assegna +2/+1 (o tre +1) e un talento d'origine. Per questo tutte le voci
// qui sotto hanno `abilityBonuses: {}`.

import type { Race } from '../dnd5e/races'

export const dnd2024Species: readonly Race[] = [
  {
    id: 'dragonborn',
    name: 'Dragonborn',
    blurb:
      'Discende da un drago e ne conserva il soffio: sostituisce un attacco con un cono o una linea di energia, e resiste al tipo di danno del suo antenato. Dal 5° livello mette le ali.',
    description:
      'Your lineage stems from a dragon progenitor. The kind of dragon you descend from sets both the damage type of your Breath Weapon and the damage you resist.',
    abilityBonuses: {},
    speed: 30,
    size: 'Medium',
    languages: ['Common', 'Draconic'],
    traits: ['draconic-ancestry', 'breath-weapon', 'damage-resistance-draconic', 'darkvision-60', 'draconic-flight'],
    subraces: [
      {
        id: 'black',
        name: 'Black (Acid)',
        description:
          'Black dragon ancestry. Your Breath Weapon deals Acid damage, and you have Resistance to Acid damage.',
        abilityBonuses: {},
        traits: ['dragonborn-black'],
      },
      {
        id: 'blue',
        name: 'Blue (Lightning)',
        description:
          'Blue dragon ancestry. Your Breath Weapon deals Lightning damage, and you have Resistance to Lightning damage.',
        abilityBonuses: {},
        traits: ['dragonborn-blue'],
      },
      {
        id: 'brass',
        name: 'Brass (Fire)',
        description:
          'Brass dragon ancestry. Your Breath Weapon deals Fire damage, and you have Resistance to Fire damage.',
        abilityBonuses: {},
        traits: ['dragonborn-brass'],
      },
      {
        id: 'bronze',
        name: 'Bronze (Lightning)',
        description:
          'Bronze dragon ancestry. Your Breath Weapon deals Lightning damage, and you have Resistance to Lightning damage.',
        abilityBonuses: {},
        traits: ['dragonborn-bronze'],
      },
      {
        id: 'copper',
        name: 'Copper (Acid)',
        description:
          'Copper dragon ancestry. Your Breath Weapon deals Acid damage, and you have Resistance to Acid damage.',
        abilityBonuses: {},
        traits: ['dragonborn-copper'],
      },
      {
        id: 'gold',
        name: 'Gold (Fire)',
        description:
          'Gold dragon ancestry. Your Breath Weapon deals Fire damage, and you have Resistance to Fire damage.',
        abilityBonuses: {},
        traits: ['dragonborn-gold'],
      },
      {
        id: 'green',
        name: 'Green (Poison)',
        description:
          'Green dragon ancestry. Your Breath Weapon deals Poison damage, and you have Resistance to Poison damage.',
        abilityBonuses: {},
        traits: ['dragonborn-green'],
      },
      {
        id: 'red',
        name: 'Red (Fire)',
        description:
          'Red dragon ancestry. Your Breath Weapon deals Fire damage, and you have Resistance to Fire damage.',
        abilityBonuses: {},
        traits: ['dragonborn-red'],
      },
      {
        id: 'silver',
        name: 'Silver (Cold)',
        description:
          'Silver dragon ancestry. Your Breath Weapon deals Cold damage, and you have Resistance to Cold damage.',
        abilityBonuses: {},
        traits: ['dragonborn-silver'],
      },
      {
        id: 'white',
        name: 'White (Cold)',
        description:
          'White dragon ancestry. Your Breath Weapon deals Cold damage, and you have Resistance to Cold damage.',
        abilityBonuses: {},
        traits: ['dragonborn-white'],
      },
    ],
  },
  {
    id: 'dwarf',
    name: 'Dwarf',
    blurb:
      'Scurovisione a 36 metri, la più ampia del manuale insieme all\'orco, resistenza al veleno e un punto ferita in più a ogni livello. Il più duro da abbattere fra le specie.',
    description:
      'Dwarves are resilient folk at home in stone. Their toughness accumulates level after level, and their tremorsense reads the rock around them.',
    abilityBonuses: {},
    speed: 30,
    size: 'Medium',
    languages: ['Common', 'Dwarvish'],
    traits: ['darkvision-120', 'dwarven-resilience', 'dwarven-toughness', 'stonecunning'],
    subraces: [],
  },
  {
    id: 'elf',
    name: 'Elf',
    blurb:
      'Sceglie una discendenza — Alto Elfo, Elfo dei Boschi o Drow — che gli dà incantesimi e, per l\'Elfo dei Boschi, 10,5 metri di velocità. Riposo lungo in 4 ore.',
    description:
      'Elves are part of a lineage that grants supernatural abilities. The lineage chosen at level 1 keeps giving spells at levels 3 and 5.',
    abilityBonuses: {},
    speed: 30,
    size: 'Medium',
    languages: ['Common', 'Elvish'],
    traits: ['darkvision-60', 'elven-lineage', 'fey-ancestry', 'keen-senses', 'trance'],
    subraces: [
      {
        id: 'drow',
        name: 'Drow',
        description:
          'Your Darkvision range increases to 120 feet, and you know the Dancing Lights cantrip. At character level 3 you always have Faerie Fire prepared, and at level 5 Darkness; each can be cast once without a spell slot per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the lineage).',
        abilityBonuses: {},
        traits: ['elf-drow'],
      },
      {
        id: 'high-elf',
        name: 'High Elf',
        description:
          'You know the Prestidigitation cantrip, which you can replace with a different Wizard cantrip whenever you finish a Long Rest. At character level 3 you always have Detect Magic prepared, and at level 5 Misty Step; each can be cast once without a spell slot per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the lineage).',
        abilityBonuses: {},
        traits: ['elf-high-elf'],
      },
      {
        id: 'wood-elf',
        name: 'Wood Elf',
        description:
          'Your Speed increases to 35 feet, and you know the Druidcraft cantrip, which you can replace with a different Druid cantrip whenever you finish a Long Rest. At character level 3 you always have Longstrider prepared, and at level 5 Pass without Trace; each can be cast once without a spell slot per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the lineage).',
        abilityBonuses: {},
        traits: ['elf-wood-elf'],
      },
    ],
  },
  {
    id: 'gnome',
    name: 'Gnome',
    blurb:
      'Vantaggio a tutti i tiri salvezza su INT, SAG e CAR: nessun altro ha una difesa mentale così ampia. Piccolo, e sceglie fra la discendenza silvestre e quella delle rocce.',
    description:
      'Gnomes are small folk with a knack for magic. Their cunning shields their minds, and their lineage decides whether that magic speaks to beasts or to clockwork.',
    abilityBonuses: {},
    speed: 30,
    size: 'Small',
    languages: ['Common', 'Gnomish'],
    traits: ['darkvision-60', 'gnomish-cunning', 'gnomish-lineage'],
    subraces: [
      {
        id: 'forest-gnome',
        name: 'Forest Gnome',
        description:
          'You know the Minor Illusion cantrip, and you always have Speak with Animals prepared. You can cast Speak with Animals without a spell slot a number of times equal to your Proficiency Bonus per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the lineage).',
        abilityBonuses: {},
        traits: ['gnome-forest-gnome'],
      },
      {
        id: 'rock-gnome',
        name: 'Rock Gnome',
        description:
          'You know the Mending and Prestidigitation cantrips. You can also spend 10 minutes casting Prestidigitation to create a Tiny clockwork device (AC 5, 1 HP), such as a toy, fire starter, or music box, which produces one chosen Prestidigitation effect when activated; you can have up to three such devices at once, and each falls apart after 8 hours. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the lineage).',
        abilityBonuses: {},
        traits: ['gnome-rock-gnome'],
      },
    ],
  },
  {
    id: 'goliath',
    name: 'Goliath',
    blurb:
      'Sangue di gigante: 10,5 metri di velocità, un dono soprannaturale a scelta fra sei stirpi, e dal 5° livello può diventare di taglia Grande per 10 minuti.',
    description:
      'Goliaths descend from giants, and each chooses which giant lineage runs in their blood. Their build carries far more than their size suggests.',
    abilityBonuses: {},
    speed: 35,
    size: 'Medium',
    languages: ['Common', 'Giant'],
    traits: ['giant-ancestry', 'large-form', 'powerful-build'],
    subraces: [
      {
        id: 'clouds-jaunt',
        name: 'Cloud\'s Jaunt',
        description:
          'Cloud Giant ancestry. As a Bonus Action, you magically teleport up to 30 feet to an unoccupied space you can see. You can use this benefit a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest.',
        abilityBonuses: {},
        traits: ['goliath-clouds-jaunt'],
      },
      {
        id: 'fires-burn',
        name: 'Fire\'s Burn',
        description:
          'Fire Giant ancestry. When you hit a target with an attack roll and deal damage to it, you can also deal 1d10 Fire damage to that target. You can use this benefit a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest.',
        abilityBonuses: {},
        traits: ['goliath-fires-burn'],
      },
      {
        id: 'frosts-chill',
        name: 'Frost\'s Chill',
        description:
          'Frost Giant ancestry. When you hit a target with an attack roll and deal damage to it, you can also deal 1d6 Cold damage to that target and reduce its Speed by 10 feet until the start of your next turn. You can use this benefit a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest.',
        abilityBonuses: {},
        traits: ['goliath-frosts-chill'],
      },
      {
        id: 'hills-tumble',
        name: 'Hill\'s Tumble',
        description:
          'Hill Giant ancestry. When you hit a Large or smaller creature with an attack roll and deal damage to it, you can give that target the Prone condition. You can use this benefit a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest.',
        abilityBonuses: {},
        traits: ['goliath-hills-tumble'],
      },
      {
        id: 'stones-endurance',
        name: 'Stone\'s Endurance',
        description:
          'Stone Giant ancestry. When you take damage, you can take a Reaction to roll 1d12, add your Constitution modifier, and reduce the damage by that total. You can use this benefit a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest.',
        abilityBonuses: {},
        traits: ['goliath-stones-endurance'],
      },
      {
        id: 'storms-thunder',
        name: 'Storm\'s Thunder',
        description:
          'Storm Giant ancestry. When you take damage from a creature within 60 feet of you, you can take a Reaction to deal 1d8 Thunder damage to that creature. You can use this benefit a number of times equal to your Proficiency Bonus, regaining all uses when you finish a Long Rest.',
        abilityBonuses: {},
        traits: ['goliath-storms-thunder'],
      },
    ],
  },
  {
    id: 'halfling',
    name: 'Halfling',
    blurb:
      'Ritira ogni 1 sul d20: la Fortuna è il tratto più prezioso del manuale. Piccolo, sguscia nello spazio di creature più grandi e si nasconde dietro di loro.',
    description:
      'Halflings are cheerful and hard to pin down. Luck bends the dice their way, and their nimbleness turns bigger creatures into cover.',
    abilityBonuses: {},
    speed: 30,
    size: 'Small',
    languages: ['Common', 'Halfling'],
    traits: ['brave', 'halfling-nimbleness', 'luck', 'naturally-stealthy'],
    subraces: [],
  },
  {
    id: 'human',
    name: 'Human',
    blurb:
      'Un talento d\'origine in più di chiunque altro, una competenza in un\'abilità a scelta e Ispirazione Eroica a ogni riposo lungo. Nessun potere innato, massima libertà.',
    description:
      'Humans get their edge from adaptability rather than from any innate power: an extra origin feat, a skill of their choice, and inspiration that renews every long rest.',
    abilityBonuses: {},
    speed: 30,
    size: 'Medium',
    languages: ['Common'],
    traits: ['resourceful', 'skillful', 'versatile'],
    subraces: [],
  },
  {
    id: 'orc',
    name: 'Orc',
    blurb:
      'Scatto come azione bonus con punti ferita temporanei, e una volta per riposo lungo scende a 1 punto ferita invece che a 0. Scurovisione a 36 metri.',
    description:
      'Orcs are relentless. Adrenaline carries them across the battlefield, and sheer endurance keeps them standing when they should have dropped.',
    abilityBonuses: {},
    speed: 30,
    size: 'Medium',
    languages: ['Common', 'Orc'],
    traits: ['adrenaline-rush', 'darkvision-120', 'relentless-endurance'],
    subraces: [],
  },
  {
    id: 'tiefling',
    name: 'Tiefling',
    blurb:
      'Sceglie un retaggio immondo — Abissale, Ctonio o Infernale — che ne decide la resistenza e i trucchetti, e continua a dargli incantesimi al 3° e al 5° livello.',
    description:
      'Tieflings carry a fiendish legacy. Which of the three legacies runs in them sets their resistance, their cantrip and the spells that follow.',
    abilityBonuses: {},
    speed: 30,
    size: 'Medium',
    languages: ['Common', 'Infernal'],
    traits: ['darkvision-60', 'fiendish-legacy', 'otherworldly-presence'],
    subraces: [
      {
        id: 'abyssal',
        name: 'Abyssal',
        description:
          'Abyssal legacy. You have Resistance to Poison damage and know the Poison Spray cantrip; like all Tieflings, you also know Thaumaturgy. At character level 3 you always have Ray of Sickness prepared, and at level 5 Hold Person; each can be cast once without a spell slot per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the legacy).',
        abilityBonuses: {},
        traits: ['tiefling-abyssal'],
      },
      {
        id: 'chthonic',
        name: 'Chthonic',
        description:
          'Chthonic legacy. You have Resistance to Necrotic damage and know the Chill Touch cantrip; like all Tieflings, you also know Thaumaturgy. At character level 3 you always have False Life prepared, and at level 5 Ray of Enfeeblement; each can be cast once without a spell slot per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the legacy).',
        abilityBonuses: {},
        traits: ['tiefling-chthonic'],
      },
      {
        id: 'infernal',
        name: 'Infernal',
        description:
          'Infernal legacy. You have Resistance to Fire damage and know the Fire Bolt cantrip; like all Tieflings, you also know Thaumaturgy. At character level 3 you always have Hellish Rebuke prepared, and at level 5 Darkness; each can be cast once without a spell slot per Long Rest, or with any spell slots you have. Intelligence, Wisdom, or Charisma is your spellcasting ability for these spells (choose when you select the legacy).',
        abilityBonuses: {},
        traits: ['tiefling-infernal'],
      },
    ],
  },
]
