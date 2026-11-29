import { useState } from 'react'
import { Popover, Tooltip } from '@mantine/core'
import { IconPlus, IconX } from '@tabler/icons-react'
import type { GameMap, Route } from '../types'
import { simulateRoute } from '../game/route'
import { HERO_BY_NAME, validateSkill, type Hero } from '../game/heroes'
import { GameIcon } from './GameIcon'
import { Win } from './Win'
import classes from './LevelBar.module.css'

/** One skill slot per hero level the route reaches: the learned ability, or a + to pick one. */
function SkillSlots({ hero, skills, levels, onChange }: { hero: Hero; skills: string[]; levels: number; onChange?: (skills: string[]) => void }) {
  const [picking, setPicking] = useState<number | null>(null)
  const set = (i: number, name: string) => {
    const next = [...skills]
    next[i] = name
    onChange?.(next)
    setPicking(null)
  }
  return (
    <div className={classes.slots}>
      {Array.from({ length: levels }, (_, i) => {
        const ability = hero.abilities.find((a) => a.name === skills[i])
        const error = ability ? validateSkill(hero, skills, i) : null
        const face = ability ? (
          <GameIcon name={ability.icon} size={34} alt={`Level ${i + 1}: ${ability.name}`} />
        ) : onChange ? (
          <IconPlus size={16} stroke={2.5} />
        ) : null
        if (!onChange)
          return (
            <Tooltip key={i} label={ability ? `Level ${i + 1}: ${ability.name}` : `Level ${i + 1}: not set`} openDelay={100}>
              <span className={classes.slot} data-filled={ability ? true : undefined}>
                {face}
                <i>{i + 1}</i>
              </span>
            </Tooltip>
          )
        return (
          <Popover key={i} opened={picking === i} onChange={(o) => setPicking(o ? i : null)} position="bottom" withArrow shadow="xl">
            <Popover.Target>
              <button
                type="button"
                className={classes.slot}
                data-filled={ability ? true : undefined}
                data-error={error ? true : undefined}
                title={error ? `${ability!.name}: ${error}` : ability ? `Level ${i + 1}: ${ability.name}` : `Pick the level ${i + 1} skill`}
                aria-label={ability ? `Level ${i + 1}: ${ability.name}. Change` : `Pick the level ${i + 1} skill`}
                onClick={() => setPicking(picking === i ? null : i)}
              >
                {face}
                <i>{i + 1}</i>
              </button>
            </Popover.Target>
            <Popover.Dropdown p={8}>
              <div className={classes.pickCap}>Level {i + 1}</div>
              <div className={classes.pick}>
                {hero.abilities.map((a) => {
                  const trial = [...skills]
                  trial[i] = a.name
                  const why = validateSkill(hero, trial, i)
                  return (
                    <Tooltip key={a.name} label={why ? `${a.name}: ${why}` : a.name} openDelay={100}>
                      <button type="button" className={classes.pickBtn} disabled={!!why} onClick={() => set(i, a.name)} aria-label={`Learn ${a.name}`}>
                        <GameIcon name={a.icon} size={36} alt="" />
                      </button>
                    </Tooltip>
                  )
                })}
                {ability && (
                  <Tooltip label="Clear" openDelay={100}>
                    <button type="button" className={classes.pickBtn} data-clear onClick={() => set(i, '')} aria-label="Clear this level">
                      <IconX size={18} />
                    </button>
                  </Tooltip>
                )}
              </div>
            </Popover.Dropdown>
          </Popover>
        )
      })}
    </div>
  )
}

/** Hero, level and XP after the route; below the bar, the skill learned at each level reached. */
export function LevelBar({ map, route, compact, onSkillsChange }: { map: GameMap; route: Route; compact?: boolean; onSkillsChange?: (skills: string[]) => void }) {
  const { final } = simulateRoute(map, route.steps)
  const hero = route.hero ? HERO_BY_NAME[route.hero] : null
  const capped = final.level >= 5
  // only the current level's progress: empty at the start of a level, full at the next one
  const progress = capped ? 1 : final.progress
  const toNext = capped ? 'Level 5: creeps give no more XP' : `${Math.round(final.intoLevel)} / ${final.levelSpan} XP to level ${final.level + 1}`

  const body = (
    <div className={classes.wrap}>
      <span className={classes.level}>Lv {final.level}</span>
      <div
        className={classes.track}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={capped ? 1 : final.levelSpan}
        aria-valuenow={capped ? 1 : Math.round(final.intoLevel)}
        aria-label={`XP toward level ${final.level + 1}`}
      >
        <div className={classes.fill} style={{ width: `${progress * 100}%` }} />
      </div>
      <span className={classes.sub}>{toNext}</span>
      {hero && <SkillSlots hero={hero} skills={route.skills} levels={final.level} onChange={onSkillsChange} />}
    </div>
  )

  const title = hero ? (
    <span className={classes.heroTitle}>
      <GameIcon name={hero.icon} size={22} alt="" />
      {hero.name}
    </span>
  ) : (
    'Hero level'
  )

  if (compact)
    return (
      <section className={classes.compactBox}>
        {hero && <div className={classes.compactHead}>{title}</div>}
        {body}
      </section>
    )

  return (
    <Win title={title} tone="white" right={<span>{Math.round(final.xp)} XP total</span>}>
      {body}
    </Win>
  )
}
