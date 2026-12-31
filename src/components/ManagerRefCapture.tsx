'use client'
import { useEffect } from 'react'
import { saveManagerRef } from '@/lib/managerRef'

export function ManagerRefCapture() {
  useEffect(() => { saveManagerRef(window.location.search) }, [])
  return null
}
