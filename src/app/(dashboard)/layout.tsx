import Link from 'next/link'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'UniForge | Расписание занятий',
  description: 'Современное интерактивное расписание университета.',
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black text-zinc-950 dark:text-zinc-50">
      <header className="sticky top-0 z-10 flex h-20 items-center gap-4 border-b border-zinc-200 bg-white/80 px-6 backdrop-blur-md dark:border-zinc-800 dark:bg-black/80">
        <div className="flex items-center gap-2 font-black text-2xl tracking-tighter italic">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xl shadow-zinc-200/50 dark:shadow-none">
            U
          </div>
          UniForge <span className="text-blue-600 not-italic ml-1 opacity-50">2.0</span>
        </div>
        <nav className="ml-auto hidden md:flex items-center gap-10 text-xs font-black uppercase tracking-[0.2em]">
          <Link href="/" className="hover:text-blue-600 transition-colors">Дашборд</Link>
          <Link href="/weekly" className="text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors">Неделя</Link>
          <Link href="/attendance" className="text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors">Посещаемость</Link>
          <Link href="/share" className="text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors">Поделиться</Link>
          <Link href="/import" className="px-6 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:scale-105 active:scale-95 transition-all">Импорт</Link>
        </nav>
      </header>
      <main className="flex-1 overflow-auto p-6 md:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  )
}

