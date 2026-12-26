<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCharacterStore } from '@/stores/character'
import { getSpells, getSpellSlots, getSpellcastingProfile, getClasses, getMulticlassSpellSlots, ensureSpellData } from '@/data'
import type { SpellcastingMode } from '@/data'
import type { CasterType } from '@/data/dnd5e/classes'
import { useGameTerms } from '@/composables/useGameTerms'
import { ensureSpellTextsIt, getSpellTextIt } from '@/data/spells-it'
import { dnd2024SpellDescriptionsPt, traduzirCampoMagiaPt } from '@/data/dnd2024/spells-pt'
import type { Spell } from '@/data/dnd5e/spells'
import { rollDice } from '@/utils/diceRoller'
import VariantPromo from '@/components/shared/VariantPromo.vue'
import { grantedSpellsFor, eligibleSpellLists } from '@/data/dnd2024/grantedSpells'
import type { GrantedSpell, MagicInitiateChoice } from '@/data/dnd2024/grantedSpells'

const { t, locale } = useI18n()
const characterStore = useCharacterStore()
const gt = useGameTerms()

// Game data is loaded lazily and the getters read non-reactive module state.
// Loading it here and touching `dataReady` inside the derived computeds makes
// the list (re)appear once the async import resolves — even when this step is
// reached directly (reload, editing a saved character) rather than sequentially.
const dataReady = ref(false)
onMounted(async () => {
  await ensureSpellData(characterStore.character.variant)
  dataReady.value = true
  void prefetchTestiIt()
})

// ─── Testo italiano integrale ─────────────────────────────────────────────
// I nomi li traduce già `gt.spell()`; il testo segue la stessa logica di
// locale, ma non può stare nello stesso modulo: sono ~300 KB per edizione.
// Si scarica solo in italiano e solo qui, senza bloccare la lista — quando
// arriva, `testiItReady` fa ricalcolare il riquadro di dettaglio.
const testiItReady = ref(false)

async function prefetchTestiIt() {
  if (locale.value !== 'it') return
  await ensureSpellTextsIt(characterStore.character.variant)
  testiItReady.value = true
}

const allSpells = computed(() => { void dataReady.value; return getSpells(characterStore.character.variant) })
const allClasses = computed(() => { void dataReady.value; return getClasses(characterStore.character.variant) })

const isMulticlass = computed(() => (characterStore.character.classes ?? []).length >= 2)

// For multiclass, check if ANY class is a caster
const granted = computed<GrantedSpell[]>(() => {
  void dataReady.value
  const c = characterStore.character
  return grantedSpellsFor({
    level: c.level, race: c.race, subrace: c.subrace, className: c.className,
    subclass: c.subclass, background: c.background, feat: c.feat,
    classes: c.classes, spellChoices: c.spellChoices,
  })
})
const grantedUnlocked = computed(() => granted.value.filter(g => g.unlocked))
const grantedFuture = computed(() => granted.value.filter(g => !g.unlocked))
const grantedIds = computed(() => new Set(grantedUnlocked.value.map(g => g.spellId).filter(Boolean)))
function spellById(id: string) { return allSpells.value.find(sp => sp.id === id) }
function originLabel(g: GrantedSpell): string {
  const key = { class: 'spells.originClass', subclass: 'spells.originSubclass', species: 'spells.originSpecies', background: 'spells.originBackground', feat: 'spells.originFeat', choice: 'spells.originChoice' }[g.origin]
  return t(key)
}
const choices = computed(() => {
  const c = characterStore.character
  if (!c.spellChoices) c.spellChoices = {}
  return c.spellChoices
})
const needsSpeciesAbility = computed(() => granted.value.some(g => g.origin === 'species'))
const isLandDruid = computed(() => characterStore.character.subclass === 'circle-of-the-land')
const orderOptions = computed(() => {
  const cls = characterStore.character.className
  if (cls === 'cleric') return ['protector', 'thaumaturge']
  if (cls === 'druid') return ['magician', 'warden']
  return []
})
const miInstances = computed(() => {
  const c = characterStore.character
  const out: { source: 'background' | 'versatile'; fixedList?: string }[] = []
  if (c.background === 'acolyte') out.push({ source: 'background', fixedList: 'cleric' })
  if (c.background === 'sage') out.push({ source: 'background', fixedList: 'wizard' })
  if (c.race === 'human' && c.feat === 'magic-initiate') out.push({ source: 'versatile' })
  return out
})
function miChoice(source: 'background' | 'versatile', fixedList?: string): MagicInitiateChoice {
  if (!choices.value.magicInitiate) choices.value.magicInitiate = []
  let found = choices.value.magicInitiate.find(m => m.source === source)
  if (!found) {
    found = { source, list: (fixedList as MagicInitiateChoice['list']) ?? 'wizard', cantrips: [], spell: '', ability: 'wis' }
    choices.value.magicInitiate.push(found)
  }
  if (fixedList) found.list = fixedList as MagicInitiateChoice['list']
  return found
}
function miSpells(list: string, level: number) {
  return allSpells.value.filter(sp => sp.level === level && sp.classes.includes(list))
}
function toggleMiCantrip(source: 'background' | 'versatile', fixedList: string | undefined, id: string) {
  const m = miChoice(source, fixedList)
  const i = m.cantrips.indexOf(id)
  if (i >= 0) m.cantrips.splice(i, 1)
  else if (m.cantrips.length < 2) m.cantrips.push(id)
}
const isLoreBard = computed(() =>
  characterStore.character.subclass === 'college-of-lore' && characterStore.character.level >= 6)
function toggleDiscovery(id: string) {
  if (!choices.value.magicalDiscoveries) choices.value.magicalDiscoveries = []
  const arr = choices.value.magicalDiscoveries
  const i = arr.indexOf(id)
  if (i >= 0) arr.splice(i, 1)
  else if (arr.length < 2) arr.push(id)
}
const discoveryPool = computed(() => allSpells.value.filter(sp =>
  sp.level <= maxSpellLevel.value && ['cleric', 'druid', 'wizard'].some(c => sp.classes.includes(c))))

const isCaster = computed(() => {
  if (isMulticlass.value) {
    return characterStore.character.classes.some(entry => {
      const cls = allClasses.value.find(c => c.id === entry.classId)
      return !!cls?.spellcasting
    })
  }
  return !!characterStore.character.spellcastingAbility || grantedUnlocked.value.length > 0
})

const casterClassEntries = computed(() =>
  characterStore.character.classes.map(entry => {
    const cls = allClasses.value.find(c => c.id === entry.classId)
    return {
      classId: entry.classId,
      level: entry.level,
      // A third-caster chassis only casts through its spellcasting subclass;
      // a plain Fighter or Rogue contributes nothing to the caster level.
      casterType: (cls?.spellcasting?.casterType === 'third' && !entry.subclass
        ? null
        : cls?.spellcasting?.casterType ?? null) as CasterType | null,
    }
  }),
)

// Spell slots: use multiclass calculation when multiclassed
const spellSlots = computed(() => {
  void dataReady.value
  if (isMulticlass.value) return getMulticlassSpellSlots(casterClassEntries.value, characterStore.character.variant).slots
  // Key off spellcastingClass, not className: it is set only when the
  // character genuinely casts, which for Fighter and Rogue means a caster
  // subclass was chosen.
  if (!characterStore.character.spellcastingClass) return {}
  // La variante decide chi lancia: nei dati del 2024 guerriero e ladro non
  // hanno incantesimi, e senza passarla ricevevano gli slot del terzo
  // incantatore del 2014.
  return getSpellSlots(characterStore.character.spellcastingClass, characterStore.character.level, characterStore.character.variant)
})

// Pact magic slots (Warlock in multiclass) — shown separately
const pactSlots = computed(() => {
  void dataReady.value
  if (!isMulticlass.value) return {}
  return getMulticlassSpellSlots(casterClassEntries.value, characterStore.character.variant).pactSlots
})

const hasPactSlots = computed(() => Object.keys(pactSlots.value).length > 0)

/** Total character level (sum of class levels for multiclass). */
const totalLevel = computed(() => {
  const c = characterStore.character
  if ((c.classes ?? []).length >= 2) return c.classes.reduce((s, e) => s + e.level, 0)
  return c.level
})

/** Highest spell level the character can actually cast (drives what's learnable). */
const maxSpellLevel = computed(() => {
  const fromSlots = Object.keys(spellSlots.value).map(Number).filter(l => (spellSlots.value as Record<number, number>)[l]! > 0)
  const fromPact = Object.keys(pactSlots.value).map(Number).filter(l => (pactSlots.value as Record<number, number>)[l]! > 0)
  return Math.max(0, ...fromSlots, ...fromPact)
})

// Profilo di lancio (trucchetti, conosciuti/preparati) di ogni classe che
// lancia, secondo le regole della variante scelta — non del 2014.
// Un solo `void dataReady.value` qui dentro basta per tutte le derivate qui
// sotto: dipendendo da questa computed si ricalcolano da sole quando l'import
// asincrono dei dati arriva. Prima ognuna doveva toccarlo per conto suo.
const casterProfiles = computed(() => {
  void dataReady.value
  const variant = characterStore.character.variant
  const mods = characterStore.abilityModifiers
  const entries = isMulticlass.value
    ? characterStore.character.classes.map(e => ({ classId: e.classId, level: e.level }))
    : [{ classId: characterStore.character.className, level: characterStore.character.level }]
  return entries.map(e => ({ ...e, profile: getSpellcastingProfile(e.classId, e.level, mods, variant) }))
})

// Cantrips: sum from all caster classes for multiclass
const maxCantrips = computed(() => casterProfiles.value.reduce((sum, e) => sum + e.profile.cantrips, 0))

/**
 * Titolo giusto per l'elenco: nel 2024 bardo, stregone, warlock e ranger
 * preparano gli incantesimi invece di conoscerli, e chiamarli «conosciuti»
 * insegnerebbe la regola sbagliata. In multiclasse basta un known-caster
 * perché il totale sia un elenco di conosciuti.
 */
const spellsMode = computed<SpellcastingMode>(() => {
  const casting = casterProfiles.value.filter(e => e.profile.mode !== 'none')
  if (!casting.length) return 'none'
  return casting.every(e => e.profile.mode === 'prepared') ? 'prepared' : 'known'
})

const spellsListLabel = computed(() =>
  spellsMode.value === 'prepared' ? t('spells.preparedSpells') : t('spells.knownSpells'))

// Numero da manuale di incantesimi che la scheda può portare: nel 2014 la
// formula «modificatore + livello», nel 2024 la colonna «Incantesimi
// preparati» della tabella di classe. `null` = il dato non c'è ancora (i dati
// della variante stanno arrivando): meglio non mostrare nessun numero che
// mostrare quello di un'altra edizione.
const rawSpellsCount = computed<number | null>(() => {
  let total = 0
  for (const e of casterProfiles.value) {
    // Un solo addendo ignoto rende ignoto il totale: contarlo come zero
    // stamperebbe un tetto più basso del vero.
    if (e.profile.spellsCount === null) return null
    total += e.profile.spellsCount
  }
  return total
})

// Effective limit of spells known. An explicit override (roll / manual / auto)
// wins over the class default. Deliberately NOT tied to spell slots.
const maxSpellsKnown = computed<number | null>(() => {
  const lim = characterStore.character.spellsKnownLimit ?? 0
  return lim > 0 ? lim : rawSpellsCount.value
})

// Senza un tetto noto non si può dire «hai finito»: la selezione resta libera
// finché non arriva un numero (dal manuale o dal tiro qui accanto).
const spellsFull = computed(() => {
  const max = maxSpellsKnown.value
  return max !== null && characterStore.character.spellsKnown.length >= max
})

const searchQuery = ref('')
const filterLevel = ref<number | null>(null)


const availableSpells = computed(() => {
  const c = characterStore.character
  const entries = isMulticlass.value ? c.classes : [{ classId: c.className, level: c.level }]
  const classIds = entries.flatMap(e => eligibleSpellLists(e.classId, e.level))
  return allSpells.value.filter(spell => {
    if (!classIds.some(cls => spell.classes.includes(cls))) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      if (!spell.name.toLowerCase().includes(q) && !gt.spell(spell.name).toLowerCase().includes(q)) return false
    }
    if (filterLevel.value !== null && spell.level !== filterLevel.value) return false
    return true
  })
})

const cantrips = computed(() => availableSpells.value.filter(s => s.level === 0))
// Only leveled spells the character can actually cast (level ≤ their max) are learnable.
const leveledSpells = computed(() => availableSpells.value.filter(s => s.level > 0 && s.level <= maxSpellLevel.value))

const selectedSpellDetail = ref<Spell | null>(null)

// ─── Known-spells count: roll / manual / auto ──────────────────────────────
const lastRoll = ref<number[] | null>(null)

function trimKnownToLimit() {
  const c = characterStore.character
  const max = maxSpellsKnown.value
  // Tetto ignoto: non si taglia nulla, o si cancellerebbero scelte valide.
  if (max !== null && c.spellsKnown.length > max) {
    c.spellsKnown = c.spellsKnown.slice(0, max)
  }
}

/** Roll 1d4 per character level → number of spells known. */
function rollSpellsKnown() {
  const rolls = rollDice(Math.max(1, totalLevel.value), 4)
  lastRoll.value = rolls
  characterStore.character.spellsKnownLimit = rolls.reduce((a, b) => a + b, 0)
  trimKnownToLimit()
}

function onManualLimit() {
  lastRoll.value = null
  const c = characterStore.character
  if ((c.spellsKnownLimit ?? 0) < 0) c.spellsKnownLimit = 0
  trimKnownToLimit()
}

/** Auto: roll the count, then auto-pick that many learnable spells + cantrips. */
function autoSelect() {
  rollSpellsKnown()
  const c = characterStore.character
  const pool = [...leveledSpells.value].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
  // Dopo il tiro il tetto è per forza un numero (l'override vince sul valore
  // di classe), ma il ?? 0 tiene onesta la firma.
  c.spellsKnown = pool.slice(0, maxSpellsKnown.value ?? 0).map(s => s.id)
  c.cantrips = cantrips.value.slice(0, maxCantrips.value).map(s => s.id)
}

function resetToClassDefault() {
  characterStore.character.spellsKnownLimit = 0
  lastRoll.value = null
}

function toggleCantrip(spellId: string) {
  if (grantedIds.value.has(spellId)) return
  const idx = characterStore.character.cantrips.indexOf(spellId)
  if (idx >= 0) characterStore.character.cantrips.splice(idx, 1)
  else if (characterStore.character.cantrips.length < maxCantrips.value) characterStore.character.cantrips.push(spellId)
}

function toggleSpell(spellId: string) {
  if (grantedIds.value.has(spellId)) return
  const idx = characterStore.character.spellsKnown.indexOf(spellId)
  if (idx >= 0) characterStore.character.spellsKnown.splice(idx, 1)
  else if (!spellsFull.value) characterStore.character.spellsKnown.push(spellId)
}

// ─── Dettaglio incantesimo: apertura, fuoco, chiusura ──────────────────────
const detailDialogEl = ref<HTMLElement | null>(null)
// Da dove è partita l'apertura: alla chiusura il fuoco deve tornare lì, non
// finire sul <body> lasciando chi naviga da tastiera a ripartire da capo.
const detailOpener = ref<HTMLElement | null>(null)

/**
 * Il testo da stampare nel riquadro: l'italiano integrale quando c'è, la
 * descrizione inglese dei dati altrimenti.
 *
 * «Altrimenti» sono tre casi veri: interfaccia in inglese; *Blade Ward* e
 * *Hex*, che stanno nel Player's Handbook e non nell'SRD; gli incantesimi di
 * Brancalonia e Apocalisse, la cui descrizione è già italiana nei loro dati.
 */
function campoMagia(valor: string): string {
  return locale.value === 'pt' ? traduzirCampoMagiaPt(valor) : valor
}

const detailText = computed<{ corpo: string; aLivelliSuperiori?: string; it: boolean }>(() => {
  const spell = selectedSpellDetail.value
  if (!spell) return { corpo: '', it: false }
  void testiItReady.value
  if (locale.value === 'it') {
    const testo = getSpellTextIt(characterStore.character.variant, spell.id)
    if (testo) return { corpo: testo.testo, aLivelliSuperiori: testo.aLivelliSuperiori, it: true }
  }
  if (locale.value === 'pt') {
    const textoPt = dnd2024SpellDescriptionsPt[spell.id]
    if (textoPt) return { corpo: textoPt, it: false }
  }
  return { corpo: spell.description, it: false }
})

async function showDetail(spell: Spell, opener?: EventTarget | null) {
  detailOpener.value = (opener as HTMLElement | null)
    ?? (document.activeElement as HTMLElement | null)
  selectedSpellDetail.value = spell
  // Se il prefetch non è ancora arrivato (o il passo è stato raggiunto senza
  // passare da onMounted), il riquadro parte con la descrizione inglese e si
  // riscrive appena il modulo italiano è pronto.
  void prefetchTestiIt()
  await nextTick()
  // Il riquadro è modale: senza spostarci il fuoco un lettore di schermo
  // continuerebbe a leggere la lista sotto, che nel frattempo è inerte.
  detailDialogEl.value?.focus()
}

function closeDetail() {
  if (!selectedSpellDetail.value) return
  selectedSpellDetail.value = null
  const back = detailOpener.value
  detailOpener.value = null
  back?.focus()
}

/** Selettore dei nodi tabulabili dentro il riquadro (per il giro del Tab). */
const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

function onDetailKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    closeDetail()
    return
  }
  if (e.key !== 'Tab') return
  const root = detailDialogEl.value
  if (!root) return
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
  if (!nodes.length) {
    // Nessun comando dentro: il Tab non deve poter uscire da un dialogo modale.
    e.preventDefault()
    return
  }
  const first = nodes[0]!
  const last = nodes[nodes.length - 1]!
  const current = document.activeElement
  if (e.shiftKey && (current === first || current === root)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && current === last) {
    e.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <section aria-labelledby="spells-heading">
    <h2 id="spells-heading" class="text-2xl font-bold text-amber-500 mb-6">{{ t('spells.title') }}</h2>

    <div v-if="granted.length" class="bg-stone-800 border border-sky-800 rounded-lg p-4 mb-4">
      <h3 class="text-sm font-semibold text-sky-300 mb-2">{{ t('spells.grantedTitle') }}</h3>
      <ul class="space-y-1 text-sm">
        <li v-for="g in grantedUnlocked" :key="g.spellId + g.origin + g.originId" class="flex flex-wrap gap-2 items-center text-stone-200">
          <span aria-hidden="true">🔒</span>
          <span class="font-medium">{{ g.spellId ? gt.spell(spellById(g.spellId)?.name ?? g.spellId) : t('spells.magicInitiateTitle') }}</span>
          <span class="text-xs text-stone-400">{{ originLabel(g) }} · {{ g.originId }}</span>
          <span v-if="g.freeCasts" class="text-xs text-sky-300">{{ t('spells.freeCasts', { count: g.freeCasts }) }}</span>
          <span v-if="g.ability" class="text-xs text-stone-500">{{ g.ability.toUpperCase() }}</span>
          <span v-if="g.pendingChoice" class="text-xs text-amber-400">{{ t('spells.grantedLocked') }}</span>
        </li>
        <li v-for="g in grantedFuture" :key="'f' + g.spellId + g.originId" class="flex flex-wrap gap-2 items-center text-stone-500">
          <span class="font-medium">{{ gt.spell(spellById(g.spellId)?.name ?? g.spellId) }}</span>
          <span class="text-xs">{{ originLabel(g) }} · {{ t('spells.grantedFuture', { level: g.unlockLevel }) }}</span>
        </li>
      </ul>
      <div class="flex flex-wrap gap-3 mt-3 text-sm">
        <label v-if="needsSpeciesAbility" class="flex items-center gap-2 text-stone-300">
          {{ t('spells.speciesAbility') }}
          <select v-model="choices.speciesAbility" class="bg-stone-700 rounded px-2 py-1" :aria-label="t('spells.speciesAbility')">
            <option value="int">INT</option><option value="wis">WIS</option><option value="cha">CHA</option>
          </select>
        </label>
        <label v-if="isLandDruid" class="flex items-center gap-2 text-stone-300">
          {{ t('spells.landType') }}
          <select v-model="choices.landType" class="bg-stone-700 rounded px-2 py-1" :aria-label="t('spells.landType')">
            <option value="arid">Arid</option><option value="polar">Polar</option>
            <option value="temperate">Temperate</option><option value="tropical">Tropical</option>
          </select>
        </label>
        <label v-if="orderOptions.length" class="flex items-center gap-2 text-stone-300">
          {{ t('spells.orderCantrip') }}
          <select v-model="choices.orderChoice" class="bg-stone-700 rounded px-2 py-1" :aria-label="t('spells.orderCantrip')">
            <option value="">—</option>
            <option v-for="o in orderOptions" :key="o" :value="o">{{ o }}</option>
          </select>
          <select v-if="choices.orderChoice === 'thaumaturge' || choices.orderChoice === 'magician'"
            v-model="choices.orderCantrip" class="bg-stone-700 rounded px-2 py-1" :aria-label="t('spells.cantrips')">
            <option value="">—</option>
            <option v-for="sp in miSpells(characterStore.character.className, 0)" :key="sp.id" :value="sp.id">{{ gt.spell(sp.name) }}</option>
          </select>
        </label>
      </div>
      <div v-for="inst in miInstances" :key="inst.source" class="mt-3 border-t border-stone-700 pt-3">
        <h4 class="text-sm font-semibold text-stone-200">{{ t('spells.magicInitiateTitle') }} ({{ inst.source }})</h4>
        <div class="flex flex-wrap gap-3 mt-2 text-sm">
          <label class="flex items-center gap-2 text-stone-300">
            <select :value="miChoice(inst.source, inst.fixedList).list" :disabled="!!inst.fixedList"
              @change="miChoice(inst.source, inst.fixedList).list = ($event.target as HTMLSelectElement).value as MagicInitiateChoice['list']"
              class="bg-stone-700 rounded px-2 py-1" aria-label="Magic Initiate list">
              <option value="cleric">Cleric</option><option value="druid">Druid</option><option value="wizard">Wizard</option>
            </select>
          </label>
          <label class="flex items-center gap-2 text-stone-300">
            <select v-model="miChoice(inst.source, inst.fixedList).ability" class="bg-stone-700 rounded px-2 py-1" :aria-label="t('spells.speciesAbility')">
              <option value="int">INT</option><option value="wis">WIS</option><option value="cha">CHA</option>
            </select>
          </label>
          <label class="flex items-center gap-2 text-stone-300">
            <select v-model="miChoice(inst.source, inst.fixedList).spell" class="bg-stone-700 rounded px-2 py-1" :aria-label="t('spells.level', { level: 1 })">
              <option value="">—</option>
              <option v-for="sp in miSpells(miChoice(inst.source, inst.fixedList).list, 1)" :key="sp.id" :value="sp.id">{{ gt.spell(sp.name) }}</option>
            </select>
          </label>
        </div>
        <div class="flex flex-wrap gap-2 mt-2">
          <button v-for="sp in miSpells(miChoice(inst.source, inst.fixedList).list, 0)" :key="sp.id" type="button"
            @click="toggleMiCantrip(inst.source, inst.fixedList, sp.id)"
            class="px-2 py-1 rounded text-xs cursor-pointer"
            :class="miChoice(inst.source, inst.fixedList).cantrips.includes(sp.id) ? 'bg-sky-600 text-white' : 'bg-stone-700 text-stone-300'"
            :aria-pressed="miChoice(inst.source, inst.fixedList).cantrips.includes(sp.id)">{{ gt.spell(sp.name) }}</button>
        </div>
      </div>
      <div v-if="isLoreBard" class="mt-3 border-t border-stone-700 pt-3">
        <h4 class="text-sm font-semibold text-stone-200">Magical Discoveries ({{ (choices.magicalDiscoveries ?? []).length }}/2)</h4>
        <div class="flex flex-wrap gap-2 mt-2 max-h-40 overflow-y-auto">
          <button v-for="sp in discoveryPool" :key="sp.id" type="button" @click="toggleDiscovery(sp.id)"
            class="px-2 py-1 rounded text-xs cursor-pointer"
            :class="(choices.magicalDiscoveries ?? []).includes(sp.id) ? 'bg-sky-600 text-white' : 'bg-stone-700 text-stone-300'"
            :aria-pressed="(choices.magicalDiscoveries ?? []).includes(sp.id)">{{ gt.spell(sp.name) }} ({{ sp.level }})</button>
        </div>
      </div>
    </div>

    <div v-if="!isCaster" class="text-center py-12 text-stone-500" role="status">
      <p class="text-lg">{{ isMulticlass ? t('spells.notACasterMulticlass') : t('spells.notACaster') }}</p>
      <p class="text-sm mt-2">{{ t('spells.pressNext') }}</p>
    </div>

    <template v-else>
      <!-- Spell Slots Summary -->
      <div class="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-4" role="region" :aria-label="t('spells.spellSlots')">
        <div class="flex flex-wrap gap-4 text-sm">
          <div v-if="characterStore.character.spellcastingAbility">
            <span class="text-stone-400">{{ t('spells.spellcastingAbility') }}:</span>
            <span class="text-amber-400 font-medium ml-1">{{ characterStore.character.spellcastingAbility.toUpperCase() }}</span>
          </div>
          <div v-for="(slots, level) in spellSlots" :key="level">
            <span class="text-stone-400">{{ t('spells.levelShort') }}{{ level }}:</span>
            <span class="text-amber-400 font-medium ml-1">{{ slots }} {{ t('spells.slots') }}</span>
          </div>
        </div>
        <div v-if="hasPactSlots" class="flex flex-wrap gap-4 text-sm mt-2 pt-2 border-t border-stone-700">
          <div class="text-purple-400 font-medium">{{ t('spells.pactMagic') }}:</div>
          <div v-for="(slots, level) in pactSlots" :key="'pact-' + level">
            <span class="text-stone-400">{{ t('spells.levelShort') }}{{ level }}:</span>
            <span class="text-purple-400 font-medium ml-1">{{ slots }} {{ t('spells.slots') }}</span>
          </div>
        </div>
      </div>

      <!-- Known-spells count control (decoupled from slots) -->
      <div class="bg-stone-800 border border-stone-700 rounded-lg p-4 mb-6">
        <h3 class="text-sm font-semibold text-stone-300 mb-1">{{ t('spells.knownCount') }}</h3>
        <p class="text-xs text-stone-500 mb-3">{{ t('spells.knownHint') }}</p>
        <div class="flex flex-wrap items-center gap-3">
          <button type="button" @click="rollSpellsKnown"
            class="px-3 py-2 rounded text-sm bg-stone-700 text-stone-200 hover:bg-stone-600 cursor-pointer">
            🎲 {{ t('spells.rollPerLevel') }}
          </button>
          <button type="button" @click="autoSelect"
            class="px-3 py-2 rounded text-sm bg-amber-600 text-stone-900 font-medium hover:bg-amber-500 cursor-pointer">
            ✨ {{ t('spells.auto') }}
          </button>
          <label class="text-sm text-stone-400 flex items-center gap-2">
            {{ t('spells.manual') }}
            <input type="number" min="0" :max="99" v-model.number="characterStore.character.spellsKnownLimit"
              @input="onManualLimit"
              class="w-20 bg-stone-700 text-stone-200 rounded px-2 py-1 text-sm" :aria-label="t('spells.manual')" />
          </label>
          <button v-if="(characterStore.character.spellsKnownLimit ?? 0) > 0" type="button" @click="resetToClassDefault"
            class="text-xs text-stone-500 hover:text-stone-300 underline cursor-pointer">
            {{ t('spells.resetDefault') }}
          </button>
        </div>
        <p v-if="lastRoll" class="text-xs text-amber-400 mt-2" aria-live="polite">
          🎲 {{ lastRoll.join(' + ') }} = {{ characterStore.character.spellsKnownLimit }}
        </p>
      </div>

      <!-- Search & Filter -->
      <div class="flex gap-3 mb-4">
        <label for="spell-search" class="sr-only">{{ t('common.search') }}</label>
        <input id="spell-search" v-model="searchQuery" :placeholder="t('common.search')"
          class="flex-1 bg-stone-700 text-stone-200 rounded px-3 py-2 text-sm" />
        <label for="spell-level-filter" class="sr-only">{{ t('spells.allLevels') }}</label>
        <select id="spell-level-filter" v-model="filterLevel" class="bg-stone-700 text-stone-200 rounded px-3 py-2 text-sm" :aria-label="t('spells.allLevels')">
          <option :value="null">{{ t('spells.allLevels') }}</option>
          <option :value="0">{{ t('spells.cantrips') }}</option>
          <option v-for="l in 9" :key="l" :value="l">{{ t('spells.level', { level: l }) }}</option>
        </select>
      </div>

      <!-- Cantrips -->
      <div class="mb-6">
        <h3 id="cantrips-heading" class="text-lg font-semibold text-stone-300 mb-2">
          {{ t('spells.cantrips') }}
          <span class="text-sm text-stone-500" aria-live="polite">({{ characterStore.character.cantrips.length }}/{{ maxCantrips }})</span>
        </h3>
        <div class="flex flex-wrap gap-2" role="group" :aria-label="t('spells.cantrips')">
          <!-- Due comandi distinti e affiancati: il chip sceglie, la "i" mostra
               il dettaglio. Annidare il secondo dentro il primo darebbe un
               <button> dentro un <button>, che il browser scarta. -->
          <span
            v-for="spell in cantrips"
            :key="spell.id"
            class="inline-flex items-stretch rounded overflow-hidden"
          >
            <button
              type="button"
              @click="toggleCantrip(spell.id)"
              @contextmenu.prevent="showDetail(spell, $event.currentTarget)"
              class="px-3 py-1 text-xs transition-colors cursor-pointer"
              :class="characterStore.character.cantrips.includes(spell.id)
                ? 'bg-amber-600 text-stone-900 font-medium'
                : characterStore.character.cantrips.length >= maxCantrips
                  ? 'bg-stone-800 text-stone-600'
                  : 'bg-stone-700 text-stone-300 hover:bg-stone-600'"
              :aria-pressed="characterStore.character.cantrips.includes(spell.id)"
              :aria-disabled="!characterStore.character.cantrips.includes(spell.id) && characterStore.character.cantrips.length >= maxCantrips"
            >
              {{ gt.spell(spell.name) }}
            </button>
            <button
              type="button"
              class="px-2 py-1 text-xs bg-stone-700 text-stone-400 hover:bg-stone-600 hover:text-amber-400 cursor-pointer border-l border-stone-800"
              :aria-label="t('spells.showDetail', { name: gt.spell(spell.name) })"
              @click="showDetail(spell, $event.currentTarget)"
            >&#9432;</button>
          </span>
          <p v-if="!cantrips.length" class="text-sm text-stone-500">{{ t('spells.noneForClass') }}</p>
        </div>
      </div>

      <!-- Leveled Spells -->
      <div>
        <h3 id="spells-known-heading" class="text-lg font-semibold text-stone-300 mb-2">
          {{ spellsListLabel }}
          <!-- Con il tetto ignoto si stampa un trattino: un numero preso da
               un'altra edizione sarebbe peggio del non sapere. -->
          <span class="text-sm text-stone-500" aria-live="polite">({{ characterStore.character.spellsKnown.length }}/{{ maxSpellsKnown ?? '—' }})</span>
        </h3>
        <!-- Etichettato dal titolo qui sopra, non da una stringa a parte: così
             il nome del gruppo segue known/prepared senza doppioni. -->
        <div class="space-y-1" role="group" aria-labelledby="spells-known-heading">
          <div v-for="spell in leveledSpells" :key="spell.id" class="flex items-stretch gap-1">
            <button
              type="button"
              @click="toggleSpell(spell.id)"
              @contextmenu.prevent="showDetail(spell, $event.currentTarget)"
              class="flex-1 text-left px-3 py-2 rounded text-sm transition-colors cursor-pointer flex items-center justify-between"
              :class="characterStore.character.spellsKnown.includes(spell.id)
                ? 'bg-amber-600/20 border border-amber-600 text-stone-200'
                : spellsFull
                  ? 'bg-stone-800 text-stone-600'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700 border border-stone-700'"
              :aria-pressed="characterStore.character.spellsKnown.includes(spell.id)"
              :aria-disabled="!characterStore.character.spellsKnown.includes(spell.id) && spellsFull"
            >
              <span>
                <span class="font-medium">{{ gt.spell(spell.name) }}</span>
                <span class="text-stone-500 ml-2">{{ t('spells.levelShort') }}{{ spell.level }} - {{ gt.school(spell.school) }}</span>
                <span
                  v-if="spell.ritual"
                  class="ml-2 px-1.5 py-0.5 text-[10px] uppercase tracking-wide rounded bg-amber-900/40 text-amber-300 border border-amber-800"
                >{{ t('spells.ritual') }}</span>
              </span>
              <span class="text-xs text-stone-500">{{ campoMagia(spell.castingTime) }}</span>
            </button>
            <button
              type="button"
              class="px-3 rounded text-sm bg-stone-800 border border-stone-700 text-stone-400 hover:bg-stone-700 hover:text-amber-400 cursor-pointer"
              :aria-label="t('spells.showDetail', { name: gt.spell(spell.name) })"
              @click="showDetail(spell, $event.currentTarget)"
            >&#9432;</button>
          </div>
          <p v-if="!leveledSpells.length" class="text-sm text-stone-500">{{ t('spells.noneAtLevel') }}</p>
        </div>
      </div>

      <!-- Spell Detail Modal -->
      <div v-if="selectedSpellDetail" class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
        @click.self="closeDetail()">
        <!-- role/aria-modal e tabindex stanno sul riquadro, non sullo sfondo:
             è il riquadro a ricevere il fuoco e a intercettare Esc e Tab. -->
        <div
          ref="detailDialogEl"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-label="gt.spell(selectedSpellDetail.name)"
          @keydown="onDetailKeydown"
          class="bg-stone-800 border border-stone-600 rounded-xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
        >
          <div class="flex justify-between items-start mb-3">
            <h3 class="text-lg font-bold text-amber-400">{{ gt.spell(selectedSpellDetail.name) }}</h3>
            <button type="button" @click="closeDetail()" class="text-stone-500 hover:text-stone-300 cursor-pointer" :aria-label="t('common.close')">&times;</button>
          </div>
          <div class="space-y-2 text-sm text-stone-400">
            <!-- common.level e non spells.level: quest'ultima è "Livello {level}"
                 e senza il parametro stampava l'etichetta monca. -->
            <p><strong>{{ t('common.level') }}:</strong> {{ selectedSpellDetail.level === 0 ? t('spells.cantrips') : selectedSpellDetail.level }}</p>
            <p><strong>{{ t('spells.school') }}:</strong> {{ gt.school(selectedSpellDetail.school) }}</p>
            <p><strong>{{ t('spells.castingTime') }}:</strong> {{ campoMagia(selectedSpellDetail.castingTime) }}</p>
            <p><strong>{{ t('spells.range') }}:</strong> {{ campoMagia(selectedSpellDetail.range) }}</p>
            <p><strong>{{ t('spells.components') }}:</strong> {{ selectedSpellDetail.components }}</p>
            <p><strong>{{ t('spells.duration') }}:</strong> {{ campoMagia(selectedSpellDetail.duration) }}</p>
            <!--
              whitespace-pre-line e non <p> spezzati: i ritorni a capo del
              testo SRD separano i capoversi, ma in 48 incantesimi su 653
              tengono in piedi una tabella o un elenco puntato. Lasciandoli
              passare così restano leggibili senza doverli reinterpretare.
            -->
            <p class="mt-3" :class="{ 'whitespace-pre-line': detailText.it }">{{ detailText.corpo }}</p>
            <p v-if="detailText.aLivelliSuperiori" class="mt-3 whitespace-pre-line">
              <strong>{{ t('spells.atHigherLevels') }}:</strong> {{ detailText.aLivelliSuperiori }}
            </p>
            <!-- CC-BY-4.0: l'attribuzione va dove il testo si legge. -->
            <p v-if="detailText.it" class="mt-4 pt-3 border-t border-stone-700 text-xs text-stone-500">
              {{ t('spells.srdCredit') }}
              <router-link to="/credits" class="text-amber-500 hover:text-amber-400 transition-colors">{{ t('credits.title') }}</router-link>
            </p>
          </div>
        </div>
      </div>
    </template>

    <VariantPromo :variant="characterStore.character.variant" />
  </section>
</template>
