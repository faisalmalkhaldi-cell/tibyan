// طبقة البيانات: LocalStorage الآن. لاحقاً يمكن استبدال الدوال في `actions` باستدعاءات Supabase دون تغيير الواجهات.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { seed } from './seed'
import { uid, todayISO } from './utils'

const KEY = 'tibyan:v1'
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [db, setDb] = useState(() => {
    try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r) } catch {}
    return seed()
  })
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)) }, [db])

  const actions = useMemo(() => ({
    login: (role, studentId = null) => setDb((d) => ({ ...d, auth: { role, studentId } })),
    logout: () => setDb((d) => ({ ...d, auth: null })),
    addStudent: (s) => {
      const id = uid()
      setDb((d) => ({ ...d, students: [...d.students, { id, wirdDone: 0, lastPage: 1, joined: todayISO(), ...s }] }))
      return id
    },
    removeStudent: (id) => setDb((d) => ({
      ...d,
      students: d.students.filter((s) => s.id !== id),
      sessions: d.sessions.filter((s) => s.studentId !== id),
      attendance: d.attendance.filter((a) => a.studentId !== id),
    })),
    saveSession: (sess, nextWird) => setDb((d) => ({
      ...d,
      sessions: [...d.sessions, { id: uid(), createdAt: Date.now(), date: todayISO(), ...sess }],
      students: d.students.map((s) => {
        if (s.id !== sess.studentId) return s
        const same = JSON.stringify(nextWird) === JSON.stringify(s.wird)
        return { ...s, lastPage: sess.page, wird: nextWird, wirdDone: same ? sess.wirdDone : 0 }
      }),
    })),
    setAttendance: (studentId, date, status) => setDb((d) => {
      const rest = d.attendance.filter((a) => !(a.studentId === studentId && a.date === date))
      return { ...d, attendance: status ? [...rest, { id: uid(), studentId, date, status }] : rest }
    }),
    replaceDb: (n) => setDb({ ...n, auth: n.auth ?? null }),
    clearData: () => setDb((d) => ({ auth: d.auth, teacher: d.teacher, students: [], sessions: [], attendance: [] })),
    resetDemo: () => { const s = seed(); setDb({ ...s, auth: null }) },
  }), [])

  return <Ctx.Provider value={{ db, ...actions }}>{children}</Ctx.Provider>
}

