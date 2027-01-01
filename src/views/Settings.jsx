import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { TOTAL_PAGES } from '../data/quranData'

export default function Settings() {
  const { db, replaceDb, clearData, resetDemo, isCloud } = useStore()
  const file = useRef()
  const [msg, setMsg] = useState('')
  const [install, setInstall] = useState(null)
  const [off, setOff] = useState('')

  useEffect(() => {
    const h = (e) => { e.preventDefault(); setInstall(e) }
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])

  const exportData = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `tibyan-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importData = async (e) => {
    try {
      const j = JSON.parse(await e.target.files[0].text())
      if (!Array.isArray(j.students) || !Array.isArray(j.sessions)) throw new Error()
      if (confirm('سيتم استبدال البيانات الحالية. متابعة؟')) { replaceDb({ ...j, auth: db.auth }); setMsg('تم استرجاع النسخة الاحتياطية ✓') }
    } catch { setMsg('الملف غير صالح') }
    e.target.value = ''
  }
  const downloadOffline = async () => {
    const reg = await navigator.serviceWorker?.ready
    if (!reg?.active) return setOff('التخزين دون اتصال يعمل في النسخة المنشورة/المبنية فقط.')
    const base = new URL('quran/', document.baseURI).href
    reg.active.postMessage({ type: 'precache', urls: Array.from({ length: TOTAL_PAGES }, (_, i) => `${base}${i + 1}.json`) })
    setOff('جارٍ تنزيل صفحات المصحف في الخلفية…')
  }

  const Row = ({ title, desc, children }) => (
    <div className="card flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-52"><div className="font-bold text-brand-800">{title}</div><div className="text-xs text-gray-500">{desc}</div></div>
      {children}
    </div>
  )
  return (
    <div className="space-y-3 max-w-2xl">
      <h1 className="text-2xl font-bold text-brand-800">الإعدادات والبيانات</h1>
      {install && <Row title="تثبيت التطبيق" desc="أضف «تبيان» إلى الشاشة الرئيسية كتطبيق مستقل."><button className="btn-gold" onClick={() => install.prompt()}>تثبيت</button></Row>}
      <Row title="نسخة احتياطية" desc="صدّر بياناتك بانتظام."><button className="btn-primary" onClick={exportData}>تصدير</button>
        {!isCloud && <button className="btn-ghost" onClick={() => file.current.click()}>استرجاع</button>}
        <input ref={file} type="file" accept="application/json" className="hidden" onChange={importData} /></Row>
      <Row title="العمل دون اتصال" desc="نزّل صفحات المصحف الـ٦٠٤ لتعمل بلا إنترنت."><button className="btn-ghost" onClick={downloadOffline}>تنزيل المصحف</button></Row>
      {isCloud ? (
        <Row title="المزامنة السحابية" desc="بياناتك محفوظة على الخادم وتظهر على كل أجهزتك وأجهزة طلابك. التصدير أعلاه نسخة احتياطية إضافية."><span className="text-brand-700 font-bold">☁ مفعّلة</span></Row>
      ) : (<>
      <Row title="بدء بيانات فارغة" desc="حذف الطلاب والجلسات والحضور التجريبية."><button className="btn-danger" onClick={() => confirm('حذف جميع البيانات؟') && (clearData(), setMsg('تم الحذف'))}>مسح الكل</button></Row>
      <Row title="البيانات التجريبية" desc="استعادة الطلاب والجلسات التجريبية."><button className="btn-ghost" onClick={() => confirm('استعادة البيانات التجريبية؟') && resetDemo()}>استعادة</button></Row>
      </>)}
      {(msg || off) && <p className="text-sm text-brand-700">{msg} {off}</p>}
    </div>
  )
}
