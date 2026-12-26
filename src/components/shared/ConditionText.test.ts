import { describe, it, expect, beforeAll } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import ConditionText from './ConditionText.vue'
import { ensureConditionData } from '@/data'
import mensagensEn from '@/i18n/locales/en.json'
import mensagensPt from '@/i18n/locales/pt.json'

/**
 * O texto de uma característica com o nome de uma condição dentro: o nome
 * abre, o texto do SRD 5.2.1 aparece. Fork só 2024, interface EN+PT — em EN
 * o texto das condições ainda é o da edição italiana do SRD, e o painel
 * avisa isso em vez de esconder; em PT aparece o resumo em português, sem
 * aviso de italiano.
 */
function monta(texto: string, locale: 'en' | 'pt' = 'en') {
  const i18n = createI18n({
    legacy: false, locale, fallbackLocale: 'en',
    messages: { en: mensagensEn, pt: mensagensPt },
    missingWarn: false, fallbackWarn: false,
  })
  return mount(ConditionText, {
    props: { text: texto, variant: 'dnd2024' },
    global: { plugins: [i18n] },
  })
}

beforeAll(async () => {
  await ensureConditionData('dnd2024')
})

describe('ConditionText', () => {
  it('imprime o texto inteiro, com a condição como botão', () => {
    const w = monta('The target is Charmed until your next turn.')
    expect(w.text()).toContain('The target is Charmed until your next turn.')
    expect(w.findAll('button')).toHaveLength(1)
    expect(w.find('button').text()).toBe('Charmed')
  })

  it('um texto sem condições não ganha botões', () => {
    const w = monta('You gain a point of Inspiration.')
    expect(w.findAll('button')).toHaveLength(0)
    expect(w.text()).toContain('You gain a point of Inspiration.')
  })

  it('o botão abre o texto do SRD 5.2.1 e fecha de novo', async () => {
    const w = monta('The target is Charmed.')
    expect(w.find('[role="note"]').exists()).toBe(false)
    await w.find('button').trigger('click')
    const nota = w.find('[role="note"]')
    expect(nota.exists()).toBe(true)
    expect(nota.text()).toContain('Non può attaccare chi lo ha affascinato')
    expect(nota.text()).toContain(mensagensEn.conditions.source2024)
    expect(nota.text()).not.toContain('5.1')
    expect(w.find('button').attributes('aria-expanded')).toBe('true')
    await w.find('button').trigger('click')
    expect(w.find('[role="note"]').exists()).toBe(false)
  })

  it('Frightened tem texto no 2024, sem aviso de ausência', async () => {
    const w = monta('The target is Frightened.')
    await w.find('button').trigger('click')
    const nota = w.find('[role="note"]').text()
    expect(nota).toContain('Frightened')
    expect(nota).not.toContain(mensagensEn.conditions.noText)
  })

  it('a nota editorial sobre o Incapacitated fica fora do texto da fonte', async () => {
    const w = monta('The target is Incapacitated.')
    await w.find('button').trigger('click')
    const nota = w.find('[role="note"]')
    expect(nota.text()).toContain('errore di traduzione')
    // Separada à vista: bloco próprio, destacado por uma borda.
    const editorial = nota.findAll('span')
      .find(s => s.text().startsWith(mensagensEn.conditions.editorialNote))
    expect(editorial?.classes().join(' ')).toContain('border-t')
  })

  it('em EN avisa que o texto da condição é da edição italiana', async () => {
    const w = monta('The target is Charmed.', 'en')
    expect(w.find('button').text()).toBe('Charmed')
    await w.find('button').trigger('click')
    expect(w.find('[role="note"]').text()).toContain(mensagensEn.conditions.italianOnly)
  })

  it('em PT o nome em português abre o texto em português, sem aviso de italiano', async () => {
    const w = monta('O alvo fica enfeitiçado até o próximo turno.', 'pt')
    expect(w.findAll('button')).toHaveLength(1)
    expect(w.find('button').text()).toBe('enfeitiçado')
    await w.find('button').trigger('click')
    const nota = w.find('[role="note"]').text()
    expect(nota).toContain('Enfeitiçado')
    expect(nota).toContain('Não pode atacar quem enfeitiçou você')
    expect(nota).toContain(mensagensPt.conditions.source2024)
    expect(nota).not.toContain(mensagensPt.conditions.italianOnly)
    expect(nota).not.toContain('Non può attaccare')
  })

  it('em PT o nome em inglês continua abrindo, e o painel vem em português', async () => {
    const w = monta('O alvo fica Charmed.', 'pt')
    expect(w.find('button').text()).toBe('Charmed')
    await w.find('button').trigger('click')
    const nota = w.find('[role="note"]').text()
    expect(nota).toContain('Enfeitiçado')
    expect(nota).not.toContain(mensagensPt.conditions.italianOnly)
  })

  it('em PT o Incapacitado não traz a nota editorial sobre a edição italiana', async () => {
    const w = monta('O alvo fica incapacitado.', 'pt')
    await w.find('button').trigger('click')
    const nota = w.find('[role="note"]').text()
    expect(nota).toContain('Incapacitado')
    expect(nota).toContain('Você não pode realizar ações, ações bônus nem reações')
    expect(nota).not.toContain('errore di traduzione')
    expect(nota).not.toContain(mensagensPt.conditions.italianOnly)
  })
})
