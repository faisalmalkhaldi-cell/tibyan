import { useStore } from '../store'
import { Ring, Stars } from '../components/ui'
import { studentStats, wirdLabel, fmtDate, toAr } from '../utils'

export default function StudentHome({ goMushaf }) {
  const { db } = useStore()
  const s = db.students.find((x) => x.id === db.auth.studentId)
  if (!s) return null
  const st = studentStats(db, s.id)
  const last = st.sessions[0]
  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-to-br from-brand-800 to-brand-600 text-white p-5 flex flex-wrap items-center gap-5 border-2 border-gold-400/60">
        <Ring value={s.wirdDone} size={130} dark label="من الورد" />
        <div className="flex-1 min-w-52">
          <div className="text-gold-300 text-sm">وِردك اليومي</div>
          <div className="font-quran text-2xl leading-loose">{wirdLabel(s.wird)}</div>
          <button className="btn-gold mt-3" onClick={goMushaf}>افتح المصحف ←</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[['الجلسات', toAr(st.sessions.length)], ['الحضور', toAr(st.attRate) + '٪'], ['التقييم', toAr(st.avgRating.toFixed(1))]].map(([l, v]) => (
          <div key={l} className="card text-center"><div className="text-2xl font-bold text-brand-700">{v}</div><div className="text-xs text-gray-500">{l}</div></div>
        ))}
      </div>
      <div className="card">
        <h3 className="font-bold text-brand-800 mb-2">آخر ملاحظات المعلم</h3>
        {last ? (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500"><span>{fmtDate(last.date)}</span><Stars value={last.rating} size="text-base" /></div>
            <p className="text-gray-800">{last.notes || 'لا توجد ملاحظات.'}</p>
          </div>
        ) : <p className="text-sm text-gray-500">لا توجد جلسات بعد.</p>}
      </div>
    </div>
  )
}

