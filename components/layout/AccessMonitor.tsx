'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/^\/+|\/+$/g, '')
const basePath = rawBasePath ? `/${rawBasePath}` : ''
const endpoint = process.env.NEXT_PUBLIC_ACCESS_MONITOR_ENDPOINT?.trim()
const keys = {
  visitor: 'goenka-lab-visitor-id',
  session: 'goenka-lab-session-id',
}

function resolvedEndpoint(): string | null {
  if (!endpoint) return null
  return endpoint.startsWith('/') ? `${basePath}${endpoint}` : endpoint
}

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function storedId(kind: 'localStorage' | 'sessionStorage', key: string): string {
  try {
    const storage = window[kind]
    const existing = storage.getItem(key)
    if (existing) return existing
    const id = newId()
    storage.setItem(key, id)
    return id
  } catch {
    return newId()
  }
}

function track(urlBase: string, params: Record<string, string | number>) {
  try {
    const url = new URL(urlBase, window.location.origin)
    Object.entries(params).forEach(([key, value]) => {
      if (value !== '') url.searchParams.set(key, String(value))
    })
    url.searchParams.set('_', Date.now().toString(36))
    new Image(1, 1).src = url.toString()
  } catch {
    return
  }
}

export function AccessMonitor() {
  const pathname = usePathname()
  const query = useSearchParams().toString()
  const lastPath = useRef('')

  useEffect(() => {
    const target = resolvedEndpoint()
    if (!target || !pathname || navigator.doNotTrack === '1') return

    const page = query ? `${pathname}?${query}` : pathname
    if (lastPath.current === page) return
    lastPath.current = page

    track(target, {
      p: page,
      r: document.referrer,
      l: navigator.language,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      vw: window.innerWidth,
      vh: window.innerHeight,
      sw: window.screen.width,
      sh: window.screen.height,
      vid: storedId('localStorage', keys.visitor),
      sid: storedId('sessionStorage', keys.session),
      t: new Date().toISOString(),
    })
  }, [pathname, query])

  return null
}
