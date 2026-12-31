import { useState } from 'react'
import { useStore } from '../store'
import MushafPage, { Legend } from '../components/MushafPage'
import WordMenu from '../components/WordMenu'
import { PageNav } from '../components/ui'
import { mergedMarks, countMarks, toAr } from '../utils'

export default function StudentMushaf() {
  const { db } = useStore()
  const s = db.students.find((x) => x.id === db.auth.studentId)
  const [page, setPage] = useState(s?.lastPage || 1)
  const [hide, setHide] = useState(false)
  const [menu, setMenu] = useState(null)
  const marks = mergedMarks(db.sessions.filter((x) => x.studentId === s.id))
  const c = countMarks(marks)
  return (
    <div className="max-w-2xl mx-auto">
      <PageNav page={page} setPage={setPage} />
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
        <Legend />
        <button className={hide ? 'btn-gold' : 'btn-primary'} onClick={() => setHide(!hide)}>{hide ? '👁 إظهار العلامات' : '🙈 إخفاء العلامات (تدريب ذاتي)'}</button>
      </div>
      <MushafPage page={page} marks={marks} hideMarks={hide} onWord={(word, rect) => !hide && setMenu({ word, rect })} />
      <p className="text-xs text-gray-500 mt-3 text-center">إجمالي علاماتك: {toAr(c.hifz)} حفظ · {toAr(c.hesitation)} تردد · {toAr(c.tajweed)} تجويد — اضغط على كلمة ملوّنة لعرض الملاحظة</p>
      {menu && <WordMenu readOnly word={menu.word} rect={menu.rect} mark={marks[menu.word.key]} onClose={() => setMenu(null)} />}
    </div>
  )
}
