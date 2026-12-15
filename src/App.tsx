import { useEffect, useState } from 'react'
import { TabBar } from './components/TabBar'
import { ConfirmHost, ToastHost } from './components/ui'
import { useNav, type Route, type Tab } from './lib/nav'
import { loadStore } from './lib/store'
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
    default:
      return null
  }
}

export default function App() {
  const [ready, setReady] = useState(false)
  const { tab, stack } = useNav()

  useEffect(() => {
    loadStore().then(() => setReady(true))
  }, [])

  if (!ready) return <div className="app" />

  const top = stack[stack.length - 1]
  return (
    <div className="app">
      <TabScreen tab={tab} />
      {top && <RouteScreen key={stack.length} route={top} />}
      {!top && <TabBar />}
      <ToastHost />
      <ConfirmHost />
    </div>
  )
}
