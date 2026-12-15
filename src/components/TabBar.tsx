import { setTab, useNav, type Tab } from '../lib/nav'
import { Icon, type IconName } from './Icon'

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'workout', label: 'Workout', icon: 'dumbbell' },
  { id: 'ranks', label: 'Ranks', icon: 'trophy' },
  { id: 'history', label: 'History', icon: 'clock' },
  { id: 'profile', label: 'Profile', icon: 'user' },
]

export function TabBar() {
  const { tab } = useNav()
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
          <Icon name={t.icon} size={23} stroke={tab === t.id ? 2.3 : 1.9} />
          {t.label}
        </button>
      ))}
    </nav>
  )
}
