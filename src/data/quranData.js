// بيانات القرآن: أسماء السور وعدد الآيات + تحميل صفحات المصحف
// الصفحتان 1 و 2 محليتان (بيانات تجريبية)، وبقية الصفحات (حتى 604) تُجلب من Quran Foundation API
// بترتيب الأسطر (line_number) ثم تُخزَّن في الذاكرة. يمكن استبدال fromApi بقارئ quran-word-coords لاحقاً.
import { useEffect, useState } from 'react'

export const TOTAL_PAGES = 604

export const SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس']

export const AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]

// {n} = علامة نهاية آية. المفتاح الثابت لكل كلمة: سورة:آية:موضع
const LOCAL = {
  1: { surah: 1, lines: [
    { h: 1 },
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ {1}',
    'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ {2} ٱلرَّحْمَٰنِ',
    'ٱلرَّحِيمِ {3} مَٰلِكِ يَوْمِ ٱلدِّينِ {4}',
    'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ {5}',
    'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ {6} صِرَٰطَ ٱلَّذِينَ',
    'أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا',
    'ٱلضَّآلِّينَ {7}',
  ] },
  2: { surah: 2, lines: [
    { h: 2 },
    { b: 1 },
    'الٓمٓ {1} ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَۛ فِيهِۛ',
    'هُدًى لِّلْمُتَّقِينَ {2} ٱلَّذِينَ يُؤْمِنُونَ',
    'بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا',
    'رَزَقْنَٰهُمْ يُنفِقُونَ {3} وَٱلَّذِينَ يُؤْمِنُونَ',
    'بِمَآ أُنزِلَ إِلَيْكَ وَمَآ أُنزِلَ مِن قَبْلِكَ',
    'وَبِٱلْءَاخِرَةِ هُمْ يُوقِنُونَ {4} أُو۟لَٰٓئِكَ',
    'عَلَىٰ هُدًى مِّن رَّبِّهِمْۖ وَأُو۟لَٰٓئِكَ هُمُ',
    'ٱلْمُفْلِحُونَ {5}',
  ] },
}

function parseLocal(page) {
  const def = LOCAL[page]
  const surah = def.surah
  let ayah = 1, pos = 0
  return def.lines.map((l) => {
    if (typeof l === 'object') return l.h ? { type: 'header', surah: l.h } : { type: 'basmala' }
    const words = l.split(' ').map((tok) => {
      const m = tok.match(/^\{(\d+)\}$/)
      if (m) { const num = +m[1]; ayah = num + 1; pos = 0; return { type: 'end', num, surah, key: `${surah}:${num}:end` } }
      pos++
      return { type: 'word', text: tok, surah, ayah, pos, key: `${surah}:${ayah}:${pos}` }
    })
    return { type: 'words', words }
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
      const end = w.char_type_name === 'end'
      const item = end
        ? { type: 'end', num: a, surah: s, key: `${s}:${a}:end` }
        : { type: 'word', text: w.text_uthmani, surah: s, ayah: a, pos: w.position, key: `${s}:${a}:${w.position}` }
      if (!byLine.has(w.line_number)) byLine.set(w.line_number, [])
      byLine.get(w.line_number).push(item)
    }
  }
  const out = []
  for (const ln of [...byLine.keys()].sort((x, y) => x - y)) {
    const words = byLine.get(ln)
    const f = words[0]
    if (f.type === 'word' && f.ayah === 1 && f.pos === 1) {
      out.push({ type: 'header', surah: f.surah })
      if (f.surah !== 1 && f.surah !== 9) out.push({ type: 'basmala' })
    }
    out.push({ type: 'words', words })
  }
  return out
}

const cache = new Map()
export async function loadPage(n) {
  if (cache.has(n)) return cache.get(n)
  const lines = LOCAL[n] ? parseLocal(n) : await fromApi(n)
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
