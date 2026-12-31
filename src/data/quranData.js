// بيانات القرآن: أسماء السور وعدد الآيات + تحميل صفحات المصحف
// الصفحات الـ604 مضمّنة في public/quran (تُولَّد بـ scripts/build-quran-data.mjs) مع احتياط من Quran Foundation API
// بترتيب الأسطر (line_number) ثم تُخزَّن في الذاكرة. يمكن استبدال fromApi بقارئ quran-word-coords لاحقاً.
import { useEffect, useState } from 'react'

export const TOTAL_PAGES = 604

export const SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس']

export const AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]

// تحميل صفحة: من الملفات المضمّنة public/quran/N.json (تعمل دون اتصال)، ثم احتياطياً من الـ API.
// الصيغة: ['h',سورة] | ['b'] | ['w', [ [نص,سورة,آية,موضع] | [رقم,سورة] ]]
// مفتاح الكلمة الثابت: سورة:آية:موضع
function expand(raw) {
  return raw.map((l) => {
    if (l[0] === 'h') return { type: 'header', surah: l[1] }
    if (l[0] === 'b') return { type: 'basmala' }
    return {
      type: 'words',
      words: l[1].map((w) => w.length === 2
        ? { type: 'end', num: w[0], surah: w[1], key: `${w[1]}:${w[0]}:end` }
        : { type: 'word', text: w[0], surah: w[1], ayah: w[2], pos: w[3], key: `${w[1]}:${w[2]}:${w[3]}` }),
    }
  })
}

async function fromApi(page) {
  const url = `https://api.quran.com/api/v4/verses/by_page/${page}?words=true&word_fields=text_uthmani,line_number&per_page=50&mushaf=2`
  const res = await fetch(url)
  if (!res.ok) throw new Error('api')
  const json = await res.json()
  const byLine = new Map()
  for (const v of json.verses) {
    const [s, a] = v.verse_key.split(':').map(Number)
    for (const w of v.words) {
      const item = w.char_type_name === 'end' ? [a, s] : [w.text_uthmani, s, a, w.position]
      if (!byLine.has(w.line_number)) byLine.set(w.line_number, [])
      byLine.get(w.line_number).push(item)
    }
  }
  const raw = []
  for (const ln of [...byLine.keys()].sort((x, y) => x - y)) {
    const words = byLine.get(ln)
    const f = words[0]
    if (f.length === 4 && f[2] === 1 && f[3] === 1) { raw.push(['h', f[1]]); if (f[1] !== 1 && f[1] !== 9) raw.push(['b']) }
    raw.push(['w', words])
  }
  return raw
}

const cache = new Map()
export async function loadPage(n) {
  if (cache.has(n)) return cache.get(n)
  let raw
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}quran/${n}.json`)
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error('local')
    raw = await r.json()
  } catch { raw = await fromApi(n) }
  const lines = expand(raw)
  cache.set(n, lines)
  return lines
}

export function usePage(n) {
  const [state, setState] = useState({ loading: true })
  useEffect(() => {
    let off = false
    setState({ loading: true })
    loadPage(n).then((lines) => !off && setState({ lines })).catch(() => !off && setState({ error: true }))
    return () => { off = true }
  }, [n])
  return state
}

