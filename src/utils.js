import { SURAHS } from './data/quranData'

export const MARK_TYPES = {
  hifz: { label: 'خطأ حفظ', word: 'bg-red-300/70 text-red-950 ring-1 ring-red-400', dot: 'bg-red-500', btn: 'bg-red-500 hover:bg-red-600 text-white', text: 'text-red-700' },
  hesitation: { label: 'تردد / تنبيه', word: 'bg-orange-300/70 text-orange-950 ring-1 ring-orange-400', dot: 'bg-orange-500', btn: 'bg-orange-500 hover:bg-orange-600 text-white', text: 'text-orange-700' },
  tajweed: { label: 'خطأ تجويد', word: 'bg-sky-300/70 text-sky-950 ring-1 ring-sky-400', dot: 'bg-sky-500', btn: 'bg-sky-600 hover:bg-sky-700 text-white', text: 'text-sky-700' },
}

const pad = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
export const todayISO = () => pad(new Date())
export const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return pad(d) }
export const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' })
export const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
export const uid = () => Math.random().toString(36).slice(2, 9)

export const countMarks = (marks = {}) => {
  const c = { hifz: 0, hesitation: 0, tajweed: 0 }
  Object.values(marks).forEach((m) => { c[m.type]++ })
  return c
}

export const ayahLabel = (s, a) => `${SURAHS[s - 1]} ${toAr(a)}`
export const wirdLabel = (w) => (w ? `من ${ayahLabel(w.fromSurah, w.fromAyah)} إلى ${ayahLabel(w.toSurah, w.toAyah)}` : 'لم يُحدَّد')

export const STATUS = {
  present: { label: 'حاضر', cls: 'bg-brand-600 text-white', soft: 'bg-brand-50 text-brand-700' },
  late: { label: 'متأخر', cls: 'bg-gold-500 text-white', soft: 'bg-gold-100 text-gold-600' },
  excused: { label: 'مستأذن', cls: 'bg-sky-600 text-white', soft: 'bg-sky-50 text-sky-700' },
  absent: { label: 'غائب', cls: 'bg-red-600 text-white', soft: 'bg-red-50 text-red-700' },
}

export function studentStats(db, sid) {
  const sessions = db.sessions.filter((s) => s.studentId === sid).sort((a, b) => b.createdAt - a.createdAt)
  const att = db.attendance.filter((a) => a.studentId === sid)
  const present = att.filter((a) => a.status === 'present' || a.status === 'late').length
  const rated = sessions.filter((s) => s.rating)
  return {
    sessions,
    avgRating: rated.length ? rated.reduce((t, s) => t + s.rating, 0) / rated.length : 0,
    errors: sessions.reduce((t, s) => t + s.counts.hifz + s.counts.tajweed, 0),
    hesitations: sessions.reduce((t, s) => t + s.counts.hesitation, 0),
    attTotal: att.length,
    attRate: att.length ? Math.round((present / att.length) * 100) : 0,
    absent: att.filter((a) => a.status === 'absent').length,
  }
}

// يدمج علامات جميع جلسات الطالب (الأحدث يغلب)
export function mergedMarks(sessions) {
  const out = {}
  ;[...sessions].sort((a, b) => a.createdAt - b.createdAt).forEach((s) => Object.assign(out, s.marks))
  return out
}
