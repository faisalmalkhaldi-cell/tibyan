import { useState } from 'react'
import { useStore } from '../store'
import { Avatar, Empty, Ring, Stars, WirdPicker } from '../components/ui'
import { MARK_TYPES, STATUS, fmtDate, studentStats, toAr, wirdLabel } from '../utils'

export function AdminOverview({ go }) {
  const { db, refreshCloud } = useStore()
  const teachers = db.teachers || []
  const present = db.attendance.filter((a) => a.status === 'present' || a.status === 'late').length
  const attRate = db.attendance.length ? Math.round((present / db.attendance.length) * 100) : 0
  const recent = [...db.sessions].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6)
  const tName = (id) => teachers.find((t) => t.id === id)?.name || '—'
  const sName = (id) => db.students.find((s) => s.id === id)?.name || '—'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-brand-800">لوحة المدير العام</h1>
        <button className="btn-ghost" onClick={refreshCloud}>↻ تحديث البيانات</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['المدرسون', toAr(teachers.length), 'teachers'],
          ['جميع الطلاب', toAr(db.students.length), 'students'],
          ['إجمالي الجلسات', toAr(db.sessions.length), 'sessions'],
          ['نسبة الحضور', toAr(attRate) + '٪', null],
        ].map(([l, v, dest]) => (
          <button key={l} type="button" onClick={() => dest && go(dest)}
            className={`card text-center ${dest ? 'hover:border-gold-400 transition cursor-pointer' : 'cursor-default'}`}>
            <div className="text-3xl font-bold text-brand-700">{v}</div>
            <div className="text-xs text-gray-500 mt-1">{l}</div>
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-brand-800">المدرسون</h2>
            <button className="text-xs text-brand-700 underline" onClick={() => go('teachers')}>إدارة الكل</button>
          </div>
          {!teachers.length && <Empty>لا يوجد مدرسون بعد</Empty>}
          {teachers.map((t) => {
            const cnt = db.students.filter((s) => s.teacherId === t.id).length
            return (
              <div key={t.id} className="flex items-center gap-3 p-2 rounded-xl bg-brand-50/60">
                <Avatar name={t.name} size="w-9 h-9" />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-brand-800 truncate">{t.name}</div>
                  <div className="text-xs text-gray-500 truncate" dir="ltr">{t.email}</div>
                </div>
                <span className="text-xs bg-gold-100 text-gold-600 px-2 py-1 rounded-lg font-semibold">{toAr(cnt)} طالب</span>
              </div>
            )
          })}
        </div>

        <div className="card space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-brand-800">آخر الجلسات</h2>
            <button className="text-xs text-brand-700 underline" onClick={() => go('sessions')}>عرض الكل</button>
          </div>
          {!recent.length && <Empty>لا توجد جلسات بعد</Empty>}
          {recent.map((x) => (
            <div key={x.id} className="border border-gold-100 rounded-xl p-2.5 text-sm">
              <div className="flex justify-between items-center">
                <b>{sName(x.studentId)}</b>
                <Stars value={x.rating} size="text-sm" />
              </div>
              <div className="text-xs text-gray-500">المعلم: {tName(x.teacherId)} · {fmtDate(x.date)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AdminTeachers() {
  const { db, createTeacher, updateTeacher, deleteTeacher } = useStore()
  const teachers = db.teachers || []
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' })
  const [ef, setEf] = useState({ name: '', phone: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const list = teachers.filter((t) => t.name.includes(q) || t.email.toLowerCase().includes(q.toLowerCase()))

  const add = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    try {
      await createTeacher(f)
      setF({ name: '', email: '', phone: '', password: '' })
      setAdding(false)
      setMsg('تمت إضافة المدرس بنجاح ✓')
    } catch (ex) { setMsg('تعذّر الإضافة: ' + ex.message) }
    setBusy(false)
  }

  const startEdit = (t) => { setEditing(t.id); setEf({ name: t.name, phone: t.phone || '', password: '' }); setMsg('') }

  const saveEdit = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    try {
      await updateTeacher(editing, ef)
      setEditing(null)
      setMsg('تم تحديث بيانات المدرس ✓')
    } catch (ex) { setMsg('تعذّر التحديث: ' + ex.message) }
    setBusy(false)
  }

  const remove = async (t) => {
    const cnt = db.students.filter((s) => s.teacherId === t.id).length
    const ok = confirm(`حذف المدرس «${t.name}»؟${cnt ? `\nتحذير: سيُحذف أيضاً ${cnt} طالب وجميع جلساتهم وحساباتهم.` : ''}`)
    if (!ok) return
    setBusy(true); setMsg('')
    try { await deleteTeacher(t.id); setMsg('تم حذف المدرس ✓') } catch (ex) { setMsg('تعذّر الحذف: ' + ex.message) }
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-800">المدرسون <span className="text-gold-600 text-lg">({toAr(teachers.length)})</span></h1>
        <div className="flex gap-2">
          <input className="input !w-48" placeholder="بحث بالاسم أو البريد…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-primary" onClick={() => { setAdding(true); setMsg('') }}>＋ إضافة مدرس</button>
        </div>
      </div>

      {msg && <p className="text-sm bg-brand-50 text-brand-800 rounded-xl p-2.5">{msg}</p>}

      {adding && (
        <form onSubmit={add} className="card space-y-3 border-gold-400">
          <h3 className="font-bold text-brand-800">إضافة مدرس جديد</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className="label">اسم المدرس *</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label">البريد الإلكتروني *</label><input type="email" dir="ltr" className="input" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label">كلمة المرور (٦ أحرف فأكثر) *</label><input type="text" dir="ltr" minLength={6} className="input" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
            <div><label className="label">الجوال (اختياري)</label><input dir="ltr" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div className="flex gap-2">
            <button disabled={busy} className="btn-primary">{busy ? '…' : 'إنشاء الحساب'}</button>
            <button type="button" className="btn-ghost" onClick={() => setAdding(false)}>إلغاء</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {!list.length && <Empty>لا يوجد مدرسون مطابقون</Empty>}
        {list.map((t) => {
          const stuCount = db.students.filter((s) => s.teacherId === t.id).length
          const sesCount = db.sessions.filter((x) => x.teacherId === t.id).length
          return (
            <div key={t.id} className="card space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar name={t.name} size="w-12 h-12 text-lg" />
                <div className="flex-1 min-w-48">
                  <div className="font-bold text-brand-800">{t.name}</div>
                  <div className="text-xs text-gray-500" dir="ltr">{t.email}{t.phone ? ` · ${t.phone}` : ''}</div>
                  <div className="text-xs text-brand-700 mt-1">{toAr(stuCount)} طالب · {toAr(sesCount)} جلسة</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost !py-1.5" onClick={() => startEdit(t)}>تعديل</button>
                  <button disabled={busy} className="btn-danger !py-1.5" onClick={() => remove(t)}>حذف</button>
                </div>
              </div>

              {editing === t.id && (
                <form onSubmit={saveEdit} className="border-t border-gold-100 pt-3 grid sm:grid-cols-3 gap-2 items-end">
                  <div><label className="label">الاسم</label><input className="input" required value={ef.name} onChange={(e) => setEf({ ...ef, name: e.target.value })} /></div>
                  <div><label className="label">الجوال</label><input dir="ltr" className="input" value={ef.phone} onChange={(e) => setEf({ ...ef, phone: e.target.value })} /></div>
                  <div><label className="label">كلمة مرور جديدة (اتركها فارغة بلا تغيير)</label><input dir="ltr" minLength={6} className="input" value={ef.password} onChange={(e) => setEf({ ...ef, password: e.target.value })} /></div>
                  <div className="sm:col-span-3 flex gap-2">
                    <button disabled={busy} className="btn-primary !py-1.5">{busy ? '…' : 'حفظ التعديلات'}</button>
                    <button type="button" className="btn-ghost !py-1.5" onClick={() => setEditing(null)}>إلغاء</button>
                  </div>
                </form>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AdminStudents() {
  const { db, addStudent, updateStudent, removeStudent, setStudentAccount, deleteSession } = useStore()
  const teachers = db.teachers || []
  const [teacherFilter, setTeacherFilter] = useState('all')
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [selected, setSelected] = useState(null)
  const [msg, setMsg] = useState('')

  // Add student state
  const [nf, setNf] = useState({ name: '', age: '', level: 'مبتدئ', phone: '', teacherId: teachers[0]?.id || '', user: '', pass: '' })
  const [nwird, setNwird] = useState({ fromSurah: 1, fromAyah: 1, toSurah: 1, toAyah: 7 })

  const tName = (id) => teachers.find((t) => t.id === id)?.name || 'غير محدد'
  const list = db.students.filter((s) => (teacherFilter === 'all' || s.teacherId === teacherFilter) && s.name.includes(q))

  const createStu = async (e) => {
    e.preventDefault(); setMsg('')
    if (!nf.name.trim() || !nf.teacherId) return
    const id = addStudent({ name: nf.name.trim(), age: +nf.age || null, level: nf.level, phone: nf.phone, teacherId: nf.teacherId, wird: nwird })
    if (nf.user && nf.pass) {
      try { await setStudentAccount(id, nf.user, nf.pass) } catch (ex) { setMsg('أُضيف الطالب لكن تعذّر إنشاء حسابه: ' + ex.message); return }
    }
    setNf({ name: '', age: '', level: 'مبتدئ', phone: '', teacherId: teachers[0]?.id || '', user: '', pass: '' })
    setAdding(false)
    setMsg('تمت إضافة الطالب ✓')
  }

  const cur = db.students.find((s) => s.id === selected)
  if (cur) return <AdminStudentDetail student={cur} teachers={teachers} onBack={() => setSelected(null)} onUpdate={updateStudent} onRemove={(id) => { removeStudent(id); setSelected(null) }} onSetAccount={setStudentAccount} onDeleteSession={deleteSession} />

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-800">جميع الطلاب <span className="text-gold-600 text-lg">({toAr(list.length)})</span></h1>
        <div className="flex flex-wrap gap-2">
          <select className="input !w-auto" value={teacherFilter} onChange={(e) => setTeacherFilter(e.target.value)}>
            <option value="all">كل المدرسين</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input className="input !w-44" placeholder="بحث بالاسم…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-primary" disabled={!teachers.length} onClick={() => { setNf((x) => ({ ...x, teacherId: x.teacherId || teachers[0]?.id || '' })); setAdding(true) }}>＋ إضافة طالب</button>
        </div>
      </div>

      {msg && <p className="text-sm bg-brand-50 text-brand-800 rounded-xl p-2.5">{msg}</p>}

      {adding && (
        <form onSubmit={createStu} className="card space-y-3 border-gold-400">
          <h3 className="font-bold text-brand-800">إضافة طالب جديد</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className="label">اسم الطالب *</label><input className="input" required value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} /></div>
            <div><label className="label">المعلم المسؤول *</label>
              <select className="input" required value={nf.teacherId} onChange={(e) => setNf({ ...nf, teacherId: e.target.value })}>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select></div>
            <div><label className="label">العمر</label><input type="number" className="input" value={nf.age} onChange={(e) => setNf({ ...nf, age: e.target.value })} /></div>
            <div><label className="label">المستوى</label>
              <select className="input" value={nf.level} onChange={(e) => setNf({ ...nf, level: e.target.value })}><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select></div>
            <div><label className="label">جوال ولي الأمر</label><input dir="ltr" className="input" value={nf.phone} onChange={(e) => setNf({ ...nf, phone: e.target.value })} /></div>
          </div>
          <div><span className="label">الورد الابتدائي</span><WirdPicker value={nwird} onChange={setNwird} /></div>
          <div className="grid sm:grid-cols-2 gap-3 bg-gold-100/50 rounded-xl p-3">
            <div className="sm:col-span-2 text-xs text-gray-600">حساب دخول الطالب (اختياري)</div>
            <div><label className="label">اسم المستخدم (إنجليزي)</label><input dir="ltr" className="input" value={nf.user} onChange={(e) => setNf({ ...nf, user: e.target.value })} /></div>
            <div><label className="label">كلمة المرور</label><input dir="ltr" className="input" value={nf.pass} onChange={(e) => setNf({ ...nf, pass: e.target.value })} /></div>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary">إضافة</button>
            <button type="button" className="btn-ghost" onClick={() => setAdding(false)}>إلغاء</button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((s) => {
          const st = studentStats(db, s.id)
          return (
            <div key={s.id} className="card hover:shadow-md transition space-y-2">
              <div className="flex items-center gap-3">
                <Avatar name={s.name} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-brand-800 truncate">{s.name}</div>
                  <div className="text-xs text-gray-500 truncate">المعلم: {tName(s.teacherId)}</div>
                  <div className="text-xs text-gray-400">{s.level} · {toAr(st.sessions.length)} جلسة</div>
                </div>
                <Ring value={s.wirdDone} size={56} />
              </div>
              <p className="text-xs text-gray-600 line-clamp-1">{wirdLabel(s.wird)}</p>
              <div className="flex gap-2">
                <button className="btn-primary flex-1 !py-1.5" onClick={() => setSelected(s.id)}>عرض وتعديل</button>
                <button className="btn-danger !py-1.5" onClick={() => confirm(`حذف الطالب «${s.name}» وجميع بياناته؟`) && removeStudent(s.id)}>حذف</button>
              </div>
            </div>
          )
        })}
        {!list.length && <Empty>لا يوجد طلاب</Empty>}
      </div>
    </div>
  )
}

function AdminStudentDetail({ student, teachers, onBack, onUpdate, onRemove, onSetAccount, onDeleteSession }) {
  const { db } = useStore()
  const [f, setF] = useState({
    name: student.name, age: student.age || '', level: student.level || 'مبتدئ', phone: student.phone || '',
    teacherId: student.teacherId || '', wirdDone: student.wirdDone || 0,
  })
  const [wird, setWird] = useState(student.wird || { fromSurah: 1, fromAyah: 1, toSurah: 1, toAyah: 7 })
  const [acc, setAcc] = useState({ u: '', p: '' })
  const [msg, setMsg] = useState('')
  const st = studentStats(db, student.id)
  const att = db.attendance.filter((a) => a.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)

  const save = (e) => {
    e.preventDefault()
    onUpdate(student.id, { ...f, age: +f.age || null, wird })
    setMsg('تم حفظ تعديلات الطالب ✓')
  }

  const saveAcc = async (e) => {
    e.preventDefault(); setMsg('')
    try { await onSetAccount(student.id, acc.u, acc.p); setAcc({ u: '', p: '' }); setMsg('تم تحديث حساب دخول الطالب ✓') }
    catch (ex) { setMsg('تعذّر: ' + ex.message) }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button className="btn-ghost" onClick={onBack}>→ رجوع لقائمة الطلاب</button>
        <button className="btn-danger" onClick={() => confirm(`حذف الطالب «${student.name}» وجميع بياناته وحسابه؟`) && onRemove(student.id)}>حذف الطالب نهائياً</button>
      </div>

      {msg && <p className="text-sm bg-brand-50 text-brand-800 rounded-xl p-2.5">{msg}</p>}

      <form onSubmit={save} className="card space-y-3">
        <h2 className="font-bold text-lg text-brand-800">تعديل بيانات الطالب: {student.name}</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="label">الاسم</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label">المعلم المسؤول</label>
            <select className="input" value={f.teacherId} onChange={(e) => setF({ ...f, teacherId: e.target.value })}>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select></div>
          <div><label className="label">العمر</label><input type="number" className="input" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} /></div>
          <div><label className="label">المستوى</label>
            <select className="input" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select></div>
          <div><label className="label">جوال ولي الأمر</label><input dir="ltr" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          <div><label className="label">إنجاز الورد: {toAr(f.wirdDone)}٪</label>
            <input type="range" min="0" max="100" step="5" value={f.wirdDone} onChange={(e) => setF({ ...f, wirdDone: +e.target.value })} className="w-full accent-brand-700 mt-2" /></div>
        </div>
        <div><span className="label">الورد الحالي</span><WirdPicker value={wird} onChange={setWird} /></div>
        <button className="btn-primary">حفظ التعديلات</button>
      </form>

      <form onSubmit={saveAcc} className="card space-y-2">
        <h3 className="font-bold text-brand-800">حساب دخول الطالب {student.userId ? '(مفعّل)' : '(غير مُنشأ)'}</h3>
        <div className="grid sm:grid-cols-3 gap-2 items-end">
          {!student.userId && <div><label className="label">اسم المستخدم (إنجليزي)</label><input dir="ltr" required className="input" value={acc.u} onChange={(e) => setAcc({ ...acc, u: e.target.value })} /></div>}
          <div><label className="label">{student.userId ? 'كلمة مرور جديدة' : 'كلمة المرور'}</label><input dir="ltr" required minLength={6} className="input" value={acc.p} onChange={(e) => setAcc({ ...acc, p: e.target.value })} /></div>
          <button className="btn-gold">{student.userId ? 'تغيير كلمة المرور' : 'إنشاء الحساب'}</button>
        </div>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card space-y-2">
          <h3 className="font-bold text-brand-800">جلسات التسميع ({toAr(st.sessions.length)})</h3>
          {!st.sessions.length && <Empty>لا توجد جلسات</Empty>}
          {st.sessions.map((x) => (
            <div key={x.id} className="border border-gold-100 rounded-xl p-2.5 text-sm space-y-1">
              <div className="flex justify-between items-center">
                <b>{fmtDate(x.date)}</b>
                <div className="flex items-center gap-2">
                  <Stars value={x.rating} size="text-sm" />
                  <button className="text-xs text-red-600 hover:underline" onClick={() => confirm('حذف هذه الجلسة؟') && onDeleteSession(x.id)}>حذف</button>
                </div>
              </div>
              <div className="text-xs text-gray-500">{wirdLabel(x.wird)}</div>
              {x.notes && <p className="text-xs text-gray-700">{x.notes}</p>}
            </div>
          ))}
        </div>

        <div className="card space-y-2">
          <h3 className="font-bold text-brand-800">سجل الحضور ({toAr(st.attRate)}٪)</h3>
          {att.length ? (
            <div className="flex flex-wrap gap-2">
              {att.map((a) => <span key={a.id} className={`text-xs px-2 py-1 rounded-lg ${STATUS[a.status].soft}`}>{fmtDate(a.date)} · {STATUS[a.status].label}</span>)}
            </div>
          ) : <Empty>لا يوجد سجل</Empty>}
        </div>
      </div>
    </div>
  )
}

export function AdminSessions() {
  const { db, deleteSession } = useStore()
  const teachers = db.teachers || []
  const [tf, setTf] = useState('all')
  const tName = (id) => teachers.find((t) => t.id === id)?.name || '—'
  const sName = (id) => db.students.find((s) => s.id === id)?.name || '—'
  const list = [...db.sessions]
    .filter((x) => tf === 'all' || x.teacherId === tf)
    .sort((a, b) => b.createdAt - a.createdAt)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-brand-800">سجل الجلسات <span className="text-gold-600 text-lg">({toAr(list.length)})</span></h1>
        <select className="input !w-auto" value={tf} onChange={(e) => setTf(e.target.value)}>
          <option value="all">كل المدرسين</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      {!list.length && <Empty>لا توجد جلسات</Empty>}
      <div className="space-y-2.5">
        {list.map((x) => (
          <div key={x.id} className="card space-y-1.5">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <b className="text-brand-800">{sName(x.studentId)}</b>
                <span className="text-xs text-gray-500 ms-2">المعلم: {tName(x.teacherId)}</span>
                <span className="text-[11px] bg-gold-100 text-gold-600 rounded-full px-2 py-0.5 ms-2">{x.type === 'new' ? 'حفظ جديد' : 'مراجعة'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Stars value={x.rating} size="text-base" />
                <button className="btn-danger !px-2.5 !py-1 text-xs" onClick={() => confirm('حذف الجلسة؟') && deleteSession(x.id)}>حذف</button>
              </div>
            </div>
            <div className="text-xs text-gray-500">{fmtDate(x.date)} · {wirdLabel(x.wird)}</div>
            <div className="flex gap-3 text-xs">
              {Object.entries(MARK_TYPES).map(([k, t]) => <span key={k} className={t.text}>{t.label}: {toAr(x.counts?.[k] || 0)}</span>)}
            </div>
            {x.notes && <div className="bg-brand-50 rounded-xl p-2.5 text-sm text-brand-900">💬 {x.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
