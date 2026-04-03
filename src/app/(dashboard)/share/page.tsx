'use client'

import { useRoutineStore } from '@/store/routineStore'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Share2, Copy, Download, Link as LinkIcon, Info, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'

export default function SharePage() {
  const { classes } = useRoutineStore()
  const [copied, setCopied] = useState(false)
  const [qrColor, setQrColor] = useState('#000000')

  const shareUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark')
    setQrColor(isDark ? '#FFFFFF' : '#000000')
  }, [])

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadQR = () => {
    const svg = document.getElementById('routine-qr') as unknown as SVGGraphicsElement
    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      if (ctx) {
        // Draw background for transparency transparency
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0)
      }
      const pngFile = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.download = 'uniforge-routine-qr.png'
      downloadLink.href = pngFile
      downloadLink.click()
    }
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  return (
    <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full pb-20">
      {/* Header Header */}
      <div className="flex flex-col gap-4">
        <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors text-sm font-bold mb-2">
          <ArrowLeft size={16} /> Назад на дашборд
        </Link>
        <h1 className="text-5xl font-black tracking-tighter text-zinc-900 dark:text-white">Поделитесь своим <span className="text-blue-600">ритмом</span>.</h1>
        <p className="text-zinc-500 font-medium text-lg max-w-2xl leading-relaxed">
          Создайте мгновенную ссылку или QR-код, чтобы ваши одногруппники могли импортировать то же самое расписание за секунды.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* QR Section Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[3rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-10 shadow-2xl flex flex-col items-center justify-center text-center gap-8 relative overflow-hidden"
        >
          <div className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-inner group">
             <QRCodeSVG 
               id="routine-qr"
               value={shareUrl} 
               size={240}
               level="H"
               includeMargin={true}
               className="group-hover:scale-105 transition-transform"
               fgColor="#000000"
               bgColor="#FFFFFF"
             />
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tighter italic">Scan & Sync</h3>
            <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Digital Routine Passport 2.0</p>
          </div>

          <button 
            onClick={downloadQR}
            className="flex items-center justify-center gap-3 w-full py-5 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-900 font-black text-xs uppercase tracking-widest shadow-xl shadow-zinc-200/50 dark:shadow-none hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Download size={18} /> Download Image
          </button>
        </motion.div>

        {/* Links & Social Social */}
        <div className="flex flex-col gap-6">
           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             className="rounded-[3rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl flex flex-col gap-6"
           >
             <div className="flex items-center gap-3">
               <LinkIcon size={20} className="text-blue-500" />
               <h3 className="font-black text-zinc-900 dark:text-white uppercase tracking-widest text-[10px]">Direct Routine Link</h3>
             </div>
             
             <div className="relative">
               <input 
                 readOnly 
                 value={shareUrl} 
                 className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 p-5 rounded-2xl text-sm font-bold shadow-inner"
               />
               <button 
                 onClick={handleCopy}
                 className="absolute right-2 top-2 bottom-2 px-4 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-800 shadow-sm text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all flex items-center justify-center"
               >
                 {copied ? <CheckCircle2 size={18} className="text-green-500" /> : <Copy size={18} />}
               </button>
             </div>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.1 }}
             className="rounded-[3rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-8 shadow-2xl flex flex-col gap-4 text-white relative overflow-hidden group"
           >
             <h3 className="text-2xl font-black italic tracking-tighter">Fast Sharing</h3>
             <p className="text-sm font-medium text-white/80 leading-relaxed">
               Вы также можете просто отправить это расписание напрямую через социальные сети. Все ваши настройки сохранятся.
             </p>
             <div className="flex items-center gap-3 mt-2">
                 <button className="flex-1 py-4 rounded-2xl bg-white/10 hover:bg-white/20 transition-all font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2">
                   <Share2 size={16} /> Share via OS
                 </button>
             </div>
             {/* Decorative element Decorative element */}
             <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white filter blur-3xl opacity-10 pointer-events-none" />
           </motion.div>

           {/* Info box Info box */}
           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.2 }}
             className="rounded-[3rem] bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 p-8 flex items-start gap-4"
           >
              <Info className="text-zinc-400 mt-1" size={20} />
              <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest leading-loose">
                Your routine is stored locally on this device. Sharing this link will allow others to import a copy of your current active routine.
              </p>
           </motion.div>
        </div>
      </div>
    </div>
  )
}
