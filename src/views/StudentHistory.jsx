import { useStore } from '../store'
import { Stars, Empty } from '../components/ui'
import { studentStats, wirdLabel, fmtDate, MARK_TYPES, toAr } from '../utils'

export default function StudentHistory() {
  const { db } = useStore()
  const { sessions } = studentStats(db, db.auth.studentId)
  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-brand-800">سجل الجلسات</h1>
      {!sessions.length && <Empty>لا توجد جلسات سابقة</Empty>}
      {sessions.map((x) => (
        <div key={x.id} className="card space-y-1.5">
          <div className="flex justify-between items-center">
            <div><b className="text-brand-800">{fmtDate(x.date)}</b> <span className="text-[11px] bg-gold-100 text-gold-600 rounded-full px-2 py-0.5 ms-1">{x.type === 'new' ? 'حفظ جديد' : 'مراجعة'}</span></div>
            <Stars value={x.rating} size="text-lg" />
          </div>
          <div className="text-xs text-gray-500">{wirdLabel(x.wird)}</div>
          <div className="flex gap-3 text-xs">{Object.entries(MARK_TYPES).map(([k, t]) => <span key={k} className="flex items-center gap-1"><i className={`w-2.5 h-2.5 rounded-full ${t.dot}`} />{t.label}: {toAr(x.counts[k])}</span>)}</div>
          {x.notes && <div className="bg-brand-50 rounded-xl p-3 text-sm text-brand-900">💬 {x.notes}</div>}
        </div>
      ))}
    </div>
  )
}
