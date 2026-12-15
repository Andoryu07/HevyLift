import { useSyncExternalStore } from 'react'

/** True inside the Capacitor Android/iOS shell, where files are bundled and no service worker is needed. */
export const isNativeApp = !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()

let updateReady = false
let applyUpdate: (() => void) | null = null
const listeners = new Set<() => void>()

export async function registerServiceWorker() {
  if (isNativeApp || !('serviceWorker' in navigator) || import.meta.env.DEV) return
  const { registerSW } = await import('virtual:pwa-register')
  const update = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateReady = true
      applyUpdate = () => update(true)
      listeners.forEach((l) => l())
    },
    onRegisteredSW(_url, reg) {
      // Look for a new version every hour while the app is open.
      if (reg) setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000)
    },
  })
}

export function useUpdateAvailable(): (() => void) | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => (updateReady ? applyUpdate : null),
  )
}

/** Android hardware back button: close the top screen, or leave the app at the root. */
export async function setupNativeApp() {
  if (!isNativeApp) return
  const { App } = await import('@capacitor/app')
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back()
    else App.exitApp()
  })
}
