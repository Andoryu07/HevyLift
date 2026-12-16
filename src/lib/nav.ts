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
  | { name: 'gyms' }
  | { name: 'import' }
  | { name: 'gym'; id?: string }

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

/**
 * Every pushed route and every open overlay owns one browser history entry,
 * so the phone's back button closes the topmost one.
 */
type Entry = { kind: 'route' } | { kind: 'overlay'; close: () => void }
const entries: Entry[] = []
let ignorePops = 0

export function setTab(tab: Tab) {
  const depth = entries.length
  entries.length = 0
  set({ tab, stack: [] })
  if (depth) {
    ignorePops++
    history.go(-depth)
  }
  window.scrollTo(0, 0)
}

export function push(route: Route) {
  entries.push({ kind: 'route' })
  set({ ...nav, stack: [...nav.stack, route] })
  history.pushState({ n: entries.length }, '')
}

/** Replace the top of the stack (no new history entry). */
export function replace(route: Route) {
  if (!nav.stack.length) return push(route)
  set({ ...nav, stack: [...nav.stack.slice(0, -1), route] })
}

export function back() {
  if (entries.length) history.back()
}

window.addEventListener('popstate', () => {
  if (ignorePops > 0) {
    ignorePops--
    return
  }
  const e = entries.pop()
  if (!e) return
  if (e.kind === 'overlay') e.close()
  else set({ ...nav, stack: nav.stack.slice(0, -1) })
})

export function registerOverlay(close: () => void): () => void {
  const entry: Entry = { kind: 'overlay', close }
  entries.push(entry)
  history.pushState({ n: entries.length }, '')
  return () => {
    const i = entries.indexOf(entry)
    if (i < 0) return // already closed by the back button
    entries.splice(i, 1)
    if (i === entries.length) {
      ignorePops++
      history.back()
    }
  }
}
