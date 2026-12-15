import { useEffect, useState } from 'react'
import { TabBar } from './components/TabBar'
import { ConfirmHost, ToastHost } from './components/ui'
import { useNav, type Route, type Tab } from './lib/nav'
import { loadStore, useStore } from './lib/store'
import { ExerciseDetail } from './screens/ExerciseDetail'
import { CustomExerciseEditor, Library } from './screens/Library'
import { Onboarding } from './screens/Onboarding'
import './styles.css'

function TabScreen({ tab }: { tab: Tab }) {
  return (
    <div className="screen">
      <div className="screen-title">
        <h1>{tab[0].toUpperCase() + tab.slice(1)}</h1>
      </div>
    </div>
  )
}

function RouteScreen({ route }: { route: Route }) {
  switch (route.name) {
    case 'exercise':
      return <ExerciseDetail id={route.id} />
    case 'library':
      return <Library />
    case 'customExercise':
      return <CustomExerciseEditor id={route.id} />
    default:
      return null
  }
}

export default function App() {
  const [ready, setReady] = useState(false)
  const { tab, stack } = useNav()
  const onboarded = useStore((s) => s.settings.onboarded)

  useEffect(() => {
    loadStore().then(() => setReady(true))
  }, [])

  if (!ready) return <div className="app" />
  if (!onboarded)
    return (
      <div className="app">
        <Onboarding />
      </div>
    )

  const top = stack[stack.length - 1]
  return (
    <div className="app">
      <TabScreen tab={tab} />
      {stack.map((r, i) => (
        <RouteScreen key={i + JSON.stringify(r)} route={r} />
      ))}
      {!top && <TabBar />}
      <ToastHost />
      <ConfirmHost />
    </div>
  )
}
