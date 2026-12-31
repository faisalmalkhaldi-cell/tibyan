import { useState } from 'react'
import { useStore } from '../store'
import { Avatar } from '../components/ui'
import { STATUS, todayISO, fmtDate, toAr } from '../utils'

export default function Attendance() {
  const { db, setAttendance } = useStore()
  const [date, setDate] = useState(todayISO())
  const rec = (sid) => db.attendance.find((a) => a.studentId === sid && a.date === date)?.status
  const sum = Object.keys(STATUS).map((k) => [k, db.students.filter((s) => rec(s.id) === k).length])
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-800">سجل الحضور والغياب</h1>
        <input type="date" className="input !w-auto" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} />
      </div>
      <p className="text-sm text-gray-600">{fmtDate(date)}</p>
      <div className="grid grid-cols-4 gap-2">
        {sum.map(([k, n]) => <div key={k} className={`rounded-xl py-2 text-center ${STATUS[k].soft}`}><div className="text-xl font-bold">{toAr(n)}</div><div className="text-xs">{STATUS[k].label}</div></div>)}
      </div>
      <div className="card divide-y divide-gold-100 !p-0">
        {db.students.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-3 p-3">
            <Avatar name={s.name} size="w-9 h-9" /><span className="font-semibold flex-1 min-w-32">{s.name}</span>
            <div className="flex gap-1.5">
              {Object.entries(STATUS).map(([k, t]) => (
                <button key={k} onClick={() => setAttendance(s.id, date, rec(s.id) === k ? null : k)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${rec(s.id) === k ? t.cls : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>{t.label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
