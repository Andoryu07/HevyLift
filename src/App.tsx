import { useEffect, useState } from 'react'
import { TabBar } from './components/TabBar'
import { ConfirmHost, ToastHost } from './components/ui'
import { useNav, type Route, type Tab } from './lib/nav'
import { loadStore, useStore } from './lib/store'
import { useUpdateAvailable } from './lib/pwa'
import { ActiveWorkout, MiniWorkout } from './screens/ActiveWorkout'
import { RestWatcher } from './components/RestTimer'
import { WorkoutTab } from './screens/WorkoutTab'
import { Summary } from './screens/Summary'
import { EditWorkout, WorkoutDetail } from './screens/WorkoutDetail'
import { RoutineEditor } from './screens/RoutineEditor'
import { MuscleDetail, RanksInfo, RanksTab } from './screens/Ranks'
import { HomeTab } from './screens/Home'
import { HistoryTab } from './screens/History'
import { BodyweightPage, ProfileTab, SettingsPage } from './screens/Profile'
import { GymEditor, GymList } from './screens/Gyms'
import { ImportScreen } from './screens/Import'
import { ExerciseDetail } from './screens/ExerciseDetail'
import { CustomExerciseEditor, Library } from './screens/Library'
import { Onboarding } from './screens/Onboarding'
import './styles.css'

function TabScreen({ tab, mini }: { tab: Tab; mini: boolean }) {
  let body
  switch (tab) {
    case 'workout':
      body = <WorkoutTab />
      break
    case 'ranks':
      body = <RanksTab />
      break
    case 'history':
      body = <HistoryTab />
      break
    case 'profile':
      body = <ProfileTab />
      break
    default:
      body = <HomeTab />
  }
  return <div className={`screen ${mini ? 'with-mini' : ''}`}>{body}</div>
}

function RouteScreen({ route }: { route: Route }) {
  switch (route.name) {
    case 'active':
      return <ActiveWorkout />
    case 'summary':
      return <Summary id={route.id} />
    case 'workout':
      return <WorkoutDetail id={route.id} />
    case 'editWorkout':
      return <EditWorkout id={route.id} />
    case 'routine':
      return <RoutineEditor id={route.id} />
    case 'exercise':
      return <ExerciseDetail id={route.id} />
    case 'muscle':
      return <MuscleDetail muscle={route.muscle} />
    case 'allRanks':
      return <RanksInfo />
    case 'settings':
      return <SettingsPage />
    case 'bodyweight':
      return <BodyweightPage />
    case 'gyms':
      return <GymList />
    case 'gym':
      return <GymEditor id={route.id} />
    case 'import':
      return <ImportScreen />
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
  const hasActive = useStore((s) => !!s.active)
  const update = useUpdateAvailable()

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
      <TabScreen tab={tab} mini={hasActive} />
      {stack.map((r, i) => (
        <RouteScreen key={i + JSON.stringify(r)} route={r} />
      ))}
      {!top && hasActive && <MiniWorkout />}
      {!top && <TabBar />}
      <RestWatcher />
      {update && !hasActive && (
        <button className="toast" style={{ cursor: 'pointer' }} onClick={update}>
          A new version is ready · <b style={{ color: 'var(--accent)' }}>Update</b>
        </button>
      )}
      <ToastHost />
      <ConfirmHost />
    </div>
  )
}
