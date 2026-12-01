import { describe, it, expect } from 'vitest'
import { daFirestore, documento, paginaStatica, inietta } from './prerender.js'

describe('daFirestore', () => {
  it('decodifica i tipi REST di Firestore', () => {
    const v = {
      mapValue: { fields: {
        s: { stringValue: 'a' }, i: { integerValue: '3' }, d: { doubleValue: 1.5 }, b: { booleanValue: true },
        n: { nullValue: null }, t: { timestampValue: '2027-06-05T18:00:00Z' },
        a: { arrayValue: { values: [{ stringValue: 'x' }] } }, vuoto: { arrayValue: {} },
      } },
    }
    expect(daFirestore(v)).toEqual({ s: 'a', i: 3, d: 1.5, b: true, n: null, t: new Date('2027-06-05T18:00:00Z'), a: ['x'], vuoto: [] })
  })
  it('documento: id dall\'ultimo pezzo del nome', () => {
    expect(documento({ name: 'projects/p/databases/(default)/documents/edizioni/2027/squadre/abc', fields: { nome: { stringValue: 'Faè' } } }))
      .toEqual({ id: 'abc', nome: 'Faè' })
  })
})

const dati = {
  anno: '2027',
  impostazioni: { nome: 'Torneo Tempio', periodo: 'Giugno', luogo: 'Campetto', orari: 'Dalle 19', punti: { vittoria: 3, pareggio: 1, sconfitta: 0 }, criteriParita: [] },
  squadre: [{ id: 'a', nome: 'Alfa <A>', girone: 'A' }, { id: 'b', nome: 'Beta', girone: 'A' }],
  partite: [
    { id: 'p1', fase: 'girone', girone: 'A', casaId: 'a', ospiteId: 'b', stato: 'finita', dataOra: new Date('2027-06-05T18:00:00Z'), eventi: [{ tipo: 'gol', squadraId: 'a' }] },
    { id: 'p2', fase: 'eliminazione', turno: 'Finale', casaId: 'b', ospiteId: 'a', stato: 'programmata', dataOra: new Date('2027-06-20T19:00:00Z'), eventi: [] },
  ],
  notizie: [{ id: 'n1', titolo: 'Si parte', data: new Date('2027-05-01T10:00:00Z'), html: '<p>Iscrizioni <b>aperte</b></p><script>x</script>' }],
}

describe('paginaStatica', () => {
  const html = paginaStatica(dati)
  it('contiene calendario, risultati, classifiche e notizie', () => {
    expect(html).toContain('Torneo Tempio 2027')
    expect(html).toContain('Alfa &lt;A&gt; 1–0 Beta')
    expect(html).toContain('Finale')
    expect(html).toContain('Girone A')
    expect(html).toContain('Si parte')
    expect(html).toContain('Iscrizioni aperte')
  })
  it('niente HTML delle notizie passato così com\'è', () => {
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<b>')
  })
})

describe('inietta', () => {
  const index = '<html><head><title>T</title></head><body><div id="avvio" role="status" style="x"><img src="l.webp" /> Caricamento…</div><div id="app"></div></body></html>'
  it('mette l\'HTML statico sotto la schermata d\'avvio (che resta) e aggiunge il JSON-LD', () => {
    const out = inietta(index, '<p>statico</p>', { '@type': 'SportsEvent', name: 'a</script>' })
    expect(out).toContain('Caricamento…</div><div id="statico"><p>statico</p></div><div id="app">')
    expect(out).toContain('<script type="application/ld+json" id="ld-evento">{"@type":"SportsEvent","name":"a\\u003c/script>"}</script></head>')
  })
  it('senza evento: niente JSON-LD', () => {
    expect(inietta(index, 'x', null)).not.toContain('ld-evento')
  })
})
