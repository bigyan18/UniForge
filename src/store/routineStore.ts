import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Routine, ClassEvent } from '@/types'

type RoutineState = {
  activeRoutine: Routine | null
  classes: ClassEvent[]
  isLoading: boolean
  
  setActiveRoutine: (routine: Routine | null) => void
  setClasses: (classes: ClassEvent[]) => void
  setIsLoading: (isLoading: boolean) => void
}

export const useRoutineStore = create<RoutineState>()(
  persist(
    (set) => ({
      activeRoutine: null,
      classes: [],
      isLoading: false,
      
      setActiveRoutine: (routine) => set({ activeRoutine: routine }),
      setClasses: (classes) => set({ classes }),
      setIsLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'uniforge-routine-storage',
    }
  )
)
