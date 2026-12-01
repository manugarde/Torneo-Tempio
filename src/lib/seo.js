/** Dati strutturati schema.org dell'edizione (evento per Google); null finché nessuna partita ha una data. */
export function eventoJsonLd(anno, imp, partite) {
  const date = partite.map((p) => p.dataOra).filter((d) => d instanceof Date).sort((a, b) => a - b)
  if (!date.length) return null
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
    image: 'https://manugarde.github.io/Torneo-Tempio/logo.webp',
    url: 'https://manugarde.github.io/Torneo-Tempio/',
  }
}
