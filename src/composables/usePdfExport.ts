import { ref } from 'vue'
import { PDFDocument } from 'pdf-lib'
import { useCharacterStore } from '@/stores/character'
import { useAppStore } from '@/stores/app'
import type { CharacterData } from '@/stores/character'
import {
  getDnd5eFieldMapping, getBrancaloniaFieldMapping, getApocalisseFieldMapping,
} from '@/utils/pdfFieldMapping'

/**
 * I moduli PDF portano il proprio font: se non ha il glifo di una lettera
 * accentata, pdf-lib solleva un errore e il campo resterebbe vuoto. Prima di
 * rinunciare riproviamo con la forma senza accento ("citta'" invece di
 * "città"), che nei manuali italiani è una convenzione già in uso.
 */
const ACCENT_FALLBACK: Record<string, string> = {
  à: "a'", è: "e'", é: "e'", ì: "i'", í: "i'", ò: "o'", ó: "o'", ù: "u'", ú: "u'",
  À: "A'", È: "E'", É: "E'", Ì: "I'", Ò: "O'", Ù: "U'",
  '\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u2026': '...',
}

function transliterate(text: string): string {
  return text.replace(/[^\u0000-\u00ff]|[\u00c0-\u00ff]/g, ch => ACCENT_FALLBACK[ch] ?? ch)
}

/** Nome do arquivo a partir do nome do personagem, sem caracteres de caminho. */
export function pdfFileName(char: Pick<CharacterData, 'name'>): string {
  const base = (char.name || 'character').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ')
  return `${base || 'character'}-sheet.pdf`
}

const PDF_ERROR: Record<string, string> = {
  pt: 'Erro ao gerar o PDF da ficha. Verifique a conexão e tente de novo.',
  en: 'Could not generate the sheet PDF. Check your connection and try again.',
  it: "Errore durante l'esportazione del PDF. Riprova.",
}

export function usePdfExport() {
  const exporting = ref(false)

  /** Gera a ficha preenchida e devolve o PDF como Blob. */
  async function buildPdfBlob(char: CharacterData): Promise<Blob> {
    // Ogni ambientazione esporta sulla propria scheda. Apocalisse ci è
    // arrivata per ultima: il suo PDF non era un modulo compilabile e i
    // personaggi uscivano su quella di D&D, con Marchio, Virtù e Peccato
    // schiacciati fra i privilegi.
    const base = import.meta.env.BASE_URL
    const MODELLI: Partial<Record<CharacterData['variant'], string>> = {
      brancalonia: 'brancalonia-sheet.pdf',
      apocalisse: 'apocalisse-sheet.pdf',
    }
    const pdfUrl = `${base}pdf/${MODELLI[char.variant] ?? 'dnd-5e-sheet.pdf'}`

    const response = await fetch(pdfUrl)
    if (!response.ok) throw new Error(`PDF template ${response.status}: ${pdfUrl}`)
    const pdfBytes = await response.arrayBuffer()
    const pdfDoc = await PDFDocument.load(new Uint8Array(pdfBytes))
    const form = pdfDoc.getForm()

    // La scheda D&D segue la lingua dell'interfaccia; quelle di Brancalonia
    // e Apocalisse restano in italiano (lo decide getDnd5eFieldMapping).
    const uiLocale = useAppStore().locale
    const fieldMapping = char.variant === 'brancalonia'
      ? getBrancaloniaFieldMapping(char)
      : char.variant === 'apocalisse'
        ? getApocalisseFieldMapping(char)
        : getDnd5eFieldMapping(char, uiLocale)

    const MAX_FIELD_LENGTH = 1000
    const skippedFields: string[] = []
    for (const [fieldName, value] of Object.entries(fieldMapping)) {
      try {
        if (typeof value === 'boolean') {
          if (value) {
            const checkbox = form.getCheckBox(fieldName)
            checkbox.check()
          }
        } else if (value) {
          const textField = form.getTextField(fieldName)
          const full = String(value)
          const text = full.length > MAX_FIELD_LENGTH ? full.slice(0, MAX_FIELD_LENGTH) : full
          try {
            textField.setText(text)
          } catch {
            // Il font del modulo non conosce qualche carattere: riprova senza accenti
            textField.setText(transliterate(text))
          }
        }
      } catch {
        skippedFields.push(fieldName)
      }
    }
    if (skippedFields.length > 0) {
      console.warn(`PDF export: ${skippedFields.length} field(s) not found in template:`, skippedFields)
    }

    const filledPdfBytes = await pdfDoc.save()
    return new Blob([filledPdfBytes as BlobPart], { type: 'application/pdf' })
  }

  function reportError(error: unknown) {
    console.error('PDF export failed:', error)
    const locale = useAppStore().locale
    alert(PDF_ERROR[locale] ?? PDF_ERROR.en)
  }

  /**
   * Export a character to PDF.
   * - Call with no args (or from @click) to export the current store character.
   * - Call exportPdfFor(charData) to export an arbitrary CharacterData.
   */
  async function exportPdf() {
    const characterStore = useCharacterStore()
    return _doDownload(characterStore.character)
  }

  async function exportPdfFor(charData: CharacterData) {
    return _doDownload(charData)
  }

  async function _doDownload(char: CharacterData) {
    exporting.value = true
    try {
      const blob = await buildPdfBlob(char)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = pdfFileName(char)
      a.click()
      // Revogar na hora pode cancelar o download em alguns navegadores
      // móveis; um respiro curto basta e não vaza a URL.
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    } catch (error) {
      reportError(error)
    } finally {
      exporting.value = false
    }
  }

  /**
   * Imprimir = gerar a mesma ficha em PDF e abrir numa aba nova, onde o
   * visualizador do navegador (celular e desktop) oferece imprimir,
   * compartilhar e salvar. É mais confiável que `window.print()` na tela de
   * revisão: sai a ficha oficial preenchida, igual ao arquivo baixado, sem
   * depender de CSS de impressão nem do tema escuro da interface.
   *
   * A aba é aberta de forma síncrona, ainda dentro do clique, senão o
   * bloqueador de pop-up a barra enquanto o PDF é gerado. Se mesmo assim
   * for bloqueada, cai para o download do arquivo.
   */
  async function printPdf() {
    const characterStore = useCharacterStore()
    const char = characterStore.character
    const printWindow = window.open('', '_blank')
    exporting.value = true
    try {
      const blob = await buildPdfBlob(char)
      const url = URL.createObjectURL(blob)
      if (printWindow) {
        printWindow.location.href = url
        // A aba nova precisa da URL viva para exibir/imprimir; revoga bem depois.
        setTimeout(() => URL.revokeObjectURL(url), 60_000)
      } else {
        const a = document.createElement('a')
        a.href = url
        a.download = pdfFileName(char)
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 10_000)
      }
    } catch (error) {
      printWindow?.close()
      reportError(error)
    } finally {
      exporting.value = false
    }
  }

  return { exportPdf, exportPdfFor, printPdf, buildPdfBlob, exporting }
}
