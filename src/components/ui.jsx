import { SURAHS, AYAHS, TOTAL_PAGES } from '../data/quranData'
import { toAr } from '../utils'

export const Stars = ({ value = 0, onChange, size = 'text-xl' }) => (
  <div className={`flex gap-0.5 ${size}`} dir="ltr">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n === value ? 0 : n)}
        className={n <= Math.round(value) ? 'text-gold-500' : 'text-gray-300'}>★</button>
    ))}
  </div>
)

export function Ring({ value, size = 120, label, dark }) {
  const r = size / 2 - 10, c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#d6eadf" strokeWidth="10" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#b8975a" strokeWidth="10" fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${size < 80 ? 'text-sm' : 'text-2xl'} font-bold ${dark ? 'text-white' : 'text-brand-800'}`}>{toAr(Math.round(value))}٪</span>
        {label && <span className={`text-[11px] ${dark ? 'text-gold-300' : 'text-brand-600'}`}>{label}</span>}
      </div>
    </div>
  )
}

export const Avatar = ({ name, size = 'w-11 h-11' }) => (
  <div className={`${size} rounded-full bg-brand-700 text-gold-300 flex items-center justify-center font-bold shrink-0`}>{name?.trim()[0]}</div>
)

export const Empty = ({ children }) => <div className="text-center text-sm text-gray-500 py-10">{children}</div>

export function PageNav({ page, setPage }) {
  const go = (p) => setPage(Math.min(TOTAL_PAGES, Math.max(1, p || 1)))
  return (
    <div className="flex items-center justify-between gap-2 mb-3">
      <button className="btn-ghost" onClick={() => go(page + 1)}>الصفحة التالية ›</button>
      <label className="flex items-center gap-2 text-sm text-brand-800">
        صفحة
        <input type="number" min="1" max={TOTAL_PAGES} value={page} onChange={(e) => go(+e.target.value)}
          className="input !w-20 text-center" />
        <span className="text-gray-500 hidden sm:inline">من {toAr(TOTAL_PAGES)}</span>
      </label>
      <button className="btn-ghost" onClick={() => go(page - 1)}>‹ السابقة</button>
    </div>
  )
}

export function WirdPicker({ value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  const row = (sk, ak, title) => (
    <div>
      <span className="label">{title}</span>
      <div className="flex gap-2">
        <select className="input" value={value[sk]} onChange={(e) => onChange({ ...value, [sk]: +e.target.value, [ak]: 1 })}>
          {SURAHS.map((n, i) => <option key={i} value={i + 1}>{n}</option>)}
        </select>
        <input type="number" className="input !w-20" min="1" max={AYAHS[value[sk] - 1]} value={value[ak]}
          onChange={(e) => set(ak, Math.min(AYAHS[value[sk] - 1], Math.max(1, +e.target.value || 1)))} />
      </div>
    </div>
  )
  return <div className="space-y-2">{row('fromSurah', 'fromAyah', 'من (سورة / آية)')}{row('toSurah', 'toAyah', 'إلى (سورة / آية)')}</div>
}



