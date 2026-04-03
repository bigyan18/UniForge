'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, MapPin, User, Tag, Calendar, Copy, Check } from 'lucide-react'
import { ClassEvent } from '@/types'
import { useState } from 'react'

interface ClassDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  classEvent: ClassEvent | null
}

export default function ClassDetailsModal({ isOpen, onClose, classEvent }: ClassDetailsModalProps) {
  const [copied, setCopied] = useState(false)

  if (!classEvent) return null

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden pointer-events-auto"
            >
              {/* Header Header */}
              <div className="relative p-8 pb-4">
                <button
                  onClick={onClose}
                  className="absolute right-6 top-6 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X size={20} className="text-zinc-400" />
                </button>

                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 ring-1 ring-blue-200 dark:ring-blue-800">
                      {classEvent.type || 'Занятие'}
                    </span>
                    {classEvent.subgroup && (
                      <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-zinc-900 text-white dark:bg-white dark:text-zinc-950">
                        Подгруппа {classEvent.subgroup}
                      </span>
                    )}
                  </div>
                  
                  <h2 className="text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                    {classEvent.course_name}
                  </h2>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-8 pt-2 flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      <Clock size={12} /> Время
                    </div>
                    <div className="text-lg font-bold text-zinc-900 dark:text-white">
                      {classEvent.start_time.slice(0, 5)} - {classEvent.end_time.slice(0, 5)}
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-3xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      <Calendar size={12} /> День
                    </div>
                    <div className="text-lg font-bold text-zinc-900 dark:text-white">
                      {['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][classEvent.day_of_week - 1]}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                   <div className="flex items-start gap-4 p-4 rounded-3xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/50 transition-colors group">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 shrink-0">
                        <User size={24} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-0.5">Преподаватель</div>
                        <div className="text-base font-bold text-zinc-900 dark:text-white truncate">
                          {classEvent.instructor || 'Не указан'}
                        </div>
                      </div>
                   </div>

                   <div className="flex items-start gap-4 p-4 rounded-3xl border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/50 transition-colors group">
                      <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 shrink-0">
                        <MapPin size={24} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-0.5">Аудитория / Ссылка</div>
                        <div className="text-base font-bold text-zinc-900 dark:text-white truncate">
                          {classEvent.room || 'Не указана'}
                        </div>
                      </div>
                      <button 
                         onClick={() => handleCopy(classEvent.room || '')}
                         className="p-2 rounded-xl hover:bg-white dark:hover:bg-zinc-800 shadow-sm border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 transition-all text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      >
                         {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                      </button>
                   </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-8 pt-0 flex gap-3">
                 <button 
                   onClick={onClose}
                   className="flex-1 py-4 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-sm hover:opacity-90 transition-opacity active:scale-[0.98]"
                 >
                   Понятно
                 </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
