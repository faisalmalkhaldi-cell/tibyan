import { useStore } from '../store'
import { Avatar, Stars } from '../components/ui'
import { studentStats, toAr } from '../utils'

export default function Reports({ onOpen }) {
  const { db } = useStore()
  const rows = db.students.map((s) => ({ s, st: studentStats(db, s.id) }))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-brand-800">تقارير تقدّم الطلاب</h1>
      <div className="card !p-0 overflow-x-auto">
        <table className="w-full text-sm min-w-[540px]">
          <thead className="bg-brand-800 text-gold-300 text-xs"><tr>
            {['الطالب', 'الجلسات', 'التقييم', 'الأخطاء', 'الترددات', 'الحضور', 'إنجاز الورد'].map((h) => <th key={h} className="p-3 text-start font-semibold">{h}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-gold-100">
            {rows.map(({ s, st }) => (
              <tr key={s.id} className="hover:bg-brand-50 cursor-pointer" onClick={() => onOpen(s.id)}>
                <td className="p-3"><div className="flex items-center gap-2"><Avatar name={s.name} size="w-8 h-8" /><b>{s.name}</b></div></td>
                <td className="p-3">{toAr(st.sessions.length)}</td>
                <td className="p-3"><Stars value={st.avgRating} size="text-sm" /></td>
                <td className="p-3 text-red-700 font-bold">{toAr(st.errors)}</td>
                <td className="p-3 text-orange-600 font-bold">{toAr(st.hesitations)}</td>
                <td className="p-3">{toAr(st.attRate)}٪ <span className="text-xs text-gray-400">({toAr(st.absent)} غياب)</span></td>
                <td className="p-3"><div className="h-2 w-24 bg-brand-100 rounded-full overflow-hidden"><div className="h-full bg-gold-500" style={{ width: `${s.wirdDone}%` }} /></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

