/**
 * Background rest alerts.
 *
 * Android app: a native plugin shows an ongoing notification with a live countdown
 * and sets an exact alarm that vibrates and notifies when the rest is over, even
 * with the screen off or the app closed.
 *
 * Web app: browsers stop running pages that are in the background or locked, so this
 * is best effort: a notification with the time left (refreshed while the page is
 * still running) and a vibrating "Rest over" notification if the page is alive then.
 * Where the browser supports scheduled notifications, that one fires regardless.
 */
import { registerPlugin } from '@capacitor/core'
import { isNativeApp } from './pwa'

interface RestTimerNative {
  start(o: { endsAt: number; title: string; text: string }): Promise<void>
  stop(): Promise<void>
  test(): Promise<void>
  requestPermission(): Promise<{ granted: boolean }>
}

const Native = isNativeApp ? registerPlugin<RestTimerNative>('RestTimer') : null

const VIBRATE = [450, 200, 450, 200, 800]
let webTimer: number | undefined
let webEnd: number | undefined

export const restAlertsMode: 'native' | 'web' | 'none' = Native ? 'native' : typeof Notification !== 'undefined' && 'serviceWorker' in navigator ? 'web' : 'none'

export function notificationsAllowed(): boolean {
  if (Native) return true
  return typeof Notification !== 'undefined' && Notification.permission === 'granted'
}

/** Ask for permission; call from a tap so browsers allow the prompt. */
export async function enableRestAlerts(): Promise<boolean> {
  if (Native) {
    try {
      return (await Native.requestPermission()).granted
    } catch {
      return false
    }
  }
  if (typeof Notification === 'undefined') return false
  if (Notification.permission === 'default') await Notification.requestPermission()
  return Notification.permission === 'granted'
}

function fmt(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  try {
    return (await navigator.serviceWorker?.getRegistration()) ?? null
  } catch {
    return null
  }
}

async function closeWeb(tag: string) {
  const reg = await registration()
  const list = await reg?.getNotifications({ tag, includeTriggered: true } as GetNotificationOptions)
  list?.forEach((n) => n.close())
}

async function webStart(endsAt: number, title: string) {
  webStop()
  if (!notificationsAllowed()) return
  const reg = await registration()
  if (!reg) return
  webEnd = endsAt
  const icon = new URL('icon-192.png', document.baseURI).href
  const update = () => {
    if (webEnd !== endsAt) return
    const left = endsAt - Date.now()
    if (left <= 0) return
    if (document.visibilityState === 'hidden')
      reg.showNotification(title, { tag: 'rest', body: `${fmt(left)} left`, icon, badge: icon, silent: true, renotify: false } as NotificationOptions)
  }
  update()
  webTimer = window.setInterval(update, 5000)

  // Scheduled notification where supported (fires even if the page is gone).
  const Trigger = (window as unknown as { TimestampTrigger?: new (t: number) => unknown }).TimestampTrigger
  if (Trigger && 'showTrigger' in Notification.prototype) {
    reg.showNotification('Rest over', { tag: 'rest-done', body: 'Time for your next set', icon, vibrate: VIBRATE, showTrigger: new Trigger(endsAt) } as NotificationOptions)
  }
}

function webStop(finished = false) {
  clearInterval(webTimer)
  webTimer = undefined
  webEnd = undefined
  closeWeb('rest')
  // keep a "Rest over" alert that was just shown; drop it when the rest was cancelled
  if (!finished) closeWeb('rest-done')
}

/** Rest finished while the page was hidden: notify with vibration. */
export async function webRestFinished() {
  if (Native || !notificationsAllowed() || document.visibilityState !== 'hidden') return
  const reg = await registration()
  const icon = new URL('icon-192.png', document.baseURI).href
  clearInterval(webTimer)
  await closeWeb('rest')
  reg?.showNotification('Rest over', { tag: 'rest-done', body: 'Time for your next set', icon, badge: icon, vibrate: VIBRATE, renotify: true, requireInteraction: false } as NotificationOptions)
}

export function scheduleRestAlert(endsAt: number, label?: string) {
  const title = label ? `Rest · ${label}` : 'Rest timer'
  if (Native) {
    Native.start({ endsAt, title, text: 'Tap to return to your workout' }).catch(() => {})
    return
  }
  webStart(endsAt, title)
}

export function cancelRestAlert(opts: { finished?: boolean } = {}) {
  if (Native) {
    Native.stop().catch(() => {})
    return
  }
  webStop(opts.finished)
}

/** Fires a test alert in 5 seconds (Android app) so you can check it with the screen off. */
export async function testRestAlert(): Promise<void> {
  if (Native) {
    await Native.requestPermission().catch(() => {})
    await Native.test()
    return
  }
  if (await enableRestAlerts()) {
    const reg = await registration()
    const icon = new URL('icon-192.png', document.baseURI).href
    setTimeout(() => reg?.showNotification('Rest over', { tag: 'rest-done', body: 'Test alert', icon, vibrate: VIBRATE } as NotificationOptions), 5000)
  }
}
