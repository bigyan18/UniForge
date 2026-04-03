export type Profile = {
  id: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
}

export type Routine = {
  id: string
  user_id?: string
  name: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export type ClassEvent = {
  id: string
  routine_id: string
  course_code: string | null
  course_name: string | null
  instructor: string | null
  room: string | null
  day_of_week: number // 0-6 (Sunday-Saturday)
  start_time: string // e.g. "09:00:00"
  end_time: string // e.g. "10:30:00"
  type: string | null // e.g. "Лекция", "Лабораторная"
  subgroup: string | null // e.g. "А", "Б"
  color: string | null
  created_at: string
  updated_at: string
}
