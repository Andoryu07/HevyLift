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
  const index = TABS.findIndex((t) => t.id === tab)
  return (
    <nav className="tabbar">
      <span className="tab-indicator" style={{ transform: `translateX(${index * 100}%)` }} />
      {TABS.map((t) => (
        <button
          key={t.id}
          className={tab === t.id ? 'on' : ''}
          onClick={() => {
            if (tab !== t.id) navigator.vibrate?.(8)
            setTab(t.id)
          }}
        >
          <Icon name={t.icon} size={22} stroke={tab === t.id ? 2.4 : 1.9} />
          {t.label}
        </button>
      ))}
    </nav>
  )
}
