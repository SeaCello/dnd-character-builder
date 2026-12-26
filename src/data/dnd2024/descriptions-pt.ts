// Descrições em português (PT-BR) das opções de D&D 2024 — SRD 5.2.1
// (CC-BY-4.0), resumidas fielmente para a interface, com a terminologia do
// SRD 5.1 em PT-BR (truque, espaço de magia, descanso longo, bônus de
// proficiência, teste de resistência...). Só conteúdo do SRD: 9 espécies e
// suas linhagens, 12 classes e 1 subclasse de cada, 4 antecedentes e os
// talentos do SRD.
//
// A chave é o `id` da opção nos dados (`races.ts`, `classes.ts`,
// `backgrounds.ts`, `feats.ts`). Os ids não colidem entre categorias, então
// um único Record plano resolve espécie, linhagem, classe, subclasse,
// antecedente e talento. Nas linhagens com magia, o nome da magia em inglês
// vai entre parênteses depois do nome em português, para quem confere a
// ficha contra o livro em inglês.
//
// Este módulo ainda não está ligado à interface: quem integra decide onde
// `getDescriptionPt` entra (e o que fazer quando ele devolve `undefined`).

export const dnd2024DescriptionsPt: Record<string, string> = {
  // --- Espécies ---
  dragonborn:
    'Sua linhagem vem de um ancestral dragão. O tipo de dragão define o tipo de dano da sua Arma de Sopro e o dano ao qual você tem resistência; no 5º nível, você também ganha voo temporário com asas espectrais.',
  dwarf:
    'Anões são um povo resistente, à vontade na pedra: visão no escuro de 36 metros, resistência a dano de veneno, +1 ponto de vida por nível e percepção sísmica ao tocar pedra.',
  elf: 'Elfos pertencem a uma linhagem que concede habilidades sobrenaturais e magias nos níveis 3 e 5. Também têm vantagem em testes de resistência para evitar ou encerrar a condição Enfeitiçado, proficiência em uma perícia entre Intuição, Percepção e Sobrevivência, e completam um descanso longo em 4 horas de transe.',
  gnome:
    'Gnomos são um povo pequeno com talento para magia. Sua astúcia protege a mente, com vantagem em testes de resistência de Inteligência, Sabedoria e Carisma, e a linhagem decide se essa magia fala com animais ou com mecanismos.',
  goliath:
    'Golias descendem de gigantes, e cada um escolhe qual linhagem de gigante corre em seu sangue, ganhando um dom sobrenatural. Seu porte carrega muito mais do que o tamanho sugere, e no 5º nível podem assumir tamanho Grande temporariamente.',
  halfling:
    'Halflings são alegres e difíceis de encurralar: a Sorte permite rolar de novo um 1 no d20 de um teste, e sua agilidade permite passar pelo espaço de criaturas maiores e se esconder atrás delas.',
  human:
    'Humanos tiram sua vantagem da adaptabilidade, não de poder inato: um talento de origem extra, uma perícia à escolha e Inspiração Heroica renovada a cada descanso longo.',
  orc: 'Orcs são implacáveis: a Descarga de Adrenalina permite usar a ação Disparar como ação bônus ganhando pontos de vida temporários, a visão no escuro alcança 36 metros e a Resistência Implacável os mantém de pé com 1 ponto de vida uma vez por descanso longo.',
  tiefling:
    'Tiferinos carregam um legado ínfero. Qual dos três legados corre neles define sua resistência, seu truque e as magias dos níveis 3 e 5; todos também conhecem o truque Taumaturgia (Thaumaturgy).',

  // --- Linhagens de draconato (ancestralidade dracônica) ---
  black:
    'Ancestralidade de dragão negro: sua Arma de Sopro causa dano de ácido, e você tem resistência a dano de ácido.',
  blue: 'Ancestralidade de dragão azul: sua Arma de Sopro causa dano elétrico, e você tem resistência a dano elétrico.',
  brass:
    'Ancestralidade de dragão de latão: sua Arma de Sopro causa dano de fogo, e você tem resistência a dano de fogo.',
  bronze:
    'Ancestralidade de dragão de bronze: sua Arma de Sopro causa dano elétrico, e você tem resistência a dano elétrico.',
  copper:
    'Ancestralidade de dragão de cobre: sua Arma de Sopro causa dano de ácido, e você tem resistência a dano de ácido.',
  gold: 'Ancestralidade de dragão dourado: sua Arma de Sopro causa dano de fogo, e você tem resistência a dano de fogo.',
  green:
    'Ancestralidade de dragão verde: sua Arma de Sopro causa dano de veneno, e você tem resistência a dano de veneno.',
  red: 'Ancestralidade de dragão vermelho: sua Arma de Sopro causa dano de fogo, e você tem resistência a dano de fogo.',
  silver:
    'Ancestralidade de dragão prateado: sua Arma de Sopro causa dano de frio, e você tem resistência a dano de frio.',
  white:
    'Ancestralidade de dragão branco: sua Arma de Sopro causa dano de frio, e você tem resistência a dano de frio.',

  // --- Linhagens élficas ---
  drow: 'Seu alcance de visão no escuro aumenta para 36 metros, e você conhece o truque Luzes Dançantes (Dancing Lights). No nível 3 você sempre tem Fogo das Fadas (Faerie Fire) preparada, e no nível 5 Escuridão (Darkness); cada uma pode ser conjurada uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar a linhagem).',
  'high-elf':
    'Você conhece o truque Prestidigitação (Prestidigitation), que pode trocar por outro truque de mago sempre que terminar um descanso longo. No nível 3 você sempre tem Detectar Magia (Detect Magic) preparada, e no nível 5 Passo Nebuloso (Misty Step); cada uma pode ser conjurada uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar a linhagem).',
  'wood-elf':
    'Seu deslocamento aumenta para 10,5 metros, e você conhece o truque Druidismo (Druidcraft). No nível 3 você sempre tem Passos Longos (Longstrider) preparada, e no nível 5 Passos sem Pegadas (Pass without Trace); cada uma pode ser conjurada uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar a linhagem).',

  // --- Linhagens gnômicas ---
  'forest-gnome':
    'Você conhece o truque Ilusão Menor (Minor Illusion) e sempre tem Falar com Animais (Speak with Animals) preparada. Você pode conjurar Falar com Animais sem espaço de magia um número de vezes igual ao seu bônus de proficiência por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar a linhagem).',
  'rock-gnome':
    'Você conhece os truques Consertar (Mending) e Prestidigitação (Prestidigitation). Você também pode gastar 10 minutos conjurando Prestidigitação para criar um dispositivo mecânico Miúdo (CA 5, 1 ponto de vida), como um brinquedo, acendedor ou caixinha de música, que produz um efeito escolhido de Prestidigitação ao ser ativado; você pode ter até três dispositivos desses ao mesmo tempo, e cada um se desmonta após 8 horas. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar a linhagem).',

  // --- Linhagens de golias (ancestralidade gigante) ---
  'clouds-jaunt':
    'Ancestralidade de gigante das nuvens. Como ação bônus, você se teleporta magicamente até 9 metros para um espaço desocupado que possa ver. Você pode usar esse benefício um número de vezes igual ao seu bônus de proficiência, recuperando todos os usos ao terminar um descanso longo.',
  'fires-burn':
    'Ancestralidade de gigante do fogo. Ao atingir um alvo com uma jogada de ataque e causar dano a ele, você também pode causar 1d10 de dano de fogo a esse alvo. Você pode usar esse benefício um número de vezes igual ao seu bônus de proficiência, recuperando todos os usos ao terminar um descanso longo.',
  'frosts-chill':
    'Ancestralidade de gigante do gelo. Ao atingir um alvo com uma jogada de ataque e causar dano a ele, você também pode causar 1d6 de dano de frio a esse alvo e reduzir o deslocamento dele em 3 metros até o início do seu próximo turno. Você pode usar esse benefício um número de vezes igual ao seu bônus de proficiência, recuperando todos os usos ao terminar um descanso longo.',
  'hills-tumble':
    'Ancestralidade de gigante das colinas. Ao atingir uma criatura Grande ou menor com uma jogada de ataque e causar dano a ela, você pode deixá-la com a condição Caído. Você pode usar esse benefício um número de vezes igual ao seu bônus de proficiência, recuperando todos os usos ao terminar um descanso longo.',
  'stones-endurance':
    'Ancestralidade de gigante da pedra. Ao sofrer dano, você pode usar sua reação para rolar 1d12, somar seu modificador de Constituição e reduzir o dano por esse total. Você pode usar esse benefício um número de vezes igual ao seu bônus de proficiência, recuperando todos os usos ao terminar um descanso longo.',
  'storms-thunder':
    'Ancestralidade de gigante da tempestade. Ao sofrer dano de uma criatura a até 18 metros de você, você pode usar sua reação para causar 1d8 de dano trovejante a essa criatura. Você pode usar esse benefício um número de vezes igual ao seu bônus de proficiência, recuperando todos os usos ao terminar um descanso longo.',

  // --- Legados ínferos do tiferino ---
  abyssal:
    'Legado abissal. Você tem resistência a dano de veneno e conhece o truque Rajada de Veneno (Poison Spray); como todo tiferino, também conhece Taumaturgia (Thaumaturgy). No nível 3 você sempre tem Raio de Doença (Ray of Sickness) preparada, e no nível 5 Imobilizar Pessoa (Hold Person); cada uma pode ser conjurada uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar o legado).',
  chthonic:
    'Legado ctônico. Você tem resistência a dano necrótico e conhece o truque Toque Frio (Chill Touch); como todo tiferino, também conhece Taumaturgia (Thaumaturgy). No nível 3 você sempre tem Vida Falsa (False Life) preparada, e no nível 5 Raio de Enfraquecimento (Ray of Enfeeblement); cada uma pode ser conjurada uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar o legado).',
  infernal:
    'Legado infernal. Você tem resistência a dano de fogo e conhece o truque Raio de Fogo (Fire Bolt); como todo tiferino, também conhece Taumaturgia (Thaumaturgy). No nível 3 você sempre tem Repreensão Infernal (Hellish Rebuke) preparada, e no nível 5 Escuridão (Darkness); cada uma pode ser conjurada uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é seu atributo de conjuração para essas magias (escolha ao selecionar o legado).',

  // --- Classes ---
  barbarian:
    'Bárbaros são definidos pela Fúria, um poder primal que concede força e resistência extraordinárias. Em 2024, a Fúria dura até o fim do seu próximo turno e precisa ser mantida lutando.',
  bard: 'Bardos tecem magia com palavras e música, inspirando aliados com um dado que podem somar às suas jogadas e, com Segredos Mágicos, preparando também magias de clérigo, druida e mago.',
  cleric:
    'Clérigos canalizam poder divino, escolhendo no 1º nível se sua Ordem Divina os torna protetores de armadura ou taumaturgos de maior conhecimento.',
  druid:
    'Druidas extraem magia primal da natureza, assumindo forma de feras com Forma Selvagem e escolhendo uma Ordem Primal no 1º nível.',
  fighter:
    'Guerreiros são mestres de armas e armaduras, com mais ataques do que qualquer outra classe, uma ação extra quando importa (Surto de Ação) e recursos táticos em todos os patamares.',
  monk: 'Monges canalizam Pontos de Foco — o sucessor do ki em 2024 — em rajadas de golpes desarmados, ataques desviados e golpes atordoantes.',
  paladin:
    'Paladinos se ligam a um juramento e o sustentam com magia divina desde o 1º nível, curando com o toque e protegendo aliados com sua aura.',
  ranger:
    'Patrulheiros são caçadores e desbravadores que conjuram magias desde o 1º nível e sempre têm Marca do Caçador (Hunter\u2019s Mark) preparada graças a Inimigo Favorito.',
  rogue:
    'Ladinos atingem onde dói com Ataque Furtivo e, a partir do 5º nível, gastam dados do Ataque Furtivo em Golpe Ardiloso para envenenar, derrubar ou recuar.',
  sorcerer:
    'Feiticeiros carregam magia inata no sangue, moldando magias com Metamagia e, a partir do 2º nível, gastando Pontos de Feitiçaria para alimentá-las.',
  warlock:
    'Bruxos fazem um pacto com um patrono sobrenatural em troca de espaços de Magia de Pacto que retornam em descanso curto, moldados por Invocações Místicas.',
  wizard:
    'Magos estudam magia a partir de um grimório e preparam magias dele, com Adepto de Ritual e Estudioso os distinguindo desde o 1º nível.',

  // --- Subclasses (a do SRD de cada classe, escolhida no nível 3) ---
  'path-of-the-berserker':
    'Canalize a Fúria em fúria violenta. Bárbaros do Caminho do Berserker dirigem sua Fúria sobretudo à violência, deleitando-se no caos da batalha enquanto ela os domina e fortalece.',
  'college-of-lore':
    'Explore as profundezas do conhecimento mágico. Bardos do Colégio do Conhecimento coletam magias e segredos de tomos, ritos e contos populares, reunindo-se em bibliotecas e festivais para expor corrupção e ridicularizar figuras de autoridade.',
  'life-domain':
    'Alivie os males do mundo. O Domínio da Vida se concentra na energia positiva que sustenta toda a vida, e seus clérigos são mestres da cura, ligados a divindades da agricultura, da cura, do lar e da comunidade.',
  'circle-of-the-land':
    'Celebre a ligação com o mundo natural. O Círculo da Terra reúne místicos e sábios que guardam conhecimentos e ritos antigos, sussurrando segredos primais em druídico; suas magias de círculo mudam conforme a terra escolhida a cada descanso longo.',
  champion:
    'Busque a excelência física em combate. O Campeão combina treinamento rigoroso com excelência física para desferir golpes devastadores, resistir ao perigo e alcançar a glória.',
  'warrior-of-the-open-hand':
    'Domine técnicas de combate desarmado. Guerreiros da Mão Aberta aprendem a empurrar e derrubar oponentes e a manipular a própria energia para se proteger de danos.',
  'oath-of-devotion':
    'Defenda os ideais de justiça e ordem. Este juramento liga paladinos aos mais altos padrões de conduta: manter a palavra, proteger os fracos e agir com honra como exemplo.',
  hunter:
    'Proteja a natureza e as pessoas da destruição. Você persegue presas nas terras selvagens e além, usando suas habilidades de Caçador para proteger natureza e pessoas de forças que as destruiriam.',
  thief:
    'Cace tesouros como um aventureiro clássico. Mistura de arrombador, caçador de tesouros e explorador, você ganha agilidade, furtividade e o máximo proveito de itens mágicos encontrados.',
  'draconic-sorcery':
    'Respire a magia dos dragões. Sua magia inata vem do dom de um dragão — herdada de um ancestral, absorvida de um lugar infundido de poder dracônico ou de um tesouro de um covil.',
  'fiend-patron':
    'Faça um acordo com os Planos Inferiores. Seu pacto se liga a um senhor demônio, arquidiabo ou outro ínfero poderoso, cujos objetivos são malignos; seu caminho é definido por quanto você resiste a eles.',
  evoker:
    'Crie efeitos elementais explosivos. Seus estudos se concentram em magias de frio cortante, chamas crepitantes, trovões retumbantes, relâmpagos e ácido borbulhante.',

  // --- Antecedentes ---
  acolyte:
    'Você se dedicou ao serviço em um templo, aprendendo ritos sagrados e oferecendo sacrifícios ao deus ou aos deuses que adora. Concede o talento de origem Iniciado em Magia (Clérigo) e proficiência em Intuição e Religião.',
  criminal:
    'Você aprendeu a ganhar a vida batendo carteiras e arrombando fechaduras, na companhia de quem fazia o mesmo. Concede o talento de origem Alerta, proficiência em Prestidigitação e Furtividade e com ferramentas de ladrão.',
  sage: 'Você passou os anos de formação viajando entre mansões e mosteiros, pesquisando para um mago, sábio ou bibliotecário e lendo cada livro ao alcance. Concede o talento de origem Iniciado em Magia (Mago) e proficiência em Arcanismo e História.',
  soldier:
    'Você começou a treinar para a guerra ao atingir a idade adulta e carrega as cicatrizes que provam isso, seja como saqueador, miliciano ou soldado de um exército regular. Concede o talento de origem Atacante Selvagem e proficiência em Atletismo e Intimidação.',

  // --- Talentos de origem ---
  alert:
    'Você soma seu bônus de proficiência às jogadas de iniciativa e, logo após rolar a iniciativa, pode trocá-la com a de um aliado voluntário no mesmo combate, desde que nenhum dos dois esteja Incapacitado.',
  'magic-initiate':
    'Aprenda dois truques e uma magia de 1º nível da mesma lista — clérigo, druida ou mago —, sempre preparada e conjurável uma vez sem espaço de magia por descanso longo, ou com espaços que você tiver. Inteligência, Sabedoria ou Carisma é o atributo de conjuração, escolhido ao selecionar o talento; ao subir de nível você pode trocar uma dessas magias, e o talento pode ser escolhido de novo com outra lista.',
  'savage-attacker':
    'Uma vez por turno, ao atingir um alvo com uma arma, você pode rolar os dados de dano da arma duas vezes e usar qualquer um dos resultados.',
  skilled:
    'Você ganha proficiência em qualquer combinação de três perícias ou ferramentas à sua escolha. Pode ser escolhido mais de uma vez.',

  // --- Talentos gerais ---
  'ability-score-improvement':
    'Aumente um atributo à sua escolha em 2, ou dois atributos em 1 cada, sem passar de 20. Pode ser escolhido mais de uma vez.',
  grappler:
    'Aumente Força ou Destreza em 1 (máximo 20). Ao atingir com um golpe desarmado como parte da ação Atacar, você pode causar dano e agarrar ao mesmo tempo, uma vez por turno; você tem vantagem em jogadas de ataque contra uma criatura agarrada por você e não gasta deslocamento extra para movê-la se ela for do seu tamanho ou menor.',

  // --- Talentos de estilo de luta ---
  archery:
    'Você ganha +2 de bônus nas jogadas de ataque que faz com armas à distância.',
  defense:
    'Enquanto usa armadura leve, média ou pesada, você ganha +1 de bônus na Classe de Armadura.',
  'great-weapon-fighting':
    'Ao rolar o dano de um ataque com uma arma corpo a corpo empunhada com as duas mãos, trate qualquer 1 ou 2 em um dado de dano como 3; a arma precisa ter a propriedade Duas Mãos ou Versátil.',
  'two-weapon-fighting':
    'Ao fazer o ataque extra por usar uma arma com a propriedade Leve, você pode somar seu modificador de atributo ao dano desse ataque, se já não estiver somando.',

  // --- Dons épicos ---
  'boon-of-combat-prowess':
    'Aumente um atributo à sua escolha em 1 (máximo 30). Quando errar uma jogada de ataque, você pode acertar em vez disso, uma vez até o início do seu próximo turno.',
  'boon-of-dimensional-travel':
    'Aumente um atributo à sua escolha em 1 (máximo 30). Logo após usar a ação Atacar ou a ação Magia, você pode se teleportar até 9 metros para um espaço desocupado que possa ver.',
  'boon-of-fate':
    'Aumente um atributo à sua escolha em 1 (máximo 30). Quando você ou outra criatura a até 18 metros tiver sucesso ou falhar em um teste de d20, role 2d4 e aplique o total como bônus ou penalidade à jogada; uma vez até rolar iniciativa ou terminar um descanso curto ou longo.',
  'boon-of-irresistible-offense':
    'Aumente Força ou Destreza em 1 (máximo 30). Seu dano de concussão, perfurante e cortante sempre ignora resistência, e ao rolar 20 no d20 de uma jogada de ataque você causa dano extra igual ao atributo aumentado, do mesmo tipo do ataque.',
  'boon-of-spell-recall':
    'Aumente Inteligência, Sabedoria ou Carisma em 1 (máximo 30). Ao conjurar uma magia com um espaço de 1º a 4º nível, role 1d4; se o número rolado for o nível do espaço, ele não é gasto.',
  'boon-of-the-night-spirit':
    'Aumente um atributo à sua escolha em 1 (máximo 30). Em luz baixa ou escuridão, você pode ficar Invisível como ação bônus — a condição termina logo após sua próxima ação, ação bônus ou reação — e tem resistência a todo dano, exceto psíquico e radiante.',
  'boon-of-truesight':
    'Aumente um atributo à sua escolha em 1 (máximo 30) e ganhe visão verdadeira com alcance de 18 metros.',
}

/** Descrição em PT-BR da opção com esse `id`, ou `undefined` se não houver. */
export function getDescriptionPt(id: string): string | undefined {
  return dnd2024DescriptionsPt[id]
}
