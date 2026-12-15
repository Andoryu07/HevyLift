import { useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { Pictogram } from '../components/Pictogram'
import { Empty, Page, TopBar, confirmDialog, toast } from '../components/ui'
import { GYM_CATEGORIES, GYM_ITEM, GYM_ITEMS, GYM_PRESETS, isAvailable, type GymItem } from '../data/gym'
import { uid } from '../lib/id'
import { back, push } from '../lib/nav'
import { allExercises, deleteGym, getState, saveGym, setActiveGym, useStore } from '../lib/store'
import type { Gym } from '../types'

const CAT = Object.fromEntries(GYM_CATEGORIES.map((c) => [c.id, c]))

export function EquipmentTile({ item, on = true, size = 44 }: { item: GymItem; on?: boolean; size?: number }) {
  const c = CAT[item.category]
  return (
    <div
      className="ex-avatar"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: on ? `linear-gradient(145deg, ${c.color}, ${c.deep})` : 'var(--card-2)',
        boxShadow: on ? `0 4px 14px ${c.color}40, inset 0 1px 0 rgba(255,255,255,0.25)` : undefined,
        transition: 'background 0.2s, box-shadow 0.2s',
      }}
    >
      <Pictogram shapes={item.icon} size={size * 0.8} color={on ? '#fff' : '#5b6273'} />
    </div>
  )
}

function countAvailable(equipment: string[]): number {
  const set = new Set(equipment)
  return allExercises().filter((e) => isAvailable(e, set)).length
}

export function GymList() {
  const gyms = useStore((s) => s.gyms)
  const activeId = useStore((s) => s.settings.activeGymId)
  return (
    <Page>
      <TopBar
        title="My gyms"
        right={
          <button className="btn ghost sm" onClick={() => push({ name: 'gym' })}>
            <Icon name="plus" size={16} /> New
          </button>
        }
      />
      <div className="page-body col" style={{ gap: 12 }}>
        <p className="small muted">
          Tell the app what equipment your gym has. The exercise list then shows only what you can actually do there.
        </p>
        {gyms.length === 0 && (
          <div className="card">
            <Empty icon="dumbbell" title="No gym set up yet">
              Create one from a preset and adjust it in a few taps.
            </Empty>
            <button className="btn primary block" onClick={() => push({ name: 'gym' })}>
              Set up my gym
            </button>
          </div>
        )}
        {gyms.map((g) => {
          const active = g.id === activeId
          return (
            <div key={g.id} className={`card col ${active ? 'glow-card' : ''}`} style={{ gap: 12 }}>
              <button className="row" style={{ textAlign: 'left' }} onClick={() => push({ name: 'gym', id: g.id })}>
                <div className="grow">
                  <div className="row" style={{ gap: 8 }}>
                    <span className="bold" style={{ fontSize: 17 }}>
                      {g.name}
                    </span>
                    {active && <span className="badge active-badge">Active</span>}
                  </div>
                  <div className="small muted">
                    {g.equipment.length} items · {countAvailable(g.equipment)} exercises available
                  </div>
                </div>
                <Icon name="edit" size={18} className="faint" />
              </button>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                {g.equipment.slice(0, 9).map((id) => GYM_ITEM[id] && <EquipmentTile key={id} item={GYM_ITEM[id]} size={30} />)}
                {g.equipment.length > 9 && <span className="small muted">+{g.equipment.length - 9}</span>}
              </div>
              {!active && (
                <button className="btn sm" onClick={() => setActiveGym(g.id)}>
                  Train here
                </button>
              )}
            </div>
          )
        })}
        {gyms.length > 0 && activeId && (
          <button className="btn ghost block" onClick={() => setActiveGym(undefined)}>
            Show all exercises (no gym)
          </button>
        )}
      </div>
    </Page>
  )
}

export function GymEditor({ id }: { id?: string }) {
  const existing = id ? getState().gyms.find((g) => g.id === id) : undefined
  const [name, setName] = useState(existing?.name ?? '')
  const [items, setItems] = useState<string[]>(existing?.equipment ?? GYM_PRESETS[0].items)
  const available = useMemo(() => countAvailable(items), [items])
  const total = allExercises().length

  const toggle = (itemId: string) => setItems((cur) => (cur.includes(itemId) ? cur.filter((x) => x !== itemId) : [...cur, itemId]))

  const save = () => {
    const g: Gym = { id: existing?.id ?? uid(), name: name.trim() || 'My gym', equipment: items }
    saveGym(g, !existing)
    toast(existing ? 'Gym updated' : 'Gym created')
    back()
  }

  return (
    <Page>
      <TopBar
        title={existing ? 'Edit gym' : 'New gym'}
        backIcon="x"
        right={
          <button className="btn sm primary" onClick={save}>
            Save
          </button>
        }
      />
      <div className="page-body col" style={{ gap: 14, paddingBottom: 110 }}>
        <input className="input" style={{ fontSize: 18, fontWeight: 700 }} placeholder="Gym name (e.g. Downtown Fitness)" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          <div className="small muted bold" style={{ marginBottom: 8 }}>
            Start from
          </div>
          <div className="chips">
            {GYM_PRESETS.map((p) => (
              <button
                key={p.id}
                className={`chip ${p.items.length === items.length && p.items.every((x) => items.includes(x)) ? 'on' : ''}`}
                onClick={() => setItems(p.items)}
              >
                {p.name}
              </button>
            ))}
            <button className="chip" onClick={() => setItems([])}>
              Clear
            </button>
          </div>
        </div>

        {GYM_CATEGORIES.map((c) => {
          const list = GYM_ITEMS.filter((g) => g.category === c.id)
          const n = list.filter((g) => items.includes(g.id)).length
          return (
            <div key={c.id}>
              <div className="section-title" style={{ marginTop: 10 }}>
                <span className="row" style={{ gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 5, background: c.color }} />
                  {c.label}
                </span>
                <span className="tiny">
                  {n}/{list.length}
                </span>
              </div>
              <div className="equip-grid">
                {list.map((g) => {
                  const on = items.includes(g.id)
                  return (
                    <button key={g.id} className={`equip ${on ? 'on' : ''}`} onClick={() => toggle(g.id)} aria-pressed={on}>
                      <EquipmentTile item={g} on={on} size={52} />
                      <span>{g.name}</span>
                      {on && (
                        <span className="equip-check" style={{ background: c.color }}>
                          <Icon name="check" size={12} stroke={3.5} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

        {existing && (
          <button
            className="btn danger block"
            style={{ marginTop: 16 }}
            onClick={async () => {
              if (await confirmDialog({ title: `Delete ${existing.name}?`, confirm: 'Delete', danger: true })) {
                deleteGym(existing.id)
                back()
              }
            }}
          >
            Delete gym
          </button>
        )}
      </div>

      <div className="gym-footer">
        <div className="grow">
          <div className="bold">{available} exercises available</div>
          <div className="tiny muted">
            of {total} · {items.length} equipment items
          </div>
        </div>
        <button className="btn primary" onClick={save}>
          Save gym
        </button>
      </div>
    </Page>
  )
}
