'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, MessageSquare, X, ArrowRight, Zap, Coffee, HelpCircle, Layout } from 'lucide-react'
import { useState, useMemo } from 'react'
import { ClassEvent } from '@/types'

interface AIAssistantProps {
  classes: ClassEvent[] | null
}

export default function AIAssistant({ classes }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: 'Привет! Я твой AI-ассистент UniForge. Чем я могу помочь?' }
  ])

  // Logic to answer common questions based on routine data
  const aiInsights = useMemo(() => {
    if (!classes || classes.length === 0) return { freeTime: 'Расписание не загружено', totalClasses: 0 }
    
    const now = new Date()
    const currentDay = now.getDay() === 0 ? 7 : now.getDay()
    const timeStr = now.toTimeString().split(' ')[0]
    
    const today = classes.filter(c => c.day_of_week === currentDay).sort((a, b) => a.start_time.localeCompare(b.start_time))
    
    return {
      totalClassesToday: today.length,
      nextFreeSlot: today.find(c => c.start_time > timeStr)?.start_time || 'Пар больше нет',
      busyness: today.length > 4 ? 'Высокая' : today.length > 2 ? 'Средняя' : 'Низкая'
    }
  }, [classes])

  const handleCommand = (command: string) => {
    setChatHistory(prev => [...prev, { role: 'user', content: command }])
    
    let response = "Я пока только учусь, но скоро смогу отвечать на любые вопросы!"
    
    if (command.includes('свободное время')) {
      response = `Твое следующее свободное время начнется в ${aiInsights.nextFreeSlot}.`
    } else if (command.includes('нагрузка')) {
      response = `Сегодня у тебя ${aiInsights.totalClassesToday} пар. Твоя нагрузка на сегодня: ${aiInsights.busyness}.`
    } else if (command.includes('помощь')) {
      response = "Я могу подсказать твое свободное время, нагрузку на сегодня или просто составить компанию!"
    }

    setTimeout(() => {
      setChatHistory(prev => [...prev, { role: 'ai', content: response }])
    }, 600)
  }

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-40 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 p-4 rounded-3xl shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 font-bold group"
      >
        <div className="relative">
          <Sparkles size={20} className="group-hover:animate-pulse" />
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full animate-ping" />
        </div>
        AI Помощник
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-zinc-950/20 backdrop-blur-[2px]"
            />

            {/* Sidebar Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 z-[60] w-full max-w-sm bg-white dark:bg-zinc-900 shadow-2xl border-l border-zinc-100 dark:border-zinc-800 flex flex-col"
            >
              {/* Header Header */}
              <div className="p-8 border-b border-zinc-50 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h2 className="font-black text-zinc-900 dark:text-white">UniForge AI</h2>
                    <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest flex items-center gap-1">
                      <div className="w-1 h-1 rounded-full bg-green-500" /> В сети
                    </span>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                  <X size={20} className="text-zinc-400" />
                </button>
              </div>

              {/* Chat Container Container */}
              <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-6">
                {chatHistory.map((chat, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i}
                    className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                      chat.role === 'user' 
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' 
                        : 'bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}>
                      {chat.content}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Suggestions Suggestions */}
              <div className="px-8 py-4 flex gap-2 flex-wrap border-t border-zinc-50 dark:border-zinc-800">
                <button 
                  onClick={() => handleCommand('Когда свободное время?')}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2"
                >
                  <Coffee size={14} /> Свободное время
                </button>
                <button 
                  onClick={() => handleCommand('Какая сегодня нагрузка?')}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2"
                >
                  <Zap size={14} /> Нагрузка
                </button>
                <button 
                  onClick={() => handleCommand('Помощь')}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2"
                >
                  <HelpCircle size={14} /> Помощь
                </button>
              </div>

              {/* Input Area Area */}
              <div className="p-8 pt-4">
                <div className="relative">
                  <input 
                    placeholder="Спроси помощника..."
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-4 pr-12 rounded-2xl text-sm font-bold placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCommand(e.currentTarget.value)
                        e.currentTarget.value = ''
                      }
                    }}
                  />
                  <div className="absolute right-4 top-4 text-zinc-300">
                    <ArrowRight size={20} />
                  </div>
                </div>
                <div className="mt-4 text-[10px] text-center font-bold text-zinc-400 uppercase tracking-widest">
                  Powered by UniForge AI Engine 2.0
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
