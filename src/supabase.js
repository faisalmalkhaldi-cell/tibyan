import { createClient } from '@supabase/supabase-js'

// المفتاح "publishable" مصمَّم ليكون ظاهراً في الواجهة؛ الحماية عبر سياسات RLS في قاعدة البيانات.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://ckvzkpgjbuopnsjeayck.supabase.co'
const key = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_57hGk2Sl6aVlhVgg_C0FBA_Xvuf-3eM'

export const supabase = url && key ? createClient(url, key) : null
export const studentEmail = (username) => `${username.trim().toLowerCase()}@tibyan-students.example.com`
