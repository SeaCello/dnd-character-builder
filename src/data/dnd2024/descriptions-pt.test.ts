import { describe, it, expect } from 'vitest'
import { dnd2024DescriptionsPt, getDescriptionPt } from './descriptions-pt'
import { dnd2024Species } from './races'
import { dnd2024Classes } from './classes'
import { dnd2024Backgrounds } from './backgrounds'
import { dnd2024Feats } from './feats'
import { spells } from '../dnd5e/spells'
import { toDnd2024Spells } from './spells'
import { dnd2024SpellDescriptionsPt } from './spells-pt'
import { dnd2024FeatureDescriptionsPt } from './features-pt'
import { dnd2024FeatDescriptionsPt, dnd2024FeatPrerequisitesPt } from './feats-pt'
import { dnd2024TraitDescriptionsPt } from './traits-pt'
import { dnd2024TraitDescriptionsEn } from './traits-en'
import { masteryProperties } from './mastery'

const linhagensDe = (especie: string) =>
  dnd2024Species.find(s => s.id === especie)!.subraces.map(s => s.id)

describe('descrições PT-BR do D&D 2024', () => {
  it('cobre as 9 espécies', () => {
    expect(dnd2024Species).toHaveLength(9)
    for (const especie of dnd2024Species) {
      expect(getDescriptionPt(especie.id), especie.id).toBeTruthy()
    }
  })

  it('cobre as linhagens de elfo, tiferino e gnomo', () => {
    const linhagens = [...linhagensDe('elf'), ...linhagensDe('tiefling'), ...linhagensDe('gnome')]
    expect(linhagens).toEqual([
      'drow',
      'high-elf',
      'wood-elf',
      'abyssal',
      'chthonic',
      'infernal',
      'forest-gnome',
      'rock-gnome',
    ])
    for (const id of linhagens) {
      expect(getDescriptionPt(id), id).toBeTruthy()
    }
    // A linhagem que motivou a auditoria: magias dos níveis 3 e 5 nomeadas.
    expect(getDescriptionPt('wood-elf')).toContain('Passos sem Pegadas')
    expect(getDescriptionPt('wood-elf')).toContain('nível 5')
  })

  it('cobre as 12 classes e os 4 antecedentes', () => {
    expect(dnd2024Classes).toHaveLength(12)
    for (const classe of dnd2024Classes) {
      expect(getDescriptionPt(classe.id), classe.id).toBeTruthy()
    }
    expect(dnd2024Backgrounds.map(b => b.id)).toEqual(['acolyte', 'criminal', 'sage', 'soldier'])
    for (const antecedente of dnd2024Backgrounds) {
      expect(getDescriptionPt(antecedente.id), antecedente.id).toBeTruthy()
    }
  })

  it('cobre também as demais linhagens, subclasses e talentos, sem chave sobrando', () => {
    const ids = [
      ...dnd2024Species.flatMap(s => [s.id, ...s.subraces.map(sub => sub.id)]),
      ...dnd2024Classes.flatMap(c => [c.id, ...c.subclasses.map(sub => sub.id)]),
      ...dnd2024Backgrounds.map(b => b.id),
      ...dnd2024Feats.map(f => f.id),
    ]
    // Sem colisão de id entre categorias, senão o Record plano perderia uma.
    expect(new Set(ids).size).toBe(ids.length)
    expect(Object.keys(dnd2024DescriptionsPt).sort()).toEqual([...ids].sort())
  })

  it('nenhuma descrição é vazia ou curta demais para a interface', () => {
    for (const [id, texto] of Object.entries(dnd2024DescriptionsPt)) {
      expect(texto.trim().length, id).toBeGreaterThan(40)
      expect(texto.trim(), id).toMatch(/[.]$/)
    }
  })

  it('id desconhecido devolve undefined em vez de texto inventado', () => {
    expect(getDescriptionPt('half-elf')).toBeUndefined()
    expect(getDescriptionPt('')).toBeUndefined()
  })

  it('toda magia da lista 2024 tem descrição PT, sem chave sobrando', () => {
    const ids = toDnd2024Spells(spells).map(sp => sp.id)
    expect(ids.length).toBeGreaterThan(300)
    expect(Object.keys(dnd2024SpellDescriptionsPt).sort()).toEqual([...ids].sort())
    for (const [id, texto] of Object.entries(dnd2024SpellDescriptionsPt)) {
      expect(texto.trim().length, id).toBeGreaterThan(20)
    }
    // O caso que motivou o fork.
    expect(dnd2024SpellDescriptionsPt['1-hunters-mark']).toContain('1d6 de dano extra')
  })

  it('toda característica de classe/subclasse tem descrição PT, sem chave sobrando', () => {
    const ids = new Set<string>()
    for (const classe of dnd2024Classes) {
      for (const f of classe.features) ids.add(f.id)
      for (const sub of classe.subclasses) for (const f of sub.features) ids.add(f.id)
    }
    expect(Object.keys(dnd2024FeatureDescriptionsPt).sort()).toEqual([...ids].sort())
    for (const [id, texto] of Object.entries(dnd2024FeatureDescriptionsPt)) {
      expect(texto.trim().length, id).toBeGreaterThan(20)
    }
    expect(dnd2024FeatureDescriptionsPt['favored-enemy']).toContain('Marca do Caçador')
  })

  it('talentos, traços e maestria têm texto PT completo', () => {
    expect(Object.keys(dnd2024FeatDescriptionsPt).sort()).toEqual(dnd2024Feats.map(f => f.id).sort())
    for (const talento of dnd2024Feats) {
      if (talento.prerequisite) {
        expect(dnd2024FeatPrerequisitesPt[talento.id], talento.id).toBeTruthy()
      }
    }
    const tracos = new Set<string>()
    for (const especie of dnd2024Species) {
      for (const t of especie.traits) tracos.add(t)
      for (const sub of especie.subraces) for (const t of sub.traits ?? []) tracos.add(t)
    }
    expect(Object.keys(dnd2024TraitDescriptionsPt).sort()).toEqual([...tracos].sort())
    for (const [id, texto] of Object.entries(dnd2024TraitDescriptionsPt)) {
      expect(texto.trim().length, id).toBeGreaterThan(20)
    }
    // Paridade EN: todo traço tem descrição em inglês, sem placeholder.
    expect(Object.keys(dnd2024TraitDescriptionsEn).sort()).toEqual([...tracos].sort())
    for (const [id, texto] of Object.entries(dnd2024TraitDescriptionsEn)) {
      expect(texto.trim().length, id).toBeGreaterThan(20)
      expect(texto, id).not.toContain('no description')
    }
    expect(dnd2024TraitDescriptionsEn['elf-wood-elf']).toContain('Your Speed is 35 feet')
    expect(dnd2024TraitDescriptionsEn['elf-wood-elf']).toContain('Druidcraft')
    expect(dnd2024TraitDescriptionsEn['elf-wood-elf']).toContain('Longstrider')
    expect(dnd2024TraitDescriptionsEn['elf-wood-elf']).toContain('Pass without Trace')
    for (const prop of masteryProperties) {
      expect(prop.namePt, prop.id).toBeTruthy()
      expect(prop.descriptionPt?.trim().length, prop.id).toBeGreaterThan(20)
    }
  })
})
