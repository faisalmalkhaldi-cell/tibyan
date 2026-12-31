import { usePage, SURAHS } from '../data/quranData'
import { MARK_TYPES, toAr } from '../utils'

export default function MushafPage({ page, marks = {}, onWord, hideMarks = false }) {
  const { lines, loading, error } = usePage(page)
  return (
    <div className="mushaf-page rounded-lg px-3 sm:px-8 py-5 min-h-[420px] relative">
      {loading && <div className="text-center py-24 text-gold-600">جارٍ تحميل الصفحة…</div>}
      {error && (
        <div className="text-center py-24 text-red-700 text-sm">
          تعذّر جلب الصفحة {toAr(page)} من الإنترنت. الصفحتان ١ و ٢ متاحتان دون اتصال.
        </div>
      )}
      {lines && (
        <div className="mushaf-text">
          {lines.map((l, i) => {
            if (l.type === 'header')
              return (
                <div key={i} className="my-1 py-0.5 text-center text-lg text-brand-800 border-y-2 border-gold-400 bg-gold-100/60 rounded">
                  سورة {SURAHS[l.surah - 1]}
                </div>
              )
            if (l.type === 'basmala') return <div key={i} className="text-center">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
            const center = l.words.length < 5
            return (
              <div key={i} className={`flex items-center ${center ? 'justify-center gap-[0.4em]' : 'justify-between'}`}>
                {l.words.map((w) => {
                  if (w.type === 'end')
                    return <span key={w.key} className="text-gold-600 text-[0.8em] whitespace-nowrap">﴿{toAr(w.num)}﴾</span>
                  const m = !hideMarks && marks[w.key]
                  return (
                    <button key={w.key} type="button" onClick={(e) => onWord?.(w, e.currentTarget.getBoundingClientRect())}
                      className={`mushaf-word relative ${m ? MARK_TYPES[m.type].word : ''}`}>
                      {w.text}
                      {m?.note && <span className={`absolute -top-0.5 end-0 w-1.5 h-1.5 rounded-full ${MARK_TYPES[m.type].dot}`} />}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}
      <div className="text-center text-gold-600 text-sm mt-3">— {toAr(page)} —</div>
    </div>
  )
}

export const Legend = () => (
  <div className="flex flex-wrap gap-3 text-xs text-gray-700">
    {Object.values(MARK_TYPES).map((t) => (
      <span key={t.label} className="flex items-center gap-1.5"><i className={`w-3 h-3 rounded-full ${t.dot}`} />{t.label}</span>
    ))}
  </div>
)
