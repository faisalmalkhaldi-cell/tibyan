// يجلب صفحات المصحف الـ604 (رسم عثماني، ترتيب الأسطر) من Quran Foundation API
// ويحفظها كملفات JSON ثابتة في public/quran/ ليعمل التطبيق دون اتصال.
// التشغيل: node scripts/build-quran-data.mjs
import { mkdir, writeFile, access } from 'node:fs/promises'

const OUT = new URL('../public/quran/', import.meta.url)
await mkdir(OUT, { recursive: true })

async function fetchPage(page) {
  const url = `https://api.quran.com/api/v4/verses/by_page/${page}?words=true&word_fields=text_uthmani,line_number&per_page=50&mushaf=2`
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return await r.json()
    } catch {}
    await new Promise((r) => setTimeout(r, 800 * (i + 1)))
  }
  throw new Error('failed page ' + page)
}

// الصيغة المضغوطة: ['h',سورة] | ['b'] | ['w', [ [نص,سورة,آية,موضع] | [رقم,سورة] ... ]]
function convert(json) {
  const byLine = new Map()
  for (const v of json.verses) {
    const [s, a] = v.verse_key.split(':').map(Number)
    for (const w of v.words) {
      const item = w.char_type_name === 'end' ? [a, s] : [w.text_uthmani, s, a, w.position]
      if (!byLine.has(w.line_number)) byLine.set(w.line_number, [])
      byLine.get(w.line_number).push(item)
    }
  }
  const out = []
  for (const ln of [...byLine.keys()].sort((x, y) => x - y)) {
    const words = byLine.get(ln)
    const f = words[0]
    if (f.length === 4 && f[2] === 1 && f[3] === 1) {
      out.push(['h', f[1]])
      if (f[1] !== 1 && f[1] !== 9) out.push(['b'])
    }
    out.push(['w', words])
  }
  return out
}

const pages = Array.from({ length: 604 }, (_, i) => i + 1)
let done = 0
async function worker() {
  while (pages.length) {
    const p = pages.shift()
    const file = new URL(`${p}.json`, OUT)
    try { await access(file); done++; continue } catch {}
    const lines = convert(await fetchPage(p))
    await writeFile(file, JSON.stringify(lines))
    if (++done % 50 === 0) console.log(done + '/604')
  }
}
await Promise.all(Array.from({ length: 6 }, worker))
console.log('done', done)
