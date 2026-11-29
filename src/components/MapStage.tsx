import type { ReactNode } from 'react'
import type { GameMap } from '../types'
import classes from './MapStage.module.css'

/**
 * Map-first layout: the minimap owns the screen (on a darkened, blurred copy of itself),
 * a HUD bar runs across the top, setup sits in an optional left column, and the plan floats on the right,
 * right next to the map so it can be read at a glance on a second monitor.
 */
export function MapStage({ map, top, left, side, children }: { map: GameMap; top: ReactNode; left?: ReactNode; side: ReactNode; children: ReactNode }) {
  return (
    <section className={classes.stage} aria-label={`${map.name} route`}>
      <div className={classes.backdrop} style={{ backgroundImage: `url(${map.image})` }} aria-hidden />
      <div className={classes.top}>{top}</div>
      <div className={classes.body} data-left={left ? true : undefined}>
        {left && <div className={classes.left}>{left}</div>}
        <div className={classes.mapArea}>
          <div className={classes.mapBox} style={{ ['--ar' as string]: `${map.width / map.height}` }}>
            {children}
          </div>
        </div>
        <div className={classes.side}>{side}</div>
      </div>
    </section>
  )
}
