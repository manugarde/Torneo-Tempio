// Dopo `vite build`: legge l'edizione corrente da Firestore (API REST, lettura pubblica)
// e scrive in dist/index.html calendario, risultati, classifiche, notizie e JSON-LD dell'evento.
// I bot li vedono senza aspettare Firebase. Se qualcosa va storto il deploy prosegue con la pagina normale.
import { readFile, writeFile } from 'node:fs/promises'
import { firebaseConfig } from '../src/firebase-config.js'
import { documento, paginaStatica, inietta } from '../src/lib/prerender.js'
import { eventoJsonLd } from '../src/lib/seo.js'
import { conDefault } from '../src/lib/defaults.js'

const BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`
const FILE = new URL('../dist/index.html', import.meta.url)

async function leggi(percorso, query = '') {
  const r = await fetch(`${BASE}/${percorso}${query}`)
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`${percorso}: HTTP ${r.status}`)
  return r.json()
}

async function raccolta(percorso) {
  const docs = []
  let token = ''
  do {
    const r = await leggi(percorso, `?pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`)
    docs.push(...(r?.documents ?? []).map(documento))
    token = r?.nextPageToken
  } while (token)
  return docs
}

try {
  const meta = await leggi('meta/corrente')
  const anno = meta && documento(meta).edizione
  if (!anno) throw new Error('nessuna edizione corrente')
  const ed = await leggi(`edizioni/${anno}`)
  const impostazioni = conDefault(ed && documento(ed))
  const [squadre, partite, notizie] = await Promise.all(['squadre', 'partite', 'notizie'].map((r) => raccolta(`edizioni/${anno}/${r}`)))

  const index = await readFile(FILE, 'utf8')
  const out = inietta(index, paginaStatica({ anno, impostazioni, squadre, partite, notizie }), eventoJsonLd(anno, impostazioni, partite, squadre))
  await writeFile(FILE, out)
  console.log(`prerender: edizione ${anno}, ${squadre.length} squadre, ${partite.length} partite, ${notizie.length} notizie`)
} catch (e) {
  console.warn(`prerender saltato: ${e.message}`)
}
