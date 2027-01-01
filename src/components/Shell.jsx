import { useStore } from '../store'

export default function Shell({ tabs, tab, setTab, children }) {
  const { db, login, logout, resetDemo, isCloud, syncError, clearError } = useStore()
  const { role, studentId } = db.auth
  const student = db.students.find((s) => s.id === studentId)
  const who = role === 'student' ? student?.name : db.teacher.name
  const roleTitle = role === 'admin' ? 'لوحة المدير' : role === 'teacher' ? 'لوحة المعلم' : 'لوحة الطالب'

  const switchRole = () => (role === 'teacher' ? db.students[0] && login('student', db.students[0].id) : login('teacher'))

  return (
    <div className="min-h-screen md:flex">
      {/* الشريط الجانبي (تابلت/حاسوب) */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-brand-800 text-brand-100 p-4 sticky top-0 h-screen">
        <div className="text-center py-4 border-b border-gold-500/40">
          <div className="font-quran text-4xl text-gold-300">تبيان</div>
          <div className="text-xs mt-1">{roleTitle}</div>
        </div>
        <nav className="mt-4 space-y-1 flex-1">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'bg-gold-500 text-white' : 'hover:bg-brand-700'}`}>
              <span className="text-lg">{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
        {!isCloud && (
          <button className="btn bg-brand-700 hover:bg-brand-600 text-gold-300 w-full mb-2" onClick={switchRole}>
            ⇄ التبديل إلى {role === 'teacher' ? 'الطالب' : 'المعلم'} (تجريبي)
          </button>
        )}
        <button className="btn bg-transparent text-brand-200 hover:bg-brand-700 w-full" onClick={logout}>تسجيل الخروج</button>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-brand-800 md:bg-paper md:border-b md:border-gold-100 text-white md:text-brand-800 px-4 py-2.5 flex items-center justify-between">
          <div>
            <div className="font-quran text-2xl md:hidden text-gold-300 leading-snug">تبيان</div>
            <div className="text-sm font-bold md:text-base">مرحباً، {who}</div>
          </div>
          <div className="flex gap-2 md:hidden">
            {!isCloud && <button className="btn bg-brand-700 text-gold-300 !px-3 !py-1.5 text-xs" onClick={switchRole}>⇄ {role === 'teacher' ? 'طالب' : 'معلم'}</button>}
            <button className="btn bg-brand-700 text-white !px-3 !py-1.5 text-xs" onClick={logout}>خروج</button>
          </div>
          {isCloud
            ? <span className="hidden md:inline text-xs text-brand-600">{role === 'admin' ? '☁ حساب المدير' : '☁ متزامن مع الحساب'}</span>
            : <span className="hidden md:inline text-xs text-gold-600">وضع تجريبي محلي</span>}
        </header>
        {syncError && <div className="bg-red-50 text-red-700 text-sm px-4 py-2 flex justify-between"><span>{syncError}</span><button onClick={clearError}>✕</button></div>}

        <main className="min-w-0 flex-1 p-3 sm:p-5 pb-24 md:pb-6 max-w-6xl w-full mx-auto">{children}</main>

        {/* شريط سفلي للجوال */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gold-300 flex pb-[env(safe-area-inset-bottom)]">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex flex-col items-center py-2 text-[11px] font-semibold ${tab === t.id ? 'text-brand-700' : 'text-gray-400'}`}>
              <span className={`text-xl px-3 rounded-full ${tab === t.id ? 'bg-gold-100' : ''}`}>{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}



