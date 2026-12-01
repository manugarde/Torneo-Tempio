import { describe, it, expect } from 'vitest'
import { eventoJsonLd } from './seo.js'

const imp = { nome: 'Torneo Tempio', luogo: 'Campetto, via Campagne 1, Tempio di Ormelle' }

describe('eventoJsonLd', () => {
  it('senza partite con data: null (evento senza startDate non è valido)', () => {
    expect(eventoJsonLd('2027', imp, [])).toBeNull()
    expect(eventoJsonLd('2027', imp, [{ id: 'a' }])).toBeNull()
  })
  it('date dalla prima e dall\'ultima partita, nome con anno, luogo dalle impostazioni', () => {
    const partite = [
      { dataOra: new Date('2027-06-20T19:00:00Z') },
      { dataOra: new Date('2027-06-05T18:00:00Z') },
      { id: 'senza data' },
    ]
    const e = eventoJsonLd('2027', imp, partite)
    expect(e['@type']).toBe('SportsEvent')
    expect(e.name).toBe('Torneo Tempio 2027')
    expect(e.startDate).toBe('2027-06-05T18:00:00.000Z')
    expect(e.endDate).toBe('2027-06-20T19:00:00.000Z')
    expect(e.location.name).toBe(imp.luogo)
    expect(e.organizer.name).toBe('Trapatainer')
    expect(e.offers.price).toBe(0)
    expect(e.offers.validFrom).toBe('2027-05-06T18:00:00.000Z')
    expect(e.organizer.url).toBe('https://manugarde.github.io/Torneo-Tempio/')
    expect(e.performer).toBeUndefined()
  })
  it('performer: le squadre iscritte', () => {
    const e = eventoJsonLd('2027', imp, [{ dataOra: new Date() }], [{ id: 'a', nome: 'Faè' }])
    expect(e.performer).toEqual([{ '@type': 'SportsTeam', name: 'Faè' }])
  })
})
