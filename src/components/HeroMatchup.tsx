import { useState } from 'react'
import { Group, Switch, Text, Tooltip } from '@mantine/core'
import type { Matchup, Race, Route } from '../types'
import { HERO_BY_NAME, heroesForRace, RACE_LABEL, RACES } from '../game/heroes'
import { GameIcon } from './GameIcon'
import { Win } from './Win'
import classes from './HeroMatchup.module.css'

const OPEN_KEY = 'w3atlas.heroOpen'
function readOpen(fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(OPEN_KEY)
    return v === null ? fallback : v === '1'
  } catch {
    return fallback
  }
}

function RaceCircles({ value, onPick, label, readOnly }: { value: Race | 'any' | null; onPick?: (r: Race) => void; label: string; readOnly?: boolean }) {
  return (
    <div className={classes.side} role="group" aria-label={label}>
      {RACES.map((r) => (
        <Tooltip key={r.id} label={r.label} openDelay={250}>
          <button
            type="button"
            className={classes.circle}
            aria-pressed={value === r.id}
            aria-label={`${label}: ${r.label}`}
            disabled={readOnly && value !== r.id}
            onClick={() => onPick?.(r.id)}
            style={readOnly ? { cursor: 'default' } : undefined}
          >
            <GameIcon name={r.icon} size={42} alt="" />
          </button>
        </Tooltip>
      ))}
    </div>
  )
}

/** Player race on the left, opponent on the right. Tapping the selected opponent again means "any". */
export function MatchupPicker({ race, vs, onChange, readOnly }: { race: Race | null; vs: Matchup; onChange?: (p: { race?: Race; vs?: Matchup }) => void; readOnly?: boolean }) {
  return (
    <div className={classes.vs}>
      <RaceCircles value={race} label="Your race" readOnly={readOnly} onPick={(r) => onChange?.({ race: r })} />
      <span className={classes.vsWord}>vs.</span>
      <RaceCircles value={vs} label="Opponent" readOnly={readOnly} onPick={(r) => onChange?.({ vs: vs === r ? 'any' : r })} />
    </div>
  )
}

/** Hero and matchup in one foldable window: race vs race, and the hero. */
export function HeroMatchup({ route, onChange }: { route: Route; onChange?: (patch: Partial<Route>) => void }) {
  const readOnly = !onChange
  // preview starts folded; the editor starts open (and remembers if you fold it)
  const [open, setOpen] = useState(() => (readOnly ? false : readOpen(true)))
  const current = route.hero ? HERO_BY_NAME[route.hero] : null
  const [tavern, setTavern] = useState(current?.race === 'neutral')
  const heroes = heroesForRace(route.race, tavern).filter((h) => !tavern || !route.race || h.race === 'neutral')
  const toggle = () => {
    setOpen(!open)
    if (readOnly) return
    try {
      localStorage.setItem(OPEN_KEY, open ? '0' : '1')
    } catch {
      /* private mode: just don't remember */
    }
  }

  // folded: a glanceable icon line, e.g. [NE] vs [any] [Demon Hunter]
  const summary = (
    <span className={classes.summary}>
      {route.race ? (
        <>
          <GameIcon name={route.race} size={22} alt={RACE_LABEL[route.race]} />
          <span className={classes.sumVs}>vs</span>
          {route.vs === 'any' ? <span className={classes.sumVs}>any</span> : <GameIcon name={route.vs} size={22} alt={RACE_LABEL[route.vs]} />}
        </>
      ) : (
        'Pick your race'
      )}
      {current && <GameIcon name={current.icon} size={22} alt={current.name} />}
    </span>
  )

  return (
    <Win title={open ? 'Hero & matchup' : summary} tone="sky" open={open} onToggle={toggle}>
      <div className={classes.host}>
      <div className={classes.grid}>
        <div className={classes.block}>
          <div className={classes.cap}>
            <span>Matchup</span>
            {!readOnly && <small>You · Opponent</small>}
          </div>
          <MatchupPicker
            race={route.race}
            vs={route.vs}
            readOnly={readOnly}
            onChange={(p) => {
              if (!onChange) return
              if (p.race) {
                const keepHero = current && (current.race === 'neutral' || current.race === p.race)
                onChange({ race: p.race, ...(keepHero ? {} : { hero: null, skills: Array(10).fill('') }) })
              } else if (p.vs) onChange({ vs: p.vs })
            }}
          />
        </div>

        <div className={classes.block}>
          <div className={classes.cap}>
            <span>Hero</span>
            {!readOnly && <Switch size="xs" label="Tavern" checked={tavern} onChange={(e) => setTavern(e.currentTarget.checked)} />}
          </div>
          {readOnly ? (
            current ? (
              <Group gap={8}>
                <GameIcon name={current.icon} size={40} alt="" />
                <Text fw={900}>{current.name}</Text>
              </Group>
            ) : (
              <Text size="sm" c="dimmed">
                No hero picked.
              </Text>
            )
          ) : heroes.length ? (
            <div className={classes.heroes}>
              {heroes.map((h) => (
                <Tooltip key={h.name} label={h.name} openDelay={150}>
                  <button
                    type="button"
                    className={classes.hero}
                    aria-pressed={route.hero === h.name}
                    aria-label={h.name}
                    onClick={() => h.name !== route.hero && onChange?.({ hero: h.name, skills: Array(10).fill('') })}
                  >
                    <GameIcon name={h.icon} size={40} alt="" />
                  </button>
                </Tooltip>
              ))}
            </div>
          ) : (
            <Text size="sm" c="dimmed">
              Pick your race first, or turn on Tavern.
            </Text>
          )}
        </div>
      </div>
      </div>
    </Win>
  )
}
