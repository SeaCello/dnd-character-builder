// Condizioni di D&D 2024 — System Reference Document 5.2.1, traduzione
// italiana, Wizards of the Coast, CC-BY-4.0.
//
// FILE GENERATO da `scripts/import-conditions.mjs`. Non modificarlo a mano:
// rigeneralo. Fonte: dnd-companion, `data/rules/2024.json`
// (generato il 2026-08-23T13:49:45+02:00, commit e70c710).
//
// Os campos `namePt`/`descriptionPt` são acréscimo deste fork: resumo fiel
// em português do SRD 5.2.1, com a terminologia do SRD 5.1 PT-BR. Não vêm
// da fonte gerada acima — regenerar o arquivo os apagaria.
//
// Tutte e quindici hanno il testo. «Incapacitato» lo ha sbagliato — la
// traduzione italiana apre parlando di «paralizzato» — ed è riportato lo
// stesso, verbatim: non si corregge una fonte, la si cita e la si annota.
// L'avvertenza sta in `note`, che l'interfaccia tiene visibilmente staccata
// dal testo dell'SRD.

import type { Condition } from '../dnd5e/conditions'

export const dnd2024Conditions: readonly Condition[] = [
  {
    id: 'blinded',
    name: 'Blinded',
    nameIt: 'Accecato',
    namePt: 'Cego',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "accecato", subisce i seguenti effetti: Non è in grado di vedere. Il personaggio non è in grado di vedere e fallisce automaticamente qualsiasi prova di caratteristica che richieda l\'uso della vista. Influenza sugli attacchi. I tiri per colpire contro il personaggio dispongono di vantaggio, mentre i suoi tiri per colpire subiscono svantaggio.',
    descriptionPt: 'Quando você tem a condição cego, sofre os seguintes efeitos: Não pode ver. Você não pode ver e falha automaticamente em qualquer teste de atributo que exija visão. Efeito sobre ataques. Jogadas de ataque contra você têm vantagem, e suas jogadas de ataque têm desvantagem.',
  },
  {
    id: 'charmed',
    name: 'Charmed',
    nameIt: 'Affascinato',
    namePt: 'Enfeitiçado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "affascinato", subisce i seguenti effetti: Non può attaccare chi lo ha affascinato. Il personaggio non può attaccare chi lo ha affascinato né bersagliarlo con abilità o effetti magici dannosi. Vantaggio sociale. Chi ha affascinato il personaggio dispone di vantaggio a qualsiasi prova di caratteristica effettuata per interagire socialmente con il personaggio.',
    descriptionPt: 'Quando você tem a condição enfeitiçado, sofre os seguintes efeitos: Não pode atacar quem enfeitiçou você. Você não pode atacar quem enfeitiçou você nem usar habilidades ou efeitos mágicos prejudiciais contra essa criatura. Vantagem social. Quem enfeitiçou você tem vantagem em qualquer teste de atributo para interagir socialmente com você.',
  },
  {
    id: 'deafened',
    name: 'Deafened',
    nameIt: 'Assordato',
    namePt: 'Surdo',
    descriptionIt: 'Quando il personaggio ha la condizione "assordato", subisce il seguente effetto: Non è in grado di sentire. Il personaggio non è in grado di sentire e fallisce automaticamente qualsiasi prova di caratteristica che richieda l\'uso dell\'udito.',
    descriptionPt: 'Quando você tem a condição surdo, sofre o seguinte efeito: Não pode ouvir. Você não pode ouvir e falha automaticamente em qualquer teste de atributo que exija audição.',
  },
  {
    id: 'exhaustion',
    name: 'Exhaustion',
    nameIt: 'Indebolimento',
    namePt: 'Exaustão',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "indebolimento", subisce i seguenti effetti: Livelli di indebolimento. Questa condizione è cumulativa. Ogni volta che il personaggio la riceve, ottiene 1 livello di indebolimento. Il personaggio muore se il suo livello di indebolimento è pari a 6. Influenza sulle prove con d20. Quando effettui una prova con d20, il risultato ottenuto è ridotto del doppio del livello di indebolimento del personaggio. Velocità ridotta. La velocità del personaggio è ridotta di una quantità di metri pari a 1,5 × il suo livello di indebolimento. Rimozione dei livelli di indebolimento. Terminando un riposo lungo, il personaggio perde 1 livello di indebolimento. Quando l\'indebolimento raggiunge il livello 0, la condizione termina.',
    descriptionPt: 'Quando você tem a condição exaustão, sofre os seguintes efeitos: Níveis de exaustão. Esta condição é cumulativa. Cada vez que você a recebe, ganha 1 nível de exaustão. Você morre se seu nível de exaustão chegar a 6. Efeito sobre testes de d20. Quando você faz um teste de d20, o resultado é reduzido em duas vezes seu nível de exaustão. Deslocamento reduzido. Seu deslocamento é reduzido em 1,5 metro multiplicado pelo seu nível de exaustão. Remoção dos níveis de exaustão. Ao terminar um descanso longo, você perde 1 nível de exaustão. Quando a exaustão chega ao nível 0, a condição termina.',
  },
  {
    id: 'frightened',
    name: 'Frightened',
    nameIt: 'Spaventato',
    namePt: 'Assustado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "spaventato", subisce i seguenti effetti: Influenza sulle prove di caratteristica e sugli attacchi. Il personaggio subisce svantaggio alle prove di caratteristica e ai tiri per colpire finché la fonte della sua paura è nel suo campo visivo. Non è in grado di avvicinarsi. Il personaggio non è in grado di avvicinarsi volontariamente alla fonte della sua paura.',
    descriptionPt: 'Quando você tem a condição assustado, sofre os seguintes efeitos: Efeito sobre testes de atributo e ataques. Você tem desvantagem em testes de atributo e jogadas de ataque enquanto a fonte do seu medo estiver em sua linha de visão. Não pode se aproximar. Você não pode se aproximar voluntariamente da fonte do seu medo.',
  },
  {
    id: 'grappled',
    name: 'Grappled',
    nameIt: 'Afferrato',
    namePt: 'Agarrado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "afferrato", subisce i seguenti effetti: Velocità 0. La velocità del personaggio è pari a 0 e non può aumentare. Influenza sugli attacchi. Il personaggio subisce svantaggio ai tiri per colpire contro qualsiasi bersaglio che non sia chi lo ha afferrato. Movibile. Chi ha afferrato il personaggio, muovendosi, può trascinarlo o spostarlo, ma ogni 30 centimetri di movimento costano 30 centimetri extra, a meno che il personaggio non sia Minuscolo o più piccolo di due taglie o più rispetto a chi lo ha afferrato.',
    descriptionPt: 'Quando você tem a condição agarrado, sofre os seguintes efeitos: Deslocamento 0. Seu deslocamento é 0 e não pode aumentar. Efeito sobre ataques. Você tem desvantagem em jogadas de ataque contra qualquer alvo que não seja quem agarrou você. Pode ser movido. Quem agarrou você pode, ao se mover, arrastar ou carregar você, mas cada 30 centímetros de movimento custa 30 centímetros extras, a menos que você seja Miúdo ou pelo menos duas categorias de tamanho menor do que quem agarrou você.',
  },
  {
    id: 'incapacitated',
    name: 'Incapacitated',
    nameIt: 'Incapacitato',
    namePt: 'Incapacitado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "paralizzato", subisce i seguenti effetti: Inattività. Il personaggio non è in grado di effettuare azioni, azioni bonus o reazioni. Nessuna concentrazione. La concentrazione del personaggio è interrotta. Senza parole. Il personaggio non è in grado di parlare. Sorpresa. Se il personaggio è incapacitato quando tira per l\'iniziativa, subisce svantaggio al tiro.',
    descriptionPt: 'Quando você tem a condição incapacitado, sofre os seguintes efeitos: Inatividade. Você não pode realizar ações, ações bônus nem reações. Sem concentração. Sua concentração é interrompida. Sem fala. Você não pode falar. Surpresa. Se você estiver incapacitado ao rolar iniciativa, tem desvantagem na rolagem.',
    note: 'L’edizione italiana dell’SRD 5.2.1 apre questa voce con «ha la condizione "paralizzato"»: è un errore di traduzione, nell’originale la condizione è «incapacitated». Il testo qui sopra resta quello pubblicato, parola per parola; questa nota è dell’app, non della fonte.',
  },
  {
    id: 'invisible',
    name: 'Invisible',
    nameIt: 'Invisibile',
    namePt: 'Invisível',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "invisibile", subisce i seguenti effetti: Sorpresa. Se il personaggio è invisibile quando tira per l\'iniziativa, dispone di vantaggio al tiro. Occultamento. Il personaggio non è influenzato da alcun effetto che richieda la vista del bersaglio, a meno che il creatore dell\'effetto non riesca in qualche modo a vederlo. Anche l\'equipaggiamento che il personaggio indossa o trasporta è occultato. Influenza sugli attacchi. I tiri per colpire contro il personaggio subiscono svantaggio, mentre i suoi tiri per colpire dispongono di vantaggio. Se una creatura è in grado di vederlo, il personaggio non ottiene questo beneficio in relazione a quella creatura.',
    descriptionPt: 'Quando você tem a condição invisível, sofre os seguintes efeitos: Surpresa. Se você estiver invisível ao rolar iniciativa, tem vantagem na rolagem. Ocultação. Você não é afetado por nenhum efeito que exija que o alvo seja visto, a menos que quem criou o efeito consiga ver você de alguma forma. Qualquer equipamento que você vista ou carregue também fica oculto. Efeito sobre ataques. Jogadas de ataque contra você têm desvantagem, e suas jogadas de ataque têm vantagem. Se uma criatura puder ver você, você não recebe esse benefício em relação a essa criatura.',
  },
  {
    id: 'paralyzed',
    name: 'Paralyzed',
    nameIt: 'Paralizzato',
    namePt: 'Paralisado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "paralizzato", subisce i seguenti effetti: Incapacitato. Il personaggio ha la condizione "incapacitato". Velocità 0. La velocità del personaggio è pari a 0 e non può aumentare. Influenza sui tiri salvezza. Il personaggio fallisce automaticamente i tiri salvezza su Forza e Destrezza. Influenza sugli attacchi. I tiri per colpire contro il personaggio dispongono di vantaggio. Colpi critici automatici. Ogni tiro per colpire che colpisce il personaggio è un colpo critico se l\'attaccante si trova entro 1,5 metri dal personaggio.',
    descriptionPt: 'Quando você tem a condição paralisado, sofre os seguintes efeitos: Incapacitado. Você tem a condição incapacitado. Deslocamento 0. Seu deslocamento é 0 e não pode aumentar. Efeito sobre testes de resistência. Você falha automaticamente em testes de resistência de Força e Destreza. Efeito sobre ataques. Jogadas de ataque contra você têm vantagem. Acertos críticos automáticos. Qualquer jogada de ataque que acerte você é um acerto crítico se o atacante estiver a até 1,5 metro de você.',
  },
  {
    id: 'petrified',
    name: 'Petrified',
    nameIt: 'Pietrificato',
    namePt: 'Petrificado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "pietrificato", subisce i seguenti effetti: Trasformazione in sostanza inanimata. Il personaggio viene trasformato, insieme a tutti gli oggetti non magici che indossa e trasporta, in una sostanza solida inanimata (solitamente in pietra). Il personaggio cessa di invecchiare e il suo peso viene decuplicato. Incapacitato. Il personaggio ha la condizione "incapacitato". Velocità 0. La velocità del personaggio è pari a 0 e non può aumentare. Influenza sugli attacchi. I tiri per colpire contro il personaggio dispongono di vantaggio. Influenza sui tiri salvezza. Il personaggio fallisce automaticamente i tiri salvezza su Forza e Destrezza. Resistenza ai danni. Il personaggio è resistente a tutti i danni. Immunità ai veleni. Il personaggio è immune alla condizione "avvelenato".',
    descriptionPt: 'Quando você tem a condição petrificado, sofre os seguintes efeitos: Transformação em substância inanimada. Você é transformado, junto com todos os objetos não mágicos que veste e carrega, em uma substância sólida inanimada (normalmente pedra). Você para de envelhecer e seu peso é multiplicado por dez. Incapacitado. Você tem a condição incapacitado. Deslocamento 0. Seu deslocamento é 0 e não pode aumentar. Efeito sobre ataques. Jogadas de ataque contra você têm vantagem. Efeito sobre testes de resistência. Você falha automaticamente em testes de resistência de Força e Destreza. Resistência a dano. Você tem resistência a todos os tipos de dano. Imunidade a veneno. Você é imune à condição envenenado.',
  },
  {
    id: 'poisoned',
    name: 'Poisoned',
    nameIt: 'Avvelenato',
    namePt: 'Envenenado',
    descriptionIt: 'Quando il personaggio ha la condizione "avvelenato", subisce il seguente effetto: Influenza sulle prove di caratteristica e sugli attacchi. Il personaggio subisce svantaggio ai tiri per colpire e alle prove di caratteristica.',
    descriptionPt: 'Quando você tem a condição envenenado, sofre o seguinte efeito: Efeito sobre testes de atributo e ataques. Você tem desvantagem em jogadas de ataque e testes de atributo.',
  },
  {
    id: 'prone',
    name: 'Prone',
    nameIt: 'Prono',
    namePt: 'Caído',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "prono", subisce i seguenti effetti: Movimento limitato. Le uniche possibilità di movimento del personaggio sono strisciare o spendere una quantità di movimento pari alla metà della sua velocità (arrotondata per difetto) per rialzarsi e, quindi, porre fine alla condizione. Se la sua velocità è pari a 0, il personaggio non può rialzarsi. Influenza sugli attacchi. Il personaggio subisce svantaggio ai tiri per colpire. Un tiro per colpire contro il personaggio dispone di vantaggio se l\'attaccante si trova entro 1,5 metri dal personaggio. Altrimenti, il tiro per colpire subisce svantaggio.',
    descriptionPt: 'Quando você tem a condição caído, sofre os seguintes efeitos: Movimento limitado. Suas únicas opções de movimento são rastejar ou gastar uma quantidade de movimento igual à metade do seu deslocamento (arredondada para baixo) para se levantar e, assim, encerrar a condição. Se seu deslocamento for 0, você não pode se levantar. Efeito sobre ataques. Você tem desvantagem em jogadas de ataque. Uma jogada de ataque contra você tem vantagem se o atacante estiver a até 1,5 metro de você. Caso contrário, a jogada de ataque tem desvantagem.',
  },
  {
    id: 'restrained',
    name: 'Restrained',
    nameIt: 'Trattenuto',
    namePt: 'Contido',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "trattenuto", subisce i seguenti effetti: Velocità 0. La velocità del personaggio è pari a 0 e non può aumentare. Influenza sugli attacchi. I tiri per colpire contro il personaggio dispongono di vantaggio, mentre i suoi tiri per colpire subiscono svantaggio. Influenza sui tiri salvezza. Il personaggio subisce svantaggio ai tiri salvezza su Destrezza.',
    descriptionPt: 'Quando você tem a condição contido, sofre os seguintes efeitos: Deslocamento 0. Seu deslocamento é 0 e não pode aumentar. Efeito sobre ataques. Jogadas de ataque contra você têm vantagem, e suas jogadas de ataque têm desvantagem. Efeito sobre testes de resistência. Você tem desvantagem em testes de resistência de Destreza.',
  },
  {
    id: 'stunned',
    name: 'Stunned',
    nameIt: 'Stordito',
    namePt: 'Atordoado',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "stordito", subisce i seguenti effetti: Incapacitato. Il personaggio ha la condizione "incapacitato". Influenza sui tiri salvezza. Il personaggio fallisce automaticamente i tiri salvezza su Forza e Destrezza. Influenza sugli attacchi. I tiri per colpire contro il personaggio dispongono di vantaggio.',
    descriptionPt: 'Quando você tem a condição atordoado, sofre os seguintes efeitos: Incapacitado. Você tem a condição incapacitado. Efeito sobre testes de resistência. Você falha automaticamente em testes de resistência de Força e Destreza. Efeito sobre ataques. Jogadas de ataque contra você têm vantagem.',
  },
  {
    id: 'unconscious',
    name: 'Unconscious',
    nameIt: 'Privo di sensi',
    namePt: 'Inconsciente',
    descriptionIt: 'Quando il tuo personaggio ha la condizione "privo di sensi", subisce i seguenti effetti: Inerte. Il personaggio ha le condizioni "incapacitato" e "prono", e lascia cadere qualsiasi cosa stia impugnando. Quando la condizione termina, il personaggio resta prono. Velocità 0. La velocità del personaggio è pari a 0 e non può aumentare. Influenza sugli attacchi. I tiri per colpire contro il personaggio dispongono di vantaggio. Influenza sui tiri salvezza. Il personaggio fallisce automaticamente i tiri salvezza su Forza e Destrezza. Colpi critici automatici. Ogni tiro per colpire che colpisce il personaggio è un colpo critico se l\'attaccante si trova entro 1,5 metri dal personaggio. Ignaro. Il personaggio non è consapevole di ciò che lo circonda.',
    descriptionPt: 'Quando você tem a condição inconsciente, sofre os seguintes efeitos: Inerte. Você tem as condições incapacitado e caído, e solta tudo o que estiver segurando. Quando a condição termina, você continua caído. Deslocamento 0. Seu deslocamento é 0 e não pode aumentar. Efeito sobre ataques. Jogadas de ataque contra você têm vantagem. Efeito sobre testes de resistência. Você falha automaticamente em testes de resistência de Força e Destreza. Acertos críticos automáticos. Qualquer jogada de ataque que acerte você é um acerto crítico se o atacante estiver a até 1,5 metro de você. Alheio. Você não tem consciência do que acontece ao seu redor.',
  },
]
