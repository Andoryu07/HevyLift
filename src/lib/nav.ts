import { useSyncExternalStore } from 'react'
import type { Muscle } from '../types'

export type Tab = 'home' | 'workout' | 'ranks' | 'history' | 'profile'

export type Route =
  | { name: 'active' }
  | { name: 'summary'; id: string }
  | { name: 'exercise'; id: string }
  | { name: 'workout'; id: string }
  | { name: 'editWorkout'; id: string }
  | { name: 'routine'; id?: string; fromWorkout?: string }
  | { name: 'muscle'; muscle: Muscle }
  | { name: 'allRanks' }
  | { name: 'bodyweight' }
  | { name: 'settings' }
  | { name: 'customExercise'; id?: string }
  | { name: 'library' }

interface NavState {
  tab: Tab
  stack: Route[]
}

let nav: NavState = { tab: 'home', stack: [] }
const listeners = new Set<() => void>()

function set(next: NavState) {
  nav = next
  for (const l of listeners) l()
}

export function useNav(): NavState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => nav,
  )
}

export function setTab(tab: Tab) {
  // Leaving the stack via the tab bar: unwind browser history entries we pushed.
  const depth = nav.stack.length
  set({ tab, stack: [] })
  if (depth) {
    ignorePops += 1
    history.go(-depth)
  }
  window.scrollTo(0, 0)
}

export function push(route: Route) {
  set({ ...nav, stack: [...nav.stack, route] })
  history.pushState({ depth: nav.stack.length }, '')
}

/** Replace the top of the stack (no new history entry). */
export function replace(route: Route) {
  if (!nav.stack.length) return push(route)
  set({ ...nav, stack: [...nav.stack.slice(0, -1), route] })
}

export function back() {
  if (nav.stack.length) history.back()
}

let ignorePops = 0

window.addEventListener('popstate', () => {
  if (ignorePops > 0) {
    ignorePops--
    return
  }
  if (closeOverlay()) {
    return
  }
  if (nav.stack.length) set({ ...nav, stack: nav.stack.slice(0, -1) })
})

// ---- overlays (sheets, pickers) also close with the back button ---------

const overlayClosers: (() => void)[] = []

export function registerOverlay(close: () => void): () => void {
  overlayClosers.push(close)
  history.pushState({ overlay: true }, '')
  let active = true
  return () => {
    if (!active) return
    active = false
    const i = overlayClosers.indexOf(close)
    if (i >= 0) {
      overlayClosers.splice(i, 1)
      // closed from the UI: drop the history entry we added
      ignorePops++
      history.back()
    }
  }
}

function closeOverlay(): boolean {
  const close = overlayClosers.pop()
  if (!close) return false
  close()
  return true
}
