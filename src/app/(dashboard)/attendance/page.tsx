'use client'

import { useRoutineStore } from '@/store/routineStore'
import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, BarChart3, Target, Info, ArrowLeft, RotateCcw, Layout } from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'

interface AttendanceRecord {
  courseName: string
  present: number
  total: number
}

export default function AttendancePage() {
  const { classes } = useRoutineStore()
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord>>({})

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('uniforge_attendance')
    if (saved) setAttendance(JSON.parse(saved))
  }, [])

  // Save to localStorage
  useEffect(() => {
    if (Object.keys(attendance).length > 0) {
      localStorage.setItem('uniforge_attendance', JSON.stringify(attendance))
    }
  }, [attendance])

  const subjects = useMemo(() => {
    const unique = Array.from(new Set((classes || []).map(c => c.course_name).filter((name): name is string => name !== null)))
    return unique.sort()
  }, [classes])

  const handleAttendance = (courseName: string, present: boolean) => {
    setAttendance(prev => {
      const current = prev[courseName] || { courseName, present: 0, total: 0 }
      return {
        ...prev,
        [courseName]: {
          ...current,
          present: current.present + (present ? 1 : 0),
          total: current.total + 1
        }
      }
    })
  }

  const resetAttendance = (courseName: string) => {
    setAttendance(prev => {
      const newAttendance = { ...prev }
      delete newAttendance[courseName]
      return newAttendance
    })
  }

  return (
    <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors text-sm font-bold mb-2">
            <ArrowLeft size={16} /> Назад на дашборд
          </Link>
          <h1 className="text-5xl font-black tracking-tighter text-zinc-900 dark:text-white">Трекер <span className="text-blue-600">посещаемости</span>.</h1>
          <p className="text-zinc-500 font-medium text-lg">Отмечайте свои визиты и следите за статистикой в реальном времени.</p>
        </div>
        
        <div className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-4">
           <div className="flex flex-col items-end">
             <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Overall Average</span>
             <span className="text-3xl font-black italic">
               {subjects.length > 0 ? Math.round(Object.values(attendance || {}).reduce((acc: number, curr: AttendanceRecord) => acc + (curr && curr.total > 0 ? (curr.present / curr.total) * 100 : 0), 0) / (Object.values(attendance || {}).length || 1)) : 0}%
             </span>
           </div>
            <Layout size={18} className="text-zinc-300" />
        </div>
      </div>

      <div className="grid gap-6">
        {subjects.length > 0 ? (
          subjects.map((subject, i) => {
            const record = (attendance || {})[subject] || { courseName: subject, present: 0, total: 0 }
            const percentage = record.total > 0 ? Math.round((record.present / record.total) * 100) : 0
            
            return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={subject}
                className="group relative overflow-hidden rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl hover:shadow-2xl transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex flex-col gap-2 flex-1">
                    <h3 className="text-xl font-black text-zinc-900 dark:text-white leading-tight">
                      {subject}
                    </h3>
                    <div className="flex items-center gap-4">
                       <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                         Statistics: {record.present} / {record.total} classes attended
                       </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    {/* Status Display */}
                    <div className="flex flex-col items-end min-w-[80px]">
                       <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Performance</span>
                       <span className={`text-2xl font-black italic ${percentage >= 80 ? 'text-green-500' : percentage >= 50 ? 'text-orange-500' : 'text-zinc-300'}`}>
                         {percentage}%
                       </span>
                    </div>

                    {/* Progress Bar Mini */}
                    <div className="w-32 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                       <div 
                         className={`h-full transition-all duration-1000 ease-out ${percentage >= 80 ? 'bg-green-500' : percentage >= 50 ? 'bg-orange-500' : 'bg-red-500'}`}
                         style={{ width: `${percentage}%` }}
                       />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                       <button 
                         onClick={() => handleAttendance(subject as string, true)}
                         className="p-4 rounded-2xl bg-green-50 dark:bg-green-900/10 text-green-600 border border-green-200 dark:border-green-900/30 hover:bg-green-100 transition-colors shadow-sm"
                       >
                         <CheckCircle2 size={24} />
                       </button>
                       <button 
                         onClick={() => handleAttendance(subject as string, false)}
                         className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/10 text-red-600 border border-red-200 dark:border-red-900/30 hover:bg-red-100 transition-colors shadow-sm"
                       >
                         <XCircle size={24} />
                       </button>
                       <button 
                         onClick={() => resetAttendance(subject as string)}
                         className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-900 transition-colors"
                         title="Reset statistics"
                       >
                         <RotateCcw size={20} />
                       </button>
                    </div>
                  </div>
                </div>

                {/* Status Indicator Bar */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${percentage >= 80 ? 'bg-green-500' : percentage >= 50 ? 'bg-orange-500' : 'bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.5)]'}`} />
              </motion.div>
            )
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-zinc-200 rounded-[3rem]">
             <div className="w-20 h-20 rounded-[2.5rem] bg-zinc-50 flex items-center justify-center text-zinc-300 mb-6">
               <Target size={40} />
             </div>
             <h3 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">No Courses Found</h3>
             <p className="text-zinc-500 font-medium">Please import your routine first to start tracking attendance.</p>
          </div>
        )}
      </div>

      <div className="mt-10 p-8 rounded-[3rem] bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 flex items-start gap-4">
         <Info className="text-blue-500 shrink-0 mt-1" />
         <div className="flex flex-col gap-2">
           <h4 className="font-bold text-blue-900 dark:text-blue-100">Совет от UniForge AI</h4>
           <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
             Старайтесь поддерживать посещаемость выше 80%, чтобы избежать проблем с допуском к экзаменам. Если у вас посещаемость выше 90%, вы можете позволить себе пропустить пару занятий без критического вреда для статистики.
           </p>
         </div>
      </div>
    </div>
  )
}
