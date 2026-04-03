import { ClassEvent } from '@/types'

/**
 * Generates an .ics file from an array of ClassEvents.
 * This handles recurring weekly events.
 */
export function generateIcs(classes: ClassEvent[]): string {
  const HEADER = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UniForge//Stankin Routine//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ].join('\r\n')

  const FOOTER = 'END:VCALENDAR'

  const events = classes.map(c => {
    // Map day_of_week (1=Mon, 7=Sun) to RRULE BYDAY
    const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
    const byDay = days[c.day_of_week - 1]

    // Create a dummy start date (e.g., this week's Monday)
    const now = new Date()
    const monday = new Date(now.setDate(now.getDate() - ((now.getDay() + 6) % 7)))
    
    // Adjust to the specific day of the week
    const eventDate = new Date(monday)
    eventDate.setDate(monday.getDate() + (c.day_of_week - 1))
    
    const [startH, startM] = c.start_time.split(':').map(Number)
    const [endH, endM] = c.end_time.split(':').map(Number)

    const startDate = new Date(eventDate)
    startDate.setHours(startH, startM, 0)
    
    const endDate = new Date(eventDate)
    endDate.setHours(endH, endM, 0)

    const formatIcsDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    }

    return [
      'BEGIN:VEVENT',
      `UID:${c.id}@uniforge.app`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(startDate)}`,
      `DTEND:${formatIcsDate(endDate)}`,
      `SUMMARY:${c.course_name} (${c.type})`,
      `DESCRIPTION:Преподаватель: ${c.instructor}\\nПодгруппа: ${c.subgroup || 'Нет'}`,
      `LOCATION:${c.room}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
      'END:VEVENT'
    ].join('\r\n')
  }).join('\r\n')

  return `${HEADER}\r\n${events}\r\n${FOOTER}`
}

export function downloadIcs(classes: ClassEvent[], filename = 'schedule.ics') {
  const content = generateIcs(classes)
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
