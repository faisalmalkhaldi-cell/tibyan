// طبقة البيانات: وضعان
//  - local: تجريبي في LocalStorage (بدون حساب)
//  - cloud: Supabase (حسابات حقيقية + مزامنة بين الأجهزة، بحماية RLS، مع دور المدير)
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { seed } from './seed'
import { uid, todayISO } from './utils'
import { supabase } from './supabase'

const KEY = 'tibyan:v1'
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const toTeacher = (r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone || '', createdAt: r.created_at })
const toStudent = (r) => ({ id: r.id, teacherId: r.teacher_id, userId: r.user_id, name: r.name, age: r.age, level: r.level, phone: r.phone, wird: r.wird, wirdDone: r.wird_done, lastPage: r.last_page, joined: r.joined })
const toSession = (r) => ({ id: r.id, studentId: r.student_id, teacherId: r.teacher_id, date: r.date, createdAt: Date.parse(r.created_at), type: r.type, rating: r.rating, marks: r.marks, counts: r.counts, notes: r.notes, wird: r.wird, wirdDone: r.wird_done, page: r.page })
const toAtt = (r) => ({ id: r.id, studentId: r.student_id, teacherId: r.teacher_id, date: r.date, status: r.status })

export function StoreProvider({ children }) {
  const [local, setLocal] = useState(() => {
    try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r) } catch {}
    return seed()
  })
  const [cloud, setCloud] = useState(null)
  const [booting, setBooting] = useState(!!supabase)
  const [syncError, setSyncError] = useState('')
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(local)) }, [local])

  const isCloud = !!cloud
  const db = cloud ?? local
  const set = isCloud ? setCloud : setLocal

  async function loadCloud(user) {
    const isAdmin = user.app_metadata?.role === 'admin'
    const [te, st, se, at] = await Promise.all([
      supabase.from('teachers').select('*').order('created_at'),
      supabase.from('students').select('*').order('created_at'),
      supabase.from('sessions').select('*').order('created_at'),
      supabase.from('attendance').select('*'),
    ])
    if (st.error || se.error || at.error) throw st.error || se.error || at.error
    const students = st.data.map(toStudent)
    const mine = students.find((s) => s.userId === user.id)
    let teachers = (te.data || []).map(toTeacher)

    // التأكد من وجود سجل للمعلم في جدول teachers عند أول دخول
    if (!isAdmin && !mine && !teachers.some((t) => t.id === user.id)) {
      const name = user.user_metadata?.name || user.email.split('@')[0]
      const { error } = await supabase.from('teachers').upsert({ id: user.id, name, email: user.email })
      if (!error) teachers = [...teachers, { id: user.id, name, email: user.email, phone: '' }]
    }

    const role = isAdmin ? 'admin' : mine ? 'student' : 'teacher'
    setCloud({
      auth: { role, studentId: mine ? mine.id : null, cloud: true, userId: user.id },
      teacher: { name: user.user_metadata?.name || (isAdmin ? 'المدير العام' : user.email) },
      teachers,
      students,
      sessions: se.data.map(toSession),
      attendance: at.data.map(toAtt),
    })
  }

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => (data.session ? loadCloud(data.session.user) : null)).catch(() => {}).finally(() => setBooting(false))
    const { data: sub } = supabase.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') setCloud(null) })
    return () => sub.subscription.unsubscribe()
  }, [])

  const writes = useRef(Promise.resolve())
  const remote = (fn) => {
    const run = async () => {
      try {
        const r = await fn()
        if (r?.error) throw r.error
        setSyncError('')
        return r
      } catch (e) {
        setSyncError('تعذّر الحفظ على الخادم: ' + (e.message || e))
        const { data } = await supabase.auth.getUser()
        if (data.user) loadCloud(data.user).catch(() => {})
      }
    }
    writes.current = writes.current.then(run)
    return writes.current
  }

  const refreshCloud = async () => {
    const { data } = await supabase.auth.getUser()
    if (data.user) await loadCloud(data.user)
  }

  const me = cloud?.auth?.userId
  const isAdmin = cloud?.auth?.role === 'admin'

  const actions = {
    login: (role, studentId = null) => setLocal((d) => ({ ...d, auth: { role, studentId } })),
    signIn: async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      await loadCloud(data.user)
    },
    signUp: async (email, password, name) => {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } })
      if (error) throw error
      if (!data.session) return 'confirm'
      await loadCloud(data.user)
    },
    logout: async () => {
      if (isCloud) { await supabase.auth.signOut(); setCloud(null) } else setLocal((d) => ({ ...d, auth: null }))
    },
    refreshCloud,
    // عمليات المدير على المدرسين
    createTeacher: async ({ name, email, password, phone }) => {
      const { data, error } = await supabase.functions.invoke('admin-users', { body: { action: 'create_teacher', name, email, password, phone } })
      if (error || data?.error) throw new Error(data?.error || error.message)
      await refreshCloud()
      return data
    },
    updateTeacher: async (teacherId, { name, phone, password }) => {
      const { data, error } = await supabase.functions.invoke('admin-users', { body: { action: 'update_teacher', teacherId, name, phone, password } })
      if (error || data?.error) throw new Error(data?.error || error.message)
      await refreshCloud()
    },
    deleteTeacher: async (teacherId) => {
      const { data, error } = await supabase.functions.invoke('admin-users', { body: { action: 'delete_teacher', teacherId } })
      if (error || data?.error) throw new Error(data?.error || error.message)
      await refreshCloud()
    },
    // الطلاب
    addStudent: (s) => {
      const id = isCloud ? crypto.randomUUID() : uid()
      const teacherId = s.teacherId || me
      const row = { wirdDone: 0, lastPage: 1, joined: todayISO(), ...s, teacherId }
      set((d) => ({ ...d, students: [...d.students, { id, ...row }] }))
      if (isCloud) remote(() => supabase.from('students').insert({ id, teacher_id: teacherId, name: row.name, age: row.age || null, level: row.level, phone: row.phone || null, wird: row.wird, wird_done: 0, last_page: 1 }))
      return id
    },
    updateStudent: (id, patch) => {
      const prev = db.students.find((s) => s.id === id)
      set((d) => ({
        ...d,
        students: d.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        ...(patch.teacherId && prev && patch.teacherId !== prev.teacherId
          ? {
              sessions: d.sessions.map((x) => (x.studentId === id ? { ...x, teacherId: patch.teacherId } : x)),
              attendance: d.attendance.map((a) => (a.studentId === id ? { ...a, teacherId: patch.teacherId } : a)),
            }
          : {}),
      }))
      if (isCloud) {
        const cols = {}
        if (patch.name !== undefined) cols.name = patch.name
        if (patch.age !== undefined) cols.age = patch.age || null
        if (patch.level !== undefined) cols.level = patch.level
        if (patch.phone !== undefined) cols.phone = patch.phone || null
        if (patch.teacherId !== undefined) cols.teacher_id = patch.teacherId
        if (patch.wird !== undefined) cols.wird = patch.wird
        if (patch.wirdDone !== undefined) cols.wird_done = patch.wirdDone
        remote(async () => {
          const r = await supabase.from('students').update(cols).eq('id', id)
          if (r.error) return r
          if (patch.teacherId && prev && patch.teacherId !== prev.teacherId) {
            await supabase.from('sessions').update({ teacher_id: patch.teacherId }).eq('student_id', id)
            await supabase.from('attendance').update({ teacher_id: patch.teacherId }).eq('student_id', id)
          }
          return r
        })
      }
    },
    setStudentAccount: async (studentId, username, password) => {
      await writes.current
      const { data, error } = await supabase.functions.invoke('student-account', { body: { studentId, username, password } })
      if (error || data?.error) throw new Error(data?.error || error.message)
      await refreshCloud()
      return data
    },
    removeStudent: (id) => {
      set((d) => ({
        ...d,
        students: d.students.filter((s) => s.id !== id),
        sessions: d.sessions.filter((s) => s.studentId !== id),
        attendance: d.attendance.filter((a) => a.studentId !== id),
      }))
      if (isCloud) {
        if (isAdmin) remote(() => supabase.functions.invoke('admin-users', { body: { action: 'delete_student', studentId: id } }))
        else remote(() => supabase.from('students').delete().eq('id', id))
      }
    },
    deleteSession: (id) => {
      set((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== id) }))
      if (isCloud) remote(() => supabase.from('sessions').delete().eq('id', id))
    },
    saveSession: (sess, nextWird) => {
      const id = isCloud ? crypto.randomUUID() : uid()
      const full = { id, createdAt: Date.now(), date: todayISO(), ...sess }
      set((d) => ({
        ...d,
        sessions: [...d.sessions, full],
        students: d.students.map((s) => {
          if (s.id !== sess.studentId) return s
          const same = JSON.stringify(nextWird) === JSON.stringify(s.wird)
          return { ...s, lastPage: sess.page, wird: nextWird, wirdDone: same ? sess.wirdDone : 0 }
        }),
      }))
      if (isCloud) {
        const stu = db.students.find((s) => s.id === sess.studentId)
        const same = JSON.stringify(nextWird) === JSON.stringify(stu?.wird)
        remote(async () => {
          const a = await supabase.from('sessions').insert({
            id, student_id: sess.studentId, teacher_id: stu?.teacherId || me, date: full.date, created_at: new Date(full.createdAt).toISOString(),
            type: sess.type, rating: sess.rating, marks: sess.marks, counts: sess.counts, notes: sess.notes, wird: sess.wird, wird_done: sess.wirdDone, page: sess.page,
          })
          if (a.error) return a
          return supabase.from('students').update({ last_page: sess.page, wird: nextWird, wird_done: same ? sess.wirdDone : 0 }).eq('id', sess.studentId)
        })
      }
    },
    setAttendance: (studentId, date, status) => {
      const newId = isCloud ? crypto.randomUUID() : uid()
      const stu = db.students.find((s) => s.id === studentId)
      set((d) => {
        const rest = d.attendance.filter((a) => !(a.studentId === studentId && a.date === date))
        return { ...d, attendance: status ? [...rest, { id: newId, studentId, date, status }] : rest }
      })
      if (isCloud) {
        remote(() => status
          ? supabase.from('attendance').upsert({ student_id: studentId, teacher_id: stu?.teacherId || me, date, status }, { onConflict: 'student_id,date' })
          : supabase.from('attendance').delete().eq('student_id', studentId).eq('date', date))
      }
    },
    replaceDb: (n) => setLocal({ ...n, auth: n.auth ?? null }),
    clearData: () => setLocal((d) => ({ auth: d.auth, teacher: d.teacher, students: [], sessions: [], attendance: [] })),
    resetDemo: () => { const s = seed(); setLocal({ ...s, auth: null }) },
  }

  if (booting) return <div className="min-h-screen flex items-center justify-center text-brand-700">جارٍ التحميل…</div>
  return <Ctx.Provider value={{ db, isCloud, syncError, clearError: () => setSyncError(''), ...actions }}>{children}</Ctx.Provider>
}
