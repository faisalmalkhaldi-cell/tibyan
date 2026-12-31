import { useEffect, useState } from 'react'
import { useStore } from '../store'
import MushafPage, { Legend } from '../components/MushafPage'
import WordMenu from '../components/WordMenu'
import { PageNav, Stars, WirdPicker } from '../components/ui'
import { MARK_TYPES, countMarks, toAr } from '../utils'

export default function Recitation({ studentId, setStudentId, onDone }) {
  const { db, saveSession } = useStore()
  const student = db.students.find((s) => s.id === studentId)
  const [page, setPage] = useState(1)
  const [marks, setMarks] = useState({})
  const [menu, setMenu] = useState(null)
  const [type, setType] = useState('new')
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const [wirdDone, setWirdDone] = useState(0)
  const [next, setNext] = useState(null)

  useEffect(() => {
    if (student) { setPage(student.lastPage || 1); setMarks({}); setRating(0); setNotes(''); setWirdDone(student.wirdDone || 0); setNext(student.wird); setType('new') }
  }, [studentId])

  if (!student) {
    return (
      <div className="card max-w-lg mx-auto text-center space-y-3">
        <h2 className="text-xl font-bold text-brand-800">بدء جلسة تسميع</h2>
        <p className="text-sm text-gray-600">اختر الطالب للبدء:</p>
        <div className="grid gap-2">{db.students.map((s) => <button key={s.id} className="btn-ghost !justify-start" onClick={() => setStudentId(s.id)}>{s.name}</button>)}</div>
      </div>
    )
  }

  const counts = countMarks(marks)
  const apply = (m) => { setMarks((p) => ({ ...p, [menu.word.key]: m })); setMenu(null) }
  const remove = () => { setMarks(({ [menu.word.key]: _, ...r }) => r); setMenu(null) }

  const finish = () => {
    saveSession({ studentId, type, rating, notes, marks, counts, page, wird: student.wird, wirdDone }, next)
    onDone(studentId)
  }

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0 gap-4 items-start">
      <div>
        <PageNav page={page} setPage={setPage} />
        <MushafPage page={page} marks={marks} onWord={(word, rect) => setMenu({ word, rect })} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Legend /><span className="text-xs text-gray-500">اضغط على أي كلمة لتعليمها</span>
        </div>
      </div>

      <aside className="card space-y-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between">
          <div><div className="text-xs text-gray-500">جلسة التسميع</div><div className="font-bold text-brand-800">{student.name}</div></div>
          <select className="input !w-auto !py-1" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            {db.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-1 bg-brand-50 p-1 rounded-xl">
          {[['new', 'حفظ جديد'], ['review', 'مراجعة']].map(([k, l]) => (
            <button key={k} onClick={() => setType(k)} className={`py-1.5 rounded-lg text-sm font-bold ${type === k ? 'bg-brand-700 text-white' : 'text-brand-700'}`}>{l}</button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {Object.entries(MARK_TYPES).map(([k, t]) => (
            <div key={k} className="rounded-xl bg-gray-50 py-2"><div className={`text-2xl font-bold ${t.text}`}>{toAr(counts[k])}</div><div className="text-[11px] text-gray-600">{t.label}</div></div>
          ))}
        </div>

        <div><span className="label">تقييم الجلسة</span><Stars value={rating} onChange={setRating} size="text-3xl" /></div>
        <div><label className="label">ملاحظات المعلم</label>
          <textarea rows="3" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="اكتب ملاحظاتك للطالب…" /></div>

        <div><label className="label">إنجاز الورد الحالي: {toAr(wirdDone)}٪</label>
          <input type="range" min="0" max="100" step="5" value={wirdDone} onChange={(e) => setWirdDone(+e.target.value)} className="w-full accent-brand-700" /></div>

        <div><span className="label !text-gold-600">الورد القادم</span>{next && <WirdPicker value={next} onChange={setNext} />}</div>

        <button className="btn-primary w-full !py-3" onClick={finish}>✓ حفظ وإنهاء الجلسة</button>
      </aside>

      {menu && <WordMenu word={menu.word} rect={menu.rect} mark={marks[menu.word.key]} onApply={apply} onRemove={remove} onClose={() => setMenu(null)} />}
    </div>
  )
}

