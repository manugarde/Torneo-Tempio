/** Dati strutturati schema.org dell'edizione (evento per Google); null finché nessuna partita ha una data. */
export function eventoJsonLd(anno, imp, partite, squadre = []) {
  const date = partite.map((p) => p.dataOra).filter((d) => d instanceof Date).sort((a, b) => a - b)
  if (!date.length) return null
  const sito = 'https://manugarde.github.io/Torneo-Tempio/'
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${imp.nome} ${anno}`,
    description: `Torneo di calcio a 5 a Tempio di Ormelle: calendario, risultati e classifiche dell'edizione ${anno}.`,
    sport: 'Calcio a 5',
    startDate: date[0].toISOString(),
    endDate: date.at(-1).toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: imp.luogo,
      address: { '@type': 'PostalAddress', streetAddress: imp.luogo, addressLocality: 'Ormelle', addressRegion: 'TV', addressCountry: 'IT' },
    },
    image: `${sito}logo.webp`,
    url: sito,
    // Trapatainer: lo stesso gruppo che gestisce il campetto (e il suo Instagram).
    organizer: { '@type': 'Organization', name: 'Trapatainer', url: imp.instagram || sito, ...(imp.instagram && { sameAs: [imp.instagram] }) },
    // Ingresso gratuito; validFrom: non c'è vendita, Google lo chiede comunque: 30 giorni prima della prima partita.
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: sito, validFrom: new Date(date[0] - 30 * 864e5).toISOString() },
    ...(squadre.length && { performer: squadre.map((s) => ({ '@type': 'SportsTeam', name: s.nome })) }),
  }
}
