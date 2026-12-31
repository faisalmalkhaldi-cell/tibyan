import { useState } from 'react'
import { MARK_TYPES, ayahLabel } from '../utils'

// قائمة سريعة تظهر عند الضغط على كلمة. readOnly للطالب (عرض النوع والملاحظة فقط)
export default function WordMenu({ word, rect, mark, onApply, onRemove, onClose, readOnly }) {
  const [note, setNote] = useState(mark?.note || '')
  const W = 288
  const left = Math.min(Math.max(8, rect.left + rect.width / 2 - W / 2), window.innerWidth - W - 8)
  const below = rect.bottom + 270 < window.innerHeight
  const style = below ? { top: rect.bottom + 8, left, width: W } : { bottom: window.innerHeight - rect.top + 8, left, width: W }

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div style={style} className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-gold-300 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-quran text-2xl text-brand-800">{word.text}</span>
          <span className="text-[11px] text-gray-500">{ayahLabel(word.surah, word.ayah)} · كلمة {word.pos}</span>
        </div>
        {readOnly ? (
          mark ? (
            <div className="text-sm space-y-1">
              <div className={`font-bold ${MARK_TYPES[mark.type].text}`}>{MARK_TYPES[mark.type].label}</div>
              <div className="text-gray-700">{mark.note || 'لا توجد ملاحظة'}</div>
            </div>
          ) : <div className="text-sm text-gray-500">لا توجد علامة على هذه الكلمة.</div>
        ) : (
          <>
            <div className="grid gap-1.5">
              {Object.entries(MARK_TYPES).map(([k, t]) => (
                <button key={k} className={`btn ${t.btn} ${mark?.type === k ? 'ring-2 ring-offset-1 ring-brand-800' : ''}`}
                  onClick={() => onApply({ type: k, note: note.trim() })}>{t.label}</button>
              ))}
            </div>
            <input className="input" placeholder="ملاحظة مختصرة (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} />
            {mark && (
              <div className="flex gap-2">
                <button className="btn-ghost flex-1" onClick={() => onApply({ type: mark.type, note: note.trim() })}>حفظ الملاحظة</button>
                <button className="btn-danger flex-1" onClick={onRemove}>إزالة العلامة</button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
