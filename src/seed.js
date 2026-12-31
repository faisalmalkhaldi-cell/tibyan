import { daysAgo, countMarks } from './utils'

export function seed() {
  const now = Date.now()
  const mk = (id, studentId, d, type, rating, marks, notes, wird, done, page) => ({
    id, studentId, date: daysAgo(d), createdAt: now - d * 864e5, type, rating, marks,
    counts: countMarks(marks), notes, wird, wirdDone: done, page,
  })
  const w = (fs, fa, ts, ta) => ({ fromSurah: fs, fromAyah: fa, toSurah: ts, toAyah: ta })
  const students = [
    { id: 's1', name: 'أحمد بن خالد', age: 12, level: 'متوسط', phone: '', wird: w(2, 1, 2, 5), wirdDone: 60, lastPage: 2, joined: daysAgo(60) },
    { id: 's2', name: 'يوسف المطيري', age: 10, level: 'مبتدئ', phone: '', wird: w(1, 1, 1, 7), wirdDone: 85, lastPage: 1, joined: daysAgo(30) },
    { id: 's3', name: 'عمر السالم', age: 14, level: 'متقدم', phone: '', wird: w(2, 1, 2, 3), wirdDone: 30, lastPage: 2, joined: daysAgo(90) },
  ]
  const sessions = [
    mk('x1', 's1', 6, 'new', 3, { '1:2:3': { type: 'hifz', note: 'رَبِّ' }, '1:6:1': { type: 'tajweed', note: 'مدّ الصاد' } }, 'بداية جيدة، راجع الفاتحة قبل الحصة القادمة.', w(1, 1, 1, 7), 100, 1),
    mk('x2', 's1', 3, 'new', 4, { '2:2:6': { type: 'hifz', note: '' }, '2:3:5': { type: 'tajweed', note: 'تفخيم الصاد وإظهار المد' }, '2:3:6': { type: 'hesitation', note: '' } }, 'ما شاء الله، حفظ متقن مع تردد بسيط في الآية الثالثة.', w(2, 1, 2, 5), 60, 2),
    mk('x3', 's2', 2, 'new', 5, { '1:4:2': { type: 'hesitation', note: 'يَوْمِ' } }, 'ممتاز، يحتاج فقط لتثبيت مخارج الحروف.', w(1, 1, 1, 7), 85, 1),
    mk('x4', 's3', 4, 'review', 2, { '2:1:1': { type: 'tajweed', note: 'المد اللازم' }, '2:2:4': { type: 'hifz', note: '' }, '2:2:5': { type: 'hifz', note: '' }, '2:3:2': { type: 'hesitation', note: '' } }, 'المراجعة ضعيفة، نحتاج إلى مراجعة يومية.', w(2, 1, 2, 3), 30, 2),
  ]
  const attendance = []
  students.forEach((s, i) => {
    for (let d = 0; d < 6; d++) {
      const status = (d + i) % 5 === 4 ? 'absent' : d === 2 && i === 1 ? 'late' : 'present'
      attendance.push({ id: `a${i}${d}`, studentId: s.id, date: daysAgo(d), status })
    }
  })
  return { auth: null, teacher: { name: 'الشيخ عبدالله' }, students, sessions, attendance }
}
