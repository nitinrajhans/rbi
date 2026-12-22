'use client'
import { useEffect, useState } from 'react'
import { Smartphone } from 'lucide-react'

// Shown on computers and iPhones: the game only runs on Android.
export default function AndroidNote() {
  const [show, setShow] = useState(false)
  useEffect(() => { setShow(!/android/i.test(navigator.userAgent || '')) }, [])
  if (!show) return null
  return (
    <p className="mt-4 flex items-center justify-center sm:justify-start gap-2 text-[13px] text-gray-400">
      <Smartphone size={16} className="text-orange-400 shrink-0" />
      Sky Swerve runs on Android phones. Open this page on your phone to install it.
    </p>
  )
}
