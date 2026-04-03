'use client'

import { useRoutineStore } from '@/store/routineStore'
import { MapPin, User, Clock, Info, Download } from 'lucide-react'
import { useState } from 'react'
import ClassDetailsModal from '@/components/ClassDetailsModal'
import { ClassEvent } from '@/types'
import { downloadIcs } from '@/lib/export'

export default function WeeklyPage() {
  const { classes } = useRoutineStore()
  const [selectedClass, setSelectedClass] = useState<ClassEvent | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
  // Time slots for 08:30 to 22:00
  const timeSlots = [
    '08:30', '10:20', '12:20', '14:10', '16:00', '17:50', '19:40', '21:30'
  ]

  const parseTime = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number)
    return h + m / 60
  }

  const getTypeColor = (type: string | null) => {
    if (!type) return 'zinc'
    const t = type.toLowerCase()
    if (t.includes('лек')) return 'blue'
    if (t.includes('лаб')) return 'purple'
    if (t.includes('сем')) return 'orange'
    return 'zinc'
  }

  const getTimePosition = (timeStr: string) => {
    const time = parseTime(timeStr)
    const startHour = 8.5 // 08:30
    return (time - startHour) * 60 // 60px per hour
  }

  // Group classes by day and start time to detect overlaps (e.g. Subgroup A and B)
  const processedClasses = (classes || []).map(c => {
    const siblings = (classes || []).filter(s => s.day_of_week === c.day_of_week && s.start_time === c.start_time)
    const index = siblings.findIndex(s => s.id === c.id)
    const count = siblings.length

    const columnWidth = (100 / 7)
    const cardWidth = (columnWidth / count) - 0.2
    const leftOffset = (c.day_of_week * columnWidth) + (index * (columnWidth / count))

    return { ...c, cardWidth, leftOffset }
  })

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">
            Расписание на неделю
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-lg flex items-center gap-2 font-medium">
            <Clock size={18} className="text-zinc-400" />
            Ваше актуальное расписание занятий
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button 
             onClick={() => downloadIcs(classes || [])}
             className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            <Download size={18} />
            Экспорт в календарь
          </button>

          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-[10px] font-black ring-1 ring-blue-200 dark:ring-blue-800">
              Лекции
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 text-[10px] font-black ring-1 ring-orange-200 dark:ring-orange-800">
              Семинары
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 text-[10px] font-black ring-1 ring-purple-200 dark:ring-purple-800">
              Лабораторные
            </div>
          </div>
        </div>
      </div>

      <div className="relative overflow-x-auto rounded-[2rem] border border-zinc-200/50 bg-white/50 backdrop-blur-xl shadow-2xl dark:border-zinc-800/50 dark:bg-zinc-950/50 p-2 sm:p-6">
        <div className="min-w-[1240px] relative">
          {/* Header */}
          <div className="grid grid-cols-7 gap-6 pb-6 border-b border-zinc-100 dark:border-zinc-900">
            <div className="text-center font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest text-[10px]">Время</div>
            {days.map(day => (
              <div key={day} className="text-center font-black text-zinc-900 dark:text-white text-xl tracking-tight">{day}</div>
            ))}
          </div>

          <div className="relative mt-8" style={{ height: '850px' }}>
            {/* Grid Background */}
            <div className="absolute inset-0 grid grid-cols-7 gap-6 pointer-events-none">
              <div className="border-r border-zinc-100 dark:border-zinc-900 h-full opacity-30" />
              <div className="border-r border-zinc-100 dark:border-zinc-900 h-full opacity-30" />
              <div className="border-r border-zinc-100 dark:border-zinc-900 h-full opacity-30" />
              <div className="border-r border-zinc-100 dark:border-zinc-900 h-full opacity-30" />
              <div className="border-r border-zinc-100 dark:border-zinc-900 h-full opacity-30" />
              <div className="border-r border-zinc-100 dark:border-zinc-900 h-full opacity-30" />
              <div className="h-full" />
            </div>

            {/* Time Indicators */}
            {Array.from({ length: 14 }).map((_, i) => {
              const hour = i + 8
              const top = (hour - 8.5) * 60
              return (
                <div key={i} className="absolute left-0 right-0 flex items-center pointer-events-none" style={{ top: `${top}px` }}>
                  <div className="w-[14.28%] text-center text-xs font-bold text-zinc-300 dark:text-zinc-700 pr-6">
                    {hour.toString().padStart(2, '0')}:00
                  </div>
                  <div className="flex-1 h-[1px] bg-zinc-50 dark:bg-zinc-900/50" />
                </div>
              )
            })}

            {/* Dynamic Classes */}
            {processedClasses.map(c => {
               if (!c.day_of_week || c.day_of_week < 1 || c.day_of_week > 6) return null;
               
               const top = getTimePosition(c.start_time)
               const start = parseTime(c.start_time)
               const end = parseTime(c.end_time)
               const height = (end - start) * 60
               
               const typeColor = getTypeColor(c.type)
               
               return (
                  <div 
                    key={c.id}
                    title={`${c.course_name}\n${c.instructor || ''}\n${c.room || ''} ${c.subgroup ? `(Подгруппа ${c.subgroup})` : ''}`}
                    onClick={() => {
                      setSelectedClass(c as ClassEvent)
                      setIsModalOpen(true)
                    }}
                    className={`absolute rounded-2xl border-2 p-3 shadow-lg overflow-hidden transition-all hover:scale-[1.01] hover:shadow-2xl hover:z-20 group cursor-pointer active:scale-95 z-10`}
                    style={{ 
                      top: `${top}px`, 
                      height: `${height}px`,
                      left: `${c.leftOffset}%`,
                      width: `${c.cardWidth}%`,
                      backgroundColor: typeColor === 'blue' ? '#eff6ff' : typeColor === 'orange' ? '#fff7ed' : typeColor === 'purple' ? '#faf5ff' : '#f8fafc',
                      borderColor: typeColor === 'blue' ? '#bfdbfe' : typeColor === 'orange' ? '#fed7aa' : typeColor === 'purple' ? '#e9d5ff' : '#e2e8f0',
                    }}
                  >
                    <div className="flex flex-col h-full gap-1.5 relative pointer-events-none">
                       <div className="flex items-start justify-between gap-1">
                         <div className="flex flex-wrap gap-1">
                           <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-wider ring-1 ring-inset ${
                             typeColor === 'blue' ? 'bg-blue-200 text-blue-800 ring-blue-300' : 
                             typeColor === 'orange' ? 'bg-orange-200 text-orange-800 ring-orange-400' : 
                             typeColor === 'purple' ? 'bg-purple-200 text-purple-800 ring-purple-300' : 
                             'bg-zinc-200 text-zinc-800 ring-zinc-300'
                           }`}>
                             {c.type || 'Пара'}
                           </span>
                           {c.subgroup && (
                             <span className="px-2 py-0.5 rounded-lg text-[8px] font-black bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 uppercase shadow-sm">
                               {c.subgroup}
                             </span>
                           )}
                         </div>
                         <span className="text-[10px] font-mono font-bold text-zinc-500 shrink-0">
                           {c.start_time.slice(0, 5)}
                         </span>
                       </div>
                       
                       <div className="flex-1 flex flex-col justify-between overflow-hidden">
                         <h3 className="font-bold text-zinc-950 dark:text-white leading-[1.2] text-xs line-clamp-2 transition-colors">
                           {c.course_name}
                         </h3>
                         
                         <div className="flex flex-col gap-1 mt-1 mb-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-700 dark:text-zinc-300">
                              <MapPin size={11} className="shrink-0 text-zinc-500" />
                              <span className="truncate">{c.room}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-black text-zinc-900 dark:text-zinc-100">
                              <User size={11} className="shrink-0 text-zinc-500" />
                              <span className="truncate">{c.instructor}</span>
                            </div>
                         </div>
                       </div>

                       {/* Decorative highlight for sub-groups */}
                       {c.subgroup && (
                         <div className={`absolute -right-2 -bottom-2 w-8 h-8 opacity-10 rounded-full ${
                           c.subgroup === 'А' ? 'bg-blue-500' : 'bg-green-500'
                         }`}></div>
                       )}
                    </div>
                  </div>
               )
            })}
          </div>
        </div>
      </div>
      
      {!classes || classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-zinc-50 dark:bg-zinc-900/50 rounded-[3rem] border border-dashed border-zinc-200 dark:border-zinc-800">
          <div className="w-16 h-16 rounded-3xl bg-white dark:bg-zinc-900 shadow-xl flex items-center justify-center mb-6 ring-8 ring-zinc-100 dark:ring-zinc-800/50 text-zinc-400">
            <Info size={32} />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Расписание пусто</h2>
          <p className="text-zinc-500 text-sm max-w-xs text-center leading-relaxed">
            Кажется, вы еще не импортировали свое расписание. Перейдите в раздел <span className="font-bold text-zinc-900 dark:text-white underline">Импорт</span>, чтобы начать.
          </p>
        </div>
      ) : null}

      <ClassDetailsModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        classEvent={selectedClass}
      />
    </div>
  )
}

