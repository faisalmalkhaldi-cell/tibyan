import { useState } from 'react'
import { useStore } from '../store'
import { supabase, studentEmail } from '../supabase'

const msg = (e) => ({
  'Invalid login credentials': 'البريد/اسم المستخدم أو كلمة المرور غير صحيحة',
  'Email not confirmed': 'لم يتم تأكيد البريد بعد، افتح رسالة التفعيل في بريدك',
  'User already registered': 'هذا البريد مسجّل مسبقاً',
}[e.message] || e.message)

export default function Login() {
  const { db, login, signIn, signUp } = useStore()
  const [role, setRole] = useState('teacher')
  const [signup, setSignup] = useState(false)
  const [f, setF] = useState({ name: '', user: '', pass: '' })
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setInfo(''); setBusy(true)
    try {
      const email = role === 'student' ? studentEmail(f.user) : f.user.trim()
      if (role === 'teacher' && signup) {
        const r = await signUp(email, f.pass, f.name.trim())
        if (r === 'confirm') setInfo('تم إنشاء الحساب. افتح رسالة التأكيد في بريدك ثم سجّل الدخول.')
      } else await signIn(email, f.pass)
    } catch (ex) { setErr(msg(ex)) }
    setBusy(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-brand-900 to-brand-700">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="font-quran text-3xl text-gold-300 leading-loose">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
          <h1 className="font-quran text-5xl text-gold-300 mt-1 leading-snug">تبيان</h1>
          <p className="text-brand-100 text-sm mt-1">منصة متابعة تحفيظ القرآن الكريم</p>
        </div>

        <form onSubmit={submit} className="bg-paper rounded-3xl p-5 shadow-2xl border-2 border-gold-400/70 space-y-3">
          <div className="grid grid-cols-3 gap-1.5 bg-brand-50 p-1 rounded-xl">
            {[['teacher', 'معلم'], ['student', 'طالب'], ['admin', 'مدير']].map(([k, l]) => (
              <button type="button" key={k} onClick={() => { setRole(k); setSignup(false); setErr('') }}
                className={`py-2 rounded-lg text-sm font-bold transition ${role === k ? 'bg-brand-700 text-white shadow' : 'text-brand-700'}`}>{l}</button>
            ))}
          </div>
          {role === 'teacher' && signup && (
            <div><label className="label">الاسم</label><input className="input" required value={f.name} onChange={set('name')} /></div>
          )}
          <div><label className="label">{role === 'student' ? 'اسم المستخدم (يعطيك إياه معلمك)' : 'البريد الإلكتروني'}</label>
            <input className="input" dir="ltr" required type={role === 'student' ? 'text' : 'email'} autoCapitalize="none" value={f.user} onChange={set('user')} /></div>
          <div><label className="label">كلمة المرور</label>
            <input type="password" dir="ltr" className="input" required minLength={6} value={f.pass} onChange={set('pass')} /></div>
          {err && <p className="text-sm text-red-700 bg-red-50 rounded-lg p-2">{err}</p>}
          {info && <p className="text-sm text-brand-800 bg-brand-50 rounded-lg p-2">{info}</p>}
          <button disabled={busy || !supabase} className="btn-primary w-full !py-3 text-base">{busy ? '…' : role === 'teacher' && signup ? 'إنشاء حساب معلم' : 'تسجيل الدخول'}</button>
          {role === 'teacher' && (
            <button type="button" className="w-full text-sm text-brand-700 underline" onClick={() => { setSignup(!signup); setErr('') }}>
              {signup ? 'لدي حساب بالفعل' : 'معلم جديد؟ أنشئ حساباً'}
            </button>
          )}

          <div className="relative text-center text-xs text-gray-500 py-1">
            <span className="bg-paper px-2 relative z-10">أو جرّب بدون حساب (بيانات محلية على جهازك)</span>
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
