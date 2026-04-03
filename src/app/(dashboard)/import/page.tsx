'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  Loader2, 
  Globe, 
  Search, 
  Users,
  ChevronRight,
  Sparkles
} from 'lucide-react'
import { parsePdfAction, getStankinGroupsAction, fetchStankinScheduleAction } from './actions'
import { useRoutineStore } from '@/store/routineStore'

type ImportMethod = 'pdf' | 'stankin'

export default function ImportPage() {
  const [method, setMethod] = useState<ImportMethod>('stankin')
  const [file, setFile] = useState<File | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const [success, setSuccess] = useState(false)
  
  // Stankin Search State
  const [allGroups, setAllGroups] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredGroups, setFilteredGroups] = useState<string[]>([])
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [isGroupsLoading, setIsGroupsLoading] = useState(false)

  const setClasses = useRoutineStore(state => state.setClasses)
  const setActiveRoutine = useRoutineStore(state => state.setActiveRoutine)
  const router = useRouter()

  useEffect(() => {
    if (method === 'stankin' && allGroups.length === 0) {
      loadGroups()
    }
  }, [method])

  useEffect(() => {
    if (searchQuery.length > 1) {
      setFilteredGroups(
        allGroups.filter(g => g.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 10)
      )
    } else {
      setFilteredGroups([])
    }
  }, [searchQuery, allGroups])

  async function loadGroups() {
    setIsGroupsLoading(true)
    const groups = await getStankinGroupsAction()
    setAllGroups(groups)
    setIsGroupsLoading(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
    }
  }

  const handlePdfParse = async () => {
    if (!file) return
    setIsParsing(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const classes = await parsePdfAction(formData, crypto.randomUUID())
      finishImport(classes, file.name)
    } catch (e) {
      console.error(e)
      alert("Ошибка при чтении PDF файла.")
    } finally {
      setIsParsing(false)
    }
  }

  const handleStankinImport = async () => {
    if (!selectedGroup) return
    setIsParsing(true)
    try {
      const classes = await fetchStankinScheduleAction(selectedGroup, crypto.randomUUID())
      finishImport(classes, selectedGroup)
    } catch (e) {
      console.error(e)
      alert("Ошибка при загрузке расписания.")
    } finally {
      setIsParsing(false)
    }
  }

  const finishImport = (classes: any[], name: string) => {
    setClasses(classes || [])
    setActiveRoutine({ 
      id: crypto.randomUUID(), 
      name, 
      is_active: true,
      updated_at: new Date().toISOString() 
    })
    setSuccess(true)
    setTimeout(() => {
      router.push('/weekly')
    }, 1500)
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 bg-clip-text text-transparent">
          Импорт расписания
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-lg">
          Выберите удобный способ добавления ваших занятий.
        </p>
      </div>

      {!success && (
        <div className="flex p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl w-fit">
          <button 
            onClick={() => setMethod('stankin')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              method === 'stankin' 
                ? 'bg-white dark:bg-zinc-800 shadow-sm text-zinc-950 dark:text-white' 
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
            }`}
          >
            <Globe size={16} />
            StankinApp Cloud
          </button>
          <button 
            onClick={() => setMethod('pdf')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              method === 'pdf' 
                ? 'bg-white dark:bg-zinc-800 shadow-sm text-zinc-950 dark:text-white' 
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
            }`}
          >
            <FileText size={16} />
            Загрузка PDF
          </button>
        </div>
      )}

      <div className="mt-4 flex flex-col items-center justify-center">
        {!success ? (
          <div className="w-full">
            {method === 'pdf' ? (
              <div 
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-zinc-200 bg-white/50 p-16 text-center transition-all hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/50 shadow-sm"
              >
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 ring-8 ring-zinc-50 dark:ring-zinc-900/50">
                  {file ? <FileText size={38} className="text-blue-500" /> : <UploadCloud size={38} />}
                </div>
                {file ? (
                  <div className="flex flex-col items-center gap-6">
                    <div>
                      <p className="text-xl font-semibold text-zinc-950 dark:text-white">{file.name}</p>
                      <p className="text-sm text-zinc-500 mt-1">Готов к обработке</p>
                    </div>
                    <button 
                      onClick={handlePdfParse}
                      disabled={isParsing}
                      className="flex items-center gap-2 rounded-xl bg-zinc-950 px-8 py-3.5 text-base font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 shadow-lg shadow-zinc-200 dark:shadow-none transition-transform active:scale-95"
                    >
                      {isParsing ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
                      {isParsing ? 'Анализируем...' : 'Начать импорт'}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-2xl font-bold text-zinc-950 dark:text-white">Перетащите PDF сюда</p>
                    <p className="text-zinc-500 dark:text-zinc-400 max-w-xs">
                      Мы автоматически извлечем все занятия и перенесем их в ваш календарь.
                    </p>
                    <label className="mt-8 cursor-pointer rounded-xl border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold shadow-sm hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900 transition-all">
                      Выбрать файл
                      <input type="file" accept=".pdf" className="hidden" onChange={(e) => e.target.files && setFile(e.target.files[0])} />
                    </label>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex w-full flex-col gap-6 rounded-3xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950 shadow-sm overflow-hidden relative">
                {isGroupsLoading && (
                  <div className="absolute inset-0 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm z-10 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="animate-spin text-zinc-400" size={32} />
                      <p className="text-sm font-medium text-zinc-500">Загрузка списка групп...</p>
                    </div>
                  </div>
                )}
                
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-bold">Найти учебную группу</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm">Введите номер своей группы (например, ИДБ-23-01)</p>
                </div>

                <div className="relative">
                  <div className="flex items-center px-4 py-3.5 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 focus-within:ring-2 focus-within:ring-zinc-950 dark:focus-within:ring-white transition-all shadow-inner">
                    <Search className="text-zinc-400 mr-3" size={20} />
                    <input 
                      type="text"
                      placeholder="Поиск по группам..."
                      className="bg-transparent border-none outline-none w-full text-lg font-medium placeholder:text-zinc-400"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => { if(selectedGroup) setSelectedGroup(null) }}
                    />
                  </div>

                  {filteredGroups.length > 0 && !selectedGroup && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl z-20 overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800 animate-in fade-in slide-in-from-top-2 duration-200">
                      {filteredGroups.map(group => (
                        <button 
                          key={group}
                          onClick={() => {
                            setSelectedGroup(group)
                            setSearchQuery(group)
                          }}
                          className="w-full flex items-center justify-between px-6 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-left transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Users size={18} className="text-zinc-400" />
                            <span className="font-semibold text-zinc-900 dark:text-white">{group}</span>
                          </div>
                          <ChevronRight size={16} className="text-zinc-300" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedGroup && (
                  <div className="mt-4 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 flex items-center justify-between group animate-in zoom-in-95 duration-200">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Выбранная группа</span>
                      <span className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">{selectedGroup}</span>
                    </div>
                    <button 
                      onClick={handleStankinImport}
                      disabled={isParsing}
                      className="flex items-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 shadow-lg transition-transform active:scale-95 disabled:opacity-50"
                    >
                      {isParsing ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                      Импортировать
                    </button>
                  </div>
                )}
                
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-900/20">
                     <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-1">Все актуально</p>
                     <p className="text-xs text-blue-800/60 dark:text-blue-300/60 leading-relaxed">Данные обновляются в реальном времени из StankinApp.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/10 border border-purple-100/50 dark:border-purple-900/20">
                     <p className="text-xs font-bold text-purple-600 dark:text-purple-400 mb-1">Фрагменты PDF</p>
                     <p className="text-xs text-purple-800/60 dark:text-purple-300/60 leading-relaxed">Система распознает даже сложные сокращения предметов.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/20">
                     <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">Умные цвета</p>
                     <p className="text-xs text-emerald-800/60 dark:text-emerald-300/60 leading-relaxed">Разным типам занятий будут присвоены свои стили.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex w-full flex-col items-center justify-center rounded-3xl border border-green-100 bg-green-50/30 p-20 text-center dark:border-green-900/30 dark:bg-green-950/10 backdrop-blur-sm">
             <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-500 text-white shadow-xl shadow-green-500/20 ring-8 ring-green-100 dark:ring-green-900/20">
               <CheckCircle size={48} />
             </div>
             <h2 className="text-3xl font-black text-zinc-950 dark:text-white">Готово!</h2>
             <p className="mt-3 text-lg text-green-700 dark:text-green-500 font-medium">Ваше расписание успешно загружено.</p>
             <div className="mt-8 flex items-center gap-3 text-sm font-medium text-zinc-500">
               <Loader2 size={16} className="animate-spin" />
               Перенаправление в календарь...
             </div>
          </div>
        )}
      </div>
    </div>
  )
}

