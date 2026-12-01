// HTML statico della home per i motori di ricerca (scripts/prerender.js, al deploy).
// L'app lo toglie appena ha i dati, insieme alla schermata d'avvio che lo copre.
import { computeStandings } from './calc/standings.js'
import { matchScore } from './calc/score.js'
import { ordinaPerData, perId } from './util.js'
import { formatDataOra, formatGiorno, testoPeriodo, anteprimaNotizia } from './format.js'
import { conDefault } from './defaults.js'

/** Valore dell'API REST di Firestore -> valore JS (timestamp -> Date). */
export function daFirestore(v) {
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, daFirestore(x)]))
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(daFirestore)
  if ('timestampValue' in v) return new Date(v.timestampValue)
  if ('integerValue' in v) return Number(v.integerValue)
  if ('nullValue' in v) return null
  return v.stringValue ?? v.doubleValue ?? v.booleanValue ?? null
}

export function documento(d) {
  return { id: d.name.split('/').at(-1), ...daFirestore({ mapValue: { fields: d.fields } }) }
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Calendario, risultati, classifiche e notizie in HTML semplice. */
export function paginaStatica({ anno, impostazioni, squadre, partite, notizie }) {
  const imp = conDefault(impostazioni)
  const nomi = perId(squadre)
  const nome = (id) => esc(nomi.get(id)?.nome ?? 'Da definire')

  const righePartite = ordinaPerData(partite).map((p) => {
    const s = matchScore(p)
    const risultato = p.stato === 'programmata' ? ' – ' : ` ${s.casa}–${s.ospite} `
    const fase = p.fase === 'girone' ? `Girone ${esc(p.girone)}` : esc(p.turno ?? 'Fase finale')
    return `<li>${esc(formatDataOra(p.dataOra))} · ${fase}: ${nome(p.casaId)}${risultato}${nome(p.ospiteId)}${p.stato === 'finita' ? '' : p.stato === 'live' ? ' (in corso)' : ''}</li>`
  })

  const classifiche = Object.entries(computeStandings(squadre.filter((s) => s.girone), partite, imp)).map(([g, righe]) =>
    `<h3>Girone ${esc(g)}</h3><ol>${righe.map((r) => `<li>${nome(r.squadraId)}: ${r.pt} punti (${r.v}V ${r.n}N ${r.p}P, gol ${r.gf}-${r.gs})</li>`).join('')}</ol>`)

  const ultime = [...notizie].sort((a, b) => (b.data?.getTime() ?? 0) - (a.data?.getTime() ?? 0)).slice(0, 5)
  const articoli = ultime.map((n) =>
    `<article><h3>${esc(n.titolo)}</h3><p><small>${esc(formatGiorno(n.data))}</small></p><p>${esc(anteprimaNotizia(n.html).testo)}</p></article>`)

  return [
    `<h1>${esc(imp.nome)} ${esc(anno)}</h1>`,
    `<p>Torneo di calcio a 5 a Tempio di Ormelle. ${esc(testoPeriodo(imp.periodo, anno))} · ${esc(imp.luogo)} · ${esc(imp.orari)}</p>`,
    classifiche.length ? `<section><h2>Classifiche</h2>${classifiche.join('')}</section>` : '',
    righePartite.length ? `<section><h2>Calendario e risultati</h2><ul>${righePartite.join('')}</ul></section>` : '',
    articoli.length ? `<section><h2>Notizie</h2>${articoli.join('')}</section>` : '',
  ].join('')
}

/**
 * Mette l'HTML statico sotto la schermata d'avvio (che lo copre: niente pagina senza stile per chi visita,
 * ma è nel DOM per i bot) e il JSON-LD nel <head>. L'app toglie #avvio e #statico insieme.
 */
export function inietta(index, statico, evento) {
  const out = index.replace('<div id="app">', () => `<div id="statico">${statico}</div><div id="app">`)
  if (!evento) return out
  // \u003c: un "</script>" nei dati non chiude il tag.
  const ld = `<script type="application/ld+json" id="ld-evento">${JSON.stringify(evento).replace(/</g, '\\u003c')}</script>`
  return out.replace('</head>', () => `${ld}</head>`)
}
