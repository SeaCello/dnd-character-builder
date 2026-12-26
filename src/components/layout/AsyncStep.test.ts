import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { defineComponent, h } from 'vue'
import AsyncStep from './AsyncStep.vue'
import mensagensPt from '@/i18n/locales/pt.json'

const i18n = createI18n({
  legacy: false, locale: 'pt', fallbackLocale: 'pt',
  messages: { pt: mensagensPt }, missingWarn: false, fallbackWarn: false,
})

const EtapaOk = defineComponent({ setup: () => () => h('p', 'conteúdo da etapa') })

describe('AsyncStep (carregamento de etapa com rede de segurança)', () => {
  /**
   * O defeito relatado: na última etapa a tela ficava vazia, só com o botão
   * Voltar. Um chunk que falha ao baixar (cache antigo no celular) tem de
   * virar aviso com saída — tentar de novo ou recarregar —, não área vazia.
   */
  it('chunk que falha mostra erro com tentar de novo, e o retry carrega', async () => {
    let tentativas = 0
    const loader = vi.fn(async () => {
      tentativas += 1
      if (tentativas === 1) throw new Error('Failed to fetch dynamically imported module')
      return { default: EtapaOk }
    })
    const wrapper = mount(AsyncStep, { props: { loader }, global: { plugins: [i18n] } })
    await flushPromises()

    const erro = wrapper.get('[data-testid="step-load-error"]')
    expect(erro.text()).toContain('Esta etapa não carregou')
    expect(wrapper.get('[data-testid="step-reload"]').text()).toContain('Recarregar a página')

    await wrapper.get('[data-testid="step-retry"]').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('conteúdo da etapa')
    expect(wrapper.find('[data-testid="step-load-error"]').exists()).toBe(false)
  })

  it('mostra carregando enquanto a etapa não chega', async () => {
    const loader = () => new Promise<{ default: typeof EtapaOk }>(() => {})
    const wrapper = mount(AsyncStep, { props: { loader }, global: { plugins: [i18n] } })
    await flushPromises()
    expect(wrapper.get('[data-testid="step-loading"]').text()).toContain('Carregando esta etapa')
  })

  /**
   * Erro de runtime dentro da etapa (ex.: personagem salvo antigo sem um
   * campo que o resumo lia) também vira o painel de erro, não tela vazia.
   */
  it('erro ao renderizar a etapa mostra o mesmo painel com retry', async () => {
    const EtapaQuebrada = defineComponent({
      setup() { throw new TypeError("Cannot read properties of undefined (reading 'dex')") },
    })
    const loader = async () => ({ default: EtapaQuebrada })
    const wrapper = mount(AsyncStep, { props: { loader }, global: { plugins: [i18n] } })
    await flushPromises()
    expect(wrapper.get('[data-testid="step-load-error"]').text()).toContain('Esta etapa não carregou')
    expect(wrapper.find('[data-testid="step-retry"]').exists()).toBe(true)
  })
})
