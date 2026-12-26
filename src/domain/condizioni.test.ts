import { describe, it, expect } from 'vitest'
import { annotaCondizioni, formeDelNome } from './condizioni'
import type { Condition } from '@/data/dnd5e/conditions'

const CONDIZIONI: Condition[] = [
  { id: 'frightened', name: 'Frightened', nameIt: 'Spaventato', namePt: 'Assustado', descriptionIt: null },
  { id: 'prone', name: 'Prone', nameIt: 'Prono', namePt: 'Caído', descriptionIt: null },
  { id: 'invisible', name: 'Invisible', nameIt: 'Invisibile', namePt: 'Invisível', descriptionIt: 'testo' },
  { id: 'unconscious', name: 'Unconscious', nameIt: 'Privo di sensi', namePt: 'Inconsciente', descriptionIt: 'testo' },
  { id: 'charmed', name: 'Charmed', nameIt: 'Affascinato', namePt: 'Enfeitiçado', descriptionIt: 'testo' },
  { id: 'exhaustion', name: 'Exhaustion', nameIt: 'Indebolimento', namePt: 'Exaustão', descriptionIt: 'testo' },
]

/** Solo i pezzi agganciati a una condizione. */
function agganci(segmenti: { testo: string; condizione?: Condition }[]) {
  return segmenti.filter(s => s.condizione).map(s => [s.condizione!.id, s.testo])
}

describe('forme del nome', () => {
  it('flette gli aggettivi italiani, che nel manuale si accordano', () => {
    expect(formeDelNome('Spaventato', 'it')).toBe('Spaventat[oaie]')
    expect(formeDelNome('Invisibile', 'it')).toBe('Invisibil[ei]')
  })

  it('flette solo la prima parola: «privo di sensi», non «di sensa»', () => {
    expect(formeDelNome('Privo di sensi', 'it')).toBe('Priv[oaie] di sensi')
  })

  it('in inglese cerca la parola così com\'è', () => {
    expect(formeDelNome('Frightened', 'en')).toBe('Frightened')
  })

  it('flette gli aggettivi portoghesi in genere e numero', () => {
    expect(formeDelNome('Assustado', 'pt')).toBe('Assustad[oa]s?')
    expect(formeDelNome('Inconsciente', 'pt')).toBe('Inconscientes?')
    expect(formeDelNome('Invisível', 'pt')).toBe('Invisív(?:el|eis)')
    expect(formeDelNome('Exaustão', 'pt')).toBe('Exaust(?:ão|ões)')
  })
})

describe('condizioni citate in un testo', () => {
  it('aggancia le forme flesse, non solo il maschile singolare', () => {
    const s = annotaCondizioni('La creatura è spaventata e le altre restano affascinate.', CONDIZIONI, 'it')
    expect(agganci(s)).toEqual([['frightened', 'spaventata'], ['charmed', 'affascinate']])
  })

  it('non spezza una parola più lunga che contiene il nome', () => {
    // «invisibilità» non è «invisibile»: senza il controllo di confine il
    // bottone si sarebbe aperto in mezzo alla parola.
    const s = annotaCondizioni('Lancia invisibilità e diventa invisibile.', CONDIZIONI, 'it')
    expect(agganci(s)).toEqual([['invisible', 'invisibile']])
  })

  it('preferisce il nome lungo a quello corto', () => {
    const s = annotaCondizioni('Il bersaglio è privo di sensi.', CONDIZIONI, 'it')
    expect(agganci(s)).toEqual([['unconscious', 'privo di sensi']])
  })

  it('conserva il testo intero, pezzo per pezzo', () => {
    const testo = 'Il bersaglio è spaventato fino alla fine del turno.'
    const s = annotaCondizioni(testo, CONDIZIONI, 'it')
    expect(s.map(x => x.testo).join('')).toBe(testo)
  })

  it('in inglese aggancia i nomi inglesi', () => {
    const s = annotaCondizioni('The target is Frightened and knocked Prone.', CONDIZIONI, 'en')
    expect(agganci(s)).toEqual([['frightened', 'Frightened'], ['prone', 'Prone']])
  })

  it('in inglese non usa i nomi italiani (e viceversa)', () => {
    expect(agganci(annotaCondizioni('è spaventato', CONDIZIONI, 'en'))).toEqual([])
    expect(agganci(annotaCondizioni('is frightened', CONDIZIONI, 'it'))).toEqual([])
  })

  it('em português anota o nome PT, inclusive flexionado', () => {
    const s = annotaCondizioni(
      'A criatura está assustada, as outras caídas e invisíveis, com 2 níveis de exaustão.',
      CONDIZIONI, 'pt')
    expect(agganci(s)).toEqual([
      ['frightened', 'assustada'],
      ['prone', 'caídas'],
      ['invisible', 'invisíveis'],
      ['exhaustion', 'exaustão'],
    ])
    expect(s.map(x => x.testo).join(''))
      .toBe('A criatura está assustada, as outras caídas e invisíveis, com 2 níveis de exaustão.')
  })

  it('em português o nome inglês continua anotado, o italiano não', () => {
    // Textos PT do fork ainda citam condições em inglês: o botão tem de abrir.
    const s = annotaCondizioni('O alvo fica Charmed e depois enfeitiçado.', CONDIZIONI, 'pt')
    expect(agganci(s)).toEqual([['charmed', 'Charmed'], ['charmed', 'enfeitiçado']])
    expect(agganci(annotaCondizioni('è spaventato', CONDIZIONI, 'pt'))).toEqual([])
    // E fora do PT o nome português não vaza para EN/IT.
    expect(agganci(annotaCondizioni('está assustado', CONDIZIONI, 'en'))).toEqual([])
    expect(agganci(annotaCondizioni('está assustado', CONDIZIONI, 'it'))).toEqual([])
  })

  it('em português não parte palavra maior que contém o nome', () => {
    const s = annotaCondizioni('Invisibilidade não é ficar invisível.', CONDIZIONI, 'pt')
    expect(agganci(s)).toEqual([['invisible', 'invisível']])
  })

  it('senza citazioni torna un solo pezzo, e senza dati non tocca il testo', () => {
    expect(annotaCondizioni('Un testo qualunque.', CONDIZIONI, 'it')).toEqual([{ testo: 'Un testo qualunque.' }])
    // Le condizioni arrivano su richiesta: prima che il modulo sia caricato la
    // lista è vuota, e il testo deve restare leggibile lo stesso.
    expect(annotaCondizioni('è spaventato', [], 'it')).toEqual([{ testo: 'è spaventato' }])
  })
})
