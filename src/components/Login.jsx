import { useState } from 'react'
import { useStore } from '../store'

export default function Login() {
  const { db, login } = useStore()
  const [role, setRole] = useState('teacher')
  const [sid, setSid] = useState(db.students[0]?.id || '')
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')

  const submit = (e) => { e.preventDefault(); login(role, role === 'student' ? sid : null) }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-brand-900 to-brand-700">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-20 h-20 mx-auto rounded-full border-2 border-gold-400 flex items-center justify-center text-gold-300 font-quran text-3xl">﷽</div>
          <h1 className="font-quran text-5xl text-gold-300 mt-3 leading-snug">تبيان</h1>
          <p className="text-brand-100 text-sm mt-1">منصة متابعة تحفيظ القرآن الكريم</p>
        </div>

        <form onSubmit={submit} className="bg-paper rounded-3xl p-5 shadow-2xl border-2 border-gold-400/70 space-y-3">
          <div className="grid grid-cols-2 gap-2 bg-brand-50 p-1 rounded-xl">
            {[['teacher', 'معلم'], ['student', 'طالب']].map(([k, l]) => (
              <button type="button" key={k} onClick={() => setRole(k)}
                className={`py-2 rounded-lg text-sm font-bold transition ${role === k ? 'bg-brand-700 text-white shadow' : 'text-brand-700'}`}>{l}</button>
            ))}
          </div>
          {role === 'student' ? (
            <div><label className="label">اختر الطالب (تجريبي)</label>
              <select className="input" value={sid} onChange={(e) => setSid(e.target.value)}>
                {db.students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></div>
          ) : (
            <div><label className="label">اسم المستخدم</label>
              <input className="input" value={user} onChange={(e) => setUser(e.target.value)} placeholder="اتركه فارغاً للتجربة" /></div>
          )}
          <div><label className="label">كلمة المرور</label>
            <input type="password" className="input" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••" /></div>
          <button className="btn-primary w-full !py-3 text-base">تسجيل الدخول</button>

          <div className="relative text-center text-xs text-gray-500 py-1">
            <span className="bg-paper px-2 relative z-10">أو ادخل مباشرةً بالوضع التجريبي</span>
            <div className="absolute inset-x-0 top-1/2 border-t border-gold-300" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-gold" onClick={() => login('teacher')}>👳 تجربة كمعلم</button>
            <button type="button" className="btn-gold" disabled={!db.students.length} onClick={() => login('student', db.students[0]?.id)}>📖 تجربة كطالب</button>
          </div>
        </form>
      </div>
    </div>
  )
}



