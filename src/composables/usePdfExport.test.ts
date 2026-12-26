import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setActivePinia, createPinia } from 'pinia'
import { PDFDocument } from 'pdf-lib'
import { usePdfExport, pdfFileName } from './usePdfExport'
import { useCharacterStore, type CharacterData } from '@/stores/character'
import { useAppStore } from '@/stores/app'
import { preloadVariantData } from '@/data'

/**
 * Fluxo inteiro da revisão até o arquivo: Elfo da Floresta Patrulheiro de
 * nível 1 gera o PDF, e o teste relê os campos do formulário gerado para
 * confirmar que a ficha saiu preenchida — inclusive as magias concedidas
 * (Marca do Caçador da classe e Druidismo da linhagem).
 */
describe('usePdfExport — ficha PDF gerada', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
    await preloadVariantData('dnd2024')
    const template = readFileSync(resolve(process.cwd(), 'public/pdf/dnd-5e-sheet.pdf'))
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      status: 200,
      arrayBuffer: async () => template.buffer.slice(
        template.byteOffset, template.byteOffset + template.byteLength),
    })))
    ;(URL as unknown as Record<string, unknown>).createObjectURL = vi.fn(() => 'blob:ficha')
    ;(URL as unknown as Record<string, unknown>).revokeObjectURL = vi.fn()
  })

  beforeEach(() => {
    setActivePinia(createPinia())
    useAppStore().locale = 'pt'
  })

  function patrulheiro(): CharacterData {
    const store = useCharacterStore()
    store.resetCharacter()
    const c = store.character
    c.name = 'Thalion'
    c.race = 'elf'
    c.subrace = 'wood-elf'
    c.className = 'ranger'
    c.level = 1
    c.background = 'outlander'
    c.abilityScores = { str: 12, dex: 16, con: 14, int: 10, wis: 15, cha: 8 }
    c.savingThrowProficiencies = ['str', 'dex']
    c.skillProficiencies = ['perception', 'stealth', 'survival']
    c.languages = ['Common', 'Elvish']
    c.equipment = ['Longbow', '20 Arrows', "Explorer's Pack"]
    c.weapons = [{ name: 'Longbow', attackBonus: 5, damage: '1d8+3' }]
    c.armor = 'Studded Leather'
    c.speed = 35
    c.spellcastingClass = 'ranger'
    c.spellcastingAbility = 'wis'
    c.spellsPrepared = ['1-cure-wounds']
    store.syncClassAndLevel()
    return c
  }

  async function camposDoPdf(blob: Blob): Promise<Record<string, string>> {
    const doc = await PDFDocument.load(await blob.arrayBuffer())
    const campos: Record<string, string> = {}
    for (const field of doc.getForm().getFields()) {
      try {
        campos[field.getName()] = doc.getForm().getTextField(field.getName()).getText() ?? ''
      } catch { /* checkbox etc. */ }
    }
    return campos
  }

  it('gera a ficha preenchida do Patrulheiro, com magias concedidas', { timeout: 20_000 }, async () => {
    const { buildPdfBlob } = usePdfExport()
    const campos = await camposDoPdf(await buildPdfBlob(patrulheiro()))

    expect(campos['CharacterName']).toBe('Thalion')
    expect(campos['ClassLevel']).toBe('Patrulheiro 1')
    expect(campos['Race ']).toBe('Elfo (Elfo da Floresta)')
    expect(campos['Background']).toBe('Forasteiro')
    expect(campos['AC']).toBe('15')
    expect(campos['HPMax']).toBe('12')
    expect(campos['Speed']).toBe('10,5m')
    expect(campos['ProficienciesLang']).toContain('Idiomas: Comum, Élfico')

    const magias = Object.entries(campos)
      .filter(([k, v]) => k.startsWith('Spells 10') && v)
      .map(([, v]) => v)
    expect(magias).toContain('Marca do Caçador') // concedida pela classe
    expect(magias).toContain('Druidismo') // concedida pela linhagem
    expect(magias).toContain('Curar Ferimentos') // preparada
    // Magia futura da linhagem (nível 3) não entra na ficha de nível 1
    expect(magias).not.toContain('Passos Longos')
  })

  it('magia concedida entra mesmo sem classe conjuradora (guerreiro)', { timeout: 20_000 }, async () => {
    const c = patrulheiro()
    c.className = 'fighter'
    c.spellcastingClass = ''
    c.spellcastingAbility = ''
    c.spellsPrepared = []
    const { buildPdfBlob } = usePdfExport()
    const campos = await camposDoPdf(await buildPdfBlob(c))
    const magias = Object.entries(campos)
      .filter(([k, v]) => k.startsWith('Spells 10') && v)
      .map(([, v]) => v)
    expect(magias).toContain('Druidismo')
    expect(magias).not.toContain('Marca do Caçador')
  })

  it('nome do arquivo usa o nome do personagem', () => {
    expect(pdfFileName({ name: 'Thalion' })).toBe('Thalion-sheet.pdf')
    expect(pdfFileName({ name: 'A/B: C' })).toBe('A-B- C-sheet.pdf')
    expect(pdfFileName({ name: '' })).toBe('character-sheet.pdf')
  })

  it('imprimir abre o PDF gerado em aba nova', { timeout: 20_000 }, async () => {
    patrulheiro()
    const aba = { location: { href: '' }, close: vi.fn() }
    vi.stubGlobal('open', vi.fn(() => aba))
    const { printPdf } = usePdfExport()
    await printPdf()
    expect(window.open).toHaveBeenCalledWith('', '_blank')
    expect(aba.location.href).toBe('blob:ficha')
  })
})
