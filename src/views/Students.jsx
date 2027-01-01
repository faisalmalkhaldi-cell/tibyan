import { useState } from 'react'
import { useStore } from '../store'
import { Avatar, Stars, Ring, Empty, WirdPicker } from '../components/ui'
import { studentStats, wirdLabel, fmtDate, MARK_TYPES, STATUS, toAr } from '../utils'

export function ErrorBars({ sessions }) {
  const list = [...sessions].reverse().slice(-10)
  const max = Math.max(1, ...list.map((s) => s.counts.hifz + s.counts.hesitation + s.counts.tajweed))
  if (!list.length) return <Empty>لا توجد جلسات بعد</Empty>
  return (
    <div className="flex items-end gap-2 h-32">
      {list.map((s) => (
        <div key={s.id} className="flex-1 flex flex-col justify-end h-full items-center gap-1" title={fmtDate(s.date)}>
          <div className="w-full max-w-8 flex flex-col-reverse rounded overflow-hidden" style={{ height: `${((s.counts.hifz + s.counts.hesitation + s.counts.tajweed) / max) * 100}%` }}>
            {['hifz', 'hesitation', 'tajweed'].map((k) => s.counts[k] > 0 && <div key={k} className={MARK_TYPES[k].dot} style={{ flex: s.counts[k] }} />)}
          </div>
          <span className="text-[10px] text-gray-500">{toAr(new Date(s.date).getDate())}</span>
        </div>
      ))}
    </div>
  )
}

function AddStudent({ onClose }) {
  const { addStudent, isCloud, setStudentAccount } = useStore()
  const [acc, setAcc] = useState({ user: '', pass: '' })
  const [err, setErr] = useState('')
  const [f, setF] = useState({ name: '', age: '', level: 'مبتدئ', phone: '' })
  const [wird, setWird] = useState({ fromSurah: 1, fromAyah: 1, toSurah: 1, toAyah: 7 })
  const submit = async (e) => {
    e.preventDefault()
    if (!f.name.trim()) return
    const id = addStudent({ ...f, name: f.name.trim(), age: +f.age || null, wird })
    if (isCloud && acc.user && acc.pass) {
      try { await setStudentAccount(id, acc.user, acc.pass) } catch (ex) { setErr('أُضيف الطالب لكن تعذّر إنشاء حسابه: ' + ex.message); return }
    }
    onClose()
  }
  return (
    <form onSubmit={submit} className="card space-y-3 border-gold-400">
      <h3 className="font-bold text-brand-800">إضافة طالب جديد</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><label className="label">اسم الطالب *</label><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">العمر</label><input type="number" className="input" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} /></div>
        <div><label className="label">المستوى</label>
          <select className="input" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}><option>مبتدئ</option><option>متوسط</option><option>متقدم</option></select></div>
        <div><label className="label">جوال ولي الأمر</label><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
      </div>
      <div><span className="label">الورد الابتدائي</span><WirdPicker value={wird} onChange={setWird} /></div>
      {isCloud && (
        <div className="grid sm:grid-cols-2 gap-3 bg-gold-100/50 rounded-xl p-3">
          <div className="sm:col-span-2 text-xs text-gray-600">حساب دخول الطالب (اختياري، يمكن إضافته لاحقاً من ملفه)</div>
          <div><label className="label">اسم المستخدم (إنجليزي)</label><input dir="ltr" className="input" value={acc.user} onChange={(e) => setAcc({ ...acc, user: e.target.value })} placeholder="ahmad_12" /></div>
          <div><label className="label">كلمة المرور (٦ أحرف فأكثر)</label><input dir="ltr" className="input" value={acc.pass} onChange={(e) => setAcc({ ...acc, pass: e.target.value })} /></div>
        </div>
      )}
      {err && <p className="text-sm text-red-700">{err}</p>}
      <div className="flex gap-2"><button className="btn-primary">إضافة</button><button type="button" className="btn-ghost" onClick={onClose}>إلغاء</button></div>
    </form>
  )
}

function AccountBox({ student }) {
  const { setStudentAccount, isCloud } = useStore()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [m, setM] = useState('')
  if (!isCloud) return null
  const go = async (e) => {
    e.preventDefault(); setM('')
    try { await setStudentAccount(student.id, u, p); setM('تم الحفظ ✓'); setP('') } catch (ex) { setM('تعذّر: ' + ex.message) }
  }
  return (
    <form onSubmit={go} className="card space-y-2">
      <h3 className="font-bold text-brand-800">حساب دخول الطالب {student.userId ? '(مفعّل)' : '(غير مُنشأ)'}</h3>
      <div className="grid sm:grid-cols-3 gap-2 items-end">
        {!student.userId && <div><label className="label">اسم المستخدم (إنجليزي)</label><input dir="ltr" required className="input" value={u} onChange={(e) => setU(e.target.value)} /></div>}
        <div><label className="label">{student.userId ? 'كلمة مرور جديدة' : 'كلمة المرور'}</label><input dir="ltr" required minLength={6} className="input" value={p} onChange={(e) => setP(e.target.value)} /></div>
        <button className="btn-primary">{student.userId ? 'تغيير كلمة المرور' : 'إنشاء الحساب'}</button>
      </div>
      {m && <p className="text-sm text-brand-700">{m}</p>}
    </form>
  )
}

function Profile({ id, onBack, onRecite }) {
  const { db, removeStudent } = useStore()
  const s = db.students.find((x) => x.id === id)
  if (!s) return null
  const st = studentStats(db, id)
  const att = db.attendance.filter((a) => a.studentId === id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10)
  const reviews = st.sessions.filter((x) => x.type === 'review')
  const news = st.sessions.filter((x) => x.type === 'new')
  const SessionRow = ({ x }) => (
    <div className="border border-gold-100 rounded-xl p-3 text-sm">
      <div className="flex justify-between items-center"><b>{fmtDate(x.date)}</b><Stars value={x.rating} size="text-base" /></div>
      <div className="text-xs text-gray-500 mt-0.5">{wirdLabel(x.wird)}</div>
      <div className="flex gap-3 mt-1 text-xs">{Object.entries(MARK_TYPES).map(([k, t]) => <span key={k} className={t.text}>{t.label}: {toAr(x.counts[k])}</span>)}</div>
      {x.notes && <p className="mt-1 text-gray-700">{x.notes}</p>}
    </div>
  )
  return (
    <div className="space-y-4">
      <button className="btn-ghost" onClick={onBack}>→ رجوع للقائمة</button>
      <div className="card flex flex-wrap items-center gap-4">
        <Avatar name={s.name} size="w-16 h-16 text-2xl" />
        <div className="flex-1 min-w-48">
          <h2 className="text-xl font-bold text-brand-800">{s.name}</h2>
          <p className="text-sm text-gray-500">{s.age ? `${toAr(s.age)} سنة · ` : ''}{s.level}{s.phone ? ` · ${s.phone}` : ''}</p>
          <p className="text-sm mt-1">الورد الحالي: <b className="text-brand-700">{wirdLabel(s.wird)}</b></p>
        </div>
        <Ring value={s.wirdDone} size={96} label="الورد" />
        <div className="flex flex-col gap-2">
          <button className="btn-primary" onClick={() => onRecite(id)}>▶ بدء جلسة تسميع</button>
          <button className="btn-danger" onClick={() => confirm('حذف الطالب وجميع بياناته؟') && (removeStudent(id), onBack())}>حذف الطالب</button>
        </div>
      </div>

      <AccountBox student={s} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[['الجلسات', toAr(st.sessions.length)], ['متوسط التقييم', toAr(st.avgRating.toFixed(1))], ['نسبة الحضور', toAr(st.attRate) + '٪'], ['أخطاء / ترددات', `${toAr(st.errors)} / ${toAr(st.hesitations)}`]].map(([l, v]) => (
          <div key={l} className="card text-center"><div className="text-2xl font-bold text-brand-700">{v}</div><div className="text-xs text-gray-500">{l}</div></div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card"><h3 className="font-bold text-brand-800 mb-3">تطور الأخطاء (آخر الجلسات)</h3><ErrorBars sessions={st.sessions} /></div>
        <div className="card"><h3 className="font-bold text-brand-800 mb-3">الحضور والغياب</h3>
          {att.length ? <div className="flex flex-wrap gap-2">{att.map((a) => <span key={a.id} className={`text-xs px-2 py-1 rounded-lg ${STATUS[a.status].soft}`}>{fmtDate(a.date)} · {STATUS[a.status].label}</span>)}</div> : <Empty>لا يوجد سجل</Empty>}
        </div>
        <div className="card"><h3 className="font-bold text-brand-800 mb-3">الحفظ الجديد</h3><div className="space-y-2">{news.length ? news.slice(0, 4).map((x) => <SessionRow key={x.id} x={x} />) : <Empty>لا يوجد</Empty>}</div></div>
        <div className="card"><h3 className="font-bold text-brand-800 mb-3">المراجعة</h3><div className="space-y-2">{reviews.length ? reviews.slice(0, 4).map((x) => <SessionRow key={x.id} x={x} />) : <Empty>لا يوجد</Empty>}</div></div>
      </div>
    </div>
  )
}

export default function Students({ profile, setProfile, onRecite }) {
  const { db } = useStore()
  const [adding, setAdding] = useState(false)
  const [q, setQ] = useState('')
  if (profile) return <Profile id={profile} onBack={() => setProfile(null)} onRecite={onRecite} />
  const list = db.students.filter((s) => s.name.includes(q))
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-800">الطلاب <span className="text-gold-600 text-lg">({toAr(db.students.length)})</span></h1>
        <div className="flex gap-2"><input className="input !w-44" placeholder="بحث بالاسم…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-primary" onClick={() => setAdding(true)}>＋ إضافة طالب</button></div>
      </div>
      {adding && <AddStudent onClose={() => setAdding(false)} />}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((s) => {
          const st = studentStats(db, s.id)
          return (
            <div key={s.id} className="card hover:shadow-md transition">
              <button className="flex items-center gap-3 w-full text-start" onClick={() => setProfile(s.id)}>
                <Avatar name={s.name} />
                <div className="min-w-0"><div className="font-bold text-brand-800 truncate">{s.name}</div><div className="text-xs text-gray-500">{s.level} · {toAr(st.sessions.length)} جلسة</div></div>
                <div className="ms-auto"><Ring value={s.wirdDone} size={56} /></div>
              </button>
              <p className="text-xs text-gray-600 mt-2 line-clamp-1">{wirdLabel(s.wird)}</p>
              <div className="flex gap-2 mt-3">
                <button className="btn-ghost flex-1 !py-1.5" onClick={() => setProfile(s.id)}>ملف الطالب</button>
                <button className="btn-primary flex-1 !py-1.5" onClick={() => onRecite(s.id)}>تسميع</button>
              </div>
            </div>
          )
        })}
        {!list.length && <Empty>لا يوجد طلاب مطابقون</Empty>}
      </div>
    </div>
  )
}
