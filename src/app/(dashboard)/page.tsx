'use client'

import { useRoutineStore } from '@/store/routineStore'
import { Clock, Calendar, MapPin, User, ArrowRight, Zap, Info, Coffee, Target, Sparkles, Layout } from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import AIAssistant from '@/components/AIAssistant'

export default function DashboardPage() {
  const { classes, activeRoutine } = useRoutineStore()
  const [now, setNow] = useState(new Date())

  // Keep time updated for "Now & Next" logic
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const { currentClass, nextClass, todaysSchedule, freeTimeUntilNext, totalDailyProgress } = useMemo(() => {
    const day = now.getDay() === 0 ? 7 : now.getDay() 
    const timeStr = now.toTimeString().split(' ')[0]

    const today = (classes || [])
      .filter(c => c.day_of_week === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))

    const current = today.find(c => timeStr >= c.start_time && timeStr <= c.end_time)
    const next = today.find(c => c.start_time > timeStr)

    // Calculate free time until next class
    let freeTime = null
    if (next) {
      const nextStartTime = new Date(`2000-01-01T${next.start_time}`).getTime()
      const nowTime = new Date(`2000-01-01T${timeStr}`).getTime()
      const diffMs = nextStartTime - nowTime
      const diffMins = Math.floor(diffMs / 60000)
      
      if (current) {
        // We are currently in class, free time starts after current class
        const currentEndTime = new Date(`2000-01-01T${current.end_time}`).getTime()
        const gapMs = nextStartTime - currentEndTime
        freeTime = Math.floor(gapMs / 60000)
      } else {
        // We are already in a free period
        freeTime = diffMins
      }
    }

    // Calculate daily progress
    const passed = today.filter(c => c.end_time < timeStr).length
    const progress = today.length > 0 ? (passed / today.length) * 100 : 0

    return { 
      currentClass: current, 
      nextClass: next, 
      todaysSchedule: today,
      freeTimeUntilNext: freeTime,
      totalDailyProgress: Math.round(progress)
    }
  }, [classes, now])

  return (
    <div className="flex flex-col gap-12 max-w-7xl mx-auto w-full pb-20">
      {/* Welcome & Global Status Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-4"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.2em] text-blue-500">
            <Sparkles size={16} />
            UniForge Intelligence 2.0
          </div>
          <h1 className="text-6xl font-black tracking-tighter text-zinc-900 dark:text-white leading-[0.9]">
            Добро пожаловать, <span className="text-zinc-300 dark:text-zinc-600">{activeRoutine?.name || 'Студент'}</span>.
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-xl font-medium max-w-xl leading-relaxed">
            Сегодня {['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][now.getDay()]}. 
            {todaysSchedule.length > 0 
              ? ` У вас ${todaysSchedule.length} занятий. ${totalDailyProgress === 100 ? 'День завершен!' : `Выполнено ${totalDailyProgress}% плана.`}` 
              : ' Сегодня у вас нет пар. Отличный повод для саморазвития!'}
          </p>
        </div>
        
        <div className="flex items-center gap-6 p-2 rounded-[3rem] bg-zinc-100/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-800 px-8 py-6 rounded-[2.5rem] shadow-xl flex flex-col items-center min-w-[200px] border border-zinc-100 dark:border-zinc-700">
             <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2">Live Intel</span>
             <span className="text-4xl font-black text-zinc-900 dark:text-white tabular-nums tracking-tighter mb-1">
               {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
             </span>
             <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-tight">
               {now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
             </span>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3 items-start">
        {/* Left Column: Intelligence Cards */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* NOW & FREE TIME ANALYSIS SECTION */}
          <div className="grid md:grid-cols-2 gap-8">
             {/* NOW CARD */}
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className={`relative overflow-hidden rounded-[3rem] p-1 shadow-2xl transition-all h-full ${
                 currentClass ? 'bg-gradient-to-br from-indigo-500 via-blue-600 to-emerald-500 animate-gradient-x' : 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800'
               }`}
             >
               <div className={`h-full rounded-[2.8rem] p-8 ${currentClass ? 'bg-black/10 backdrop-blur-3xl' : ''}`}>
                 <div className="flex items-center justify-between mb-8">
                   <div className={`px-4 py-1.5 rounded-2xl text-[9px] font-black uppercase tracking-[0.1em] shadow-lg ${
                     currentClass ? 'bg-white text-blue-600' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                   }`}>
                     {currentClass ? 'Active Session' : 'No Class Now'}
                   </div>
                   {currentClass && <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_15px_rgba(52,211,153,0.5)]" />}
                 </div>

                 {currentClass ? (
                   <div className="flex flex-col gap-6">
                     <h2 className="text-3xl font-black text-white leading-none tracking-tight">
                       {currentClass.course_name}
                     </h2>
                     <div className="flex flex-col gap-3">
                       <div className="flex items-center gap-3 text-white/80 font-bold text-xs bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
                         <MapPin size={14} /> {currentClass.room}
                       </div>
                       <div className="flex items-center gap-3 text-white/80 font-bold text-xs bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
                         <User size={14} /> {currentClass.instructor}
                       </div>
                     </div>
                   </div>
                 ) : (
                   <div className="flex flex-col py-6">
                      <h3 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">Перерыв</h3>
                      <p className="text-zinc-500 dark:text-zinc-400 font-bold text-sm">Наслаждайтесь свободным временем.</p>
                   </div>
                 )}
               </div>
             </motion.div>

             {/* FREE TIME ANALYZER CARD */}
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: 0.1 }}
               className="rounded-[3rem] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl flex flex-col justify-between"
             >
               <div className="flex items-center justify-between mb-2">
                 <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Time Analyzer</h2>
                 <Coffee size={18} className="text-orange-500" />
               </div>
               
               <div>
                  <div className="text-5xl font-black text-zinc-900 dark:text-white mb-2 tabular-nums">
                    {freeTimeUntilNext !== null ? freeTimeUntilNext : '--'}
                    <span className="text-lg text-zinc-300 dark:text-zinc-600 ml-2">min</span>
                  </div>
                  <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs leading-relaxed">
                    {freeTimeUntilNext !== null 
                      ? currentClass 
                        ? `Свободного времени между парами.` 
                        : `До следующего занятия.`
                      : 'Занятий больше нет.'}
                  </p>
               </div>

               <div className="mt-8 pt-6 border-t border-zinc-50 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black uppercase text-zinc-400">Total Today</span>
                    <span className="text-sm font-black text-zinc-900 dark:text-white">{todaysSchedule.length} Pairs</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-black uppercase text-zinc-400">Status</span>
                    <span className="text-sm font-black text-blue-600 dark:text-blue-400">On Track</span>
                  </div>
               </div>
             </motion.div>
          </div>

          {/* NEXT CLASS & INSIGHTS */}
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.2 }}
             className="group relative overflow-hidden rounded-[3rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-10 shadow-2xl hover:shadow-blue-500/5 transition-all"
          >
            <div className="flex items-center gap-2 mb-8">
              <Zap size={18} className="text-blue-500 fill-blue-500" />
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Next Priority</h2>
            </div>

            {nextClass ? (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex-1">
                  <h3 className="text-4xl font-black text-zinc-900 dark:text-white mb-4 leading-[0.9] tracking-tight group-hover:text-blue-600 transition-colors">
                    {nextClass.course_name}
                  </h3>
                  <div className="flex flex-wrap gap-6 text-zinc-500 dark:text-zinc-400 font-bold text-sm">
                    <div className="flex items-center gap-2">
                       <Clock size={16} /> {nextClass.start_time.slice(0, 5)}
                    </div>
                    <div className="flex items-center gap-2">
                       <MapPin size={16} /> {nextClass.room}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-4 bg-zinc-50 dark:bg-zinc-950 p-6 rounded-3xl border border-zinc-100 dark:border-zinc-800">
                   <div className="text-right">
                     <div className="text-[9px] font-black uppercase text-zinc-400">Starts in</div>
                     <div className="text-2xl font-black text-zinc-900 dark:text-white">
                        {Math.floor((new Date(`2000-01-01T${nextClass.start_time}`).getTime() - new Date(`2000-01-01T${now.toTimeString().split(' ')[0]}`).getTime()) / 60000)}m
                     </div>
                   </div>
                   <ArrowRight size={24} className="text-zinc-300 group-hover:text-blue-500 transition-colors" />
                </div>
              </div>
            ) : (
              <div className="py-12 text-center flex flex-col items-center gap-4">
                 <div className="w-20 h-20 rounded-[2.5rem] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center text-zinc-300">
                   <Target size={40} />
                 </div>
                 <h3 className="text-2xl font-black text-zinc-400 uppercase tracking-tighter">Все задачи выполнены</h3>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Mini Widgets & AI */}
        <div className="flex flex-col gap-8 h-full">
          {/* DAILY PROGRESS WIDGET */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-[3rem] bg-zinc-900 text-white p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden group"
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Attendance Goal</h2>
              <Target size={18} className="text-white/40" />
            </div>
            
            <div>
               <div className="text-6xl font-black mb-2 tracking-tighter italic group-hover:scale-110 transition-transform origin-left tabular-nums">
                 85<span className="text-2xl opacity-40 ml-1">%</span>
               </div>
               <p className="text-white/60 font-bold text-xs">Средняя посещаемость по всем предметам. Вы молодец!</p>
            </div>

            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: '85%' }}
                 transition={{ duration: 1.5, ease: "easeOut" }}
                 className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 shadow-[0_0_10px_rgba(96,165,250,0.5)]" 
               />
            </div>

            {/* Decorative BG element */}
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-blue-500 filter blur-3xl opacity-20 pointer-events-none" />
          </motion.div>

          {/* DAY OVERVIEW VERTICAL LIST */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-[3rem] bg-white dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 p-8 flex flex-col shadow-xl flex-1 max-h-[500px]"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xs font-black uppercase tracking-widest text-zinc-400 italic">Timeline</h2>
              <Layout size={18} className="text-zinc-300" />
            </div>

            <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
              {todaysSchedule.length > 0 ? (
                todaysSchedule.map(c => {
                  const isActive = c.id === currentClass?.id
                  const isPassed = c.end_time < now.toTimeString().split(' ')[0]
                  return (
                    <div 
                      key={c.id} 
                      className={`relative flex flex-col gap-2 p-5 rounded-3xl transition-all border-2 ${
                        isActive 
                        ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900 shadow-lg' 
                        : isPassed
                          ? 'opacity-40 grayscale-[0.5]'
                          : 'bg-transparent border-transparent hover:bg-zinc-100/50 dark:hover:bg-zinc-900/50 hover:border-zinc-100 dark:hover:border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className={`text-[10px] font-black tabular-nums transition-colors ${isActive ? 'text-blue-600' : 'text-zinc-400'}`}>
                          {c.start_time.slice(0, 5)}
                        </span>
                        {isActive && <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
                        {isPassed && !isActive && <div className="text-[8px] font-black text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">DONE</div>}
                      </div>
                      <span className={`text-sm font-bold leading-tight transition-colors ${isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-500'}`}>
                        {c.course_name}
                      </span>
                    </div>
                  )
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-400 gap-4">
                   <Info size={24} />
                   <p className="text-xs font-bold uppercase tracking-widest">No classes today</p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-zinc-50 dark:border-zinc-800">
              <Link 
                href="/weekly"
                className="flex items-center justify-center gap-3 w-full py-5 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-900 font-black text-xs uppercase tracking-widest shadow-xl shadow-zinc-200/50 dark:shadow-none hover:scale-[1.02] active:scale-95 transition-all"
              >
                Weekly View
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <AIAssistant classes={classes} />
    </div>
  )
}

