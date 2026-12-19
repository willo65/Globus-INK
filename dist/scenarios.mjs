import {rad,tilt,daily} from './orbit.mjs'

// The contact fix was a contemporary hand estimate. The training pass
// is a constructed alignment. See docs/research/scenarios.md for sources.
export const scenarios={
  rehearsal:{
    title:'Soyuz 16 · Dress rehearsal',date:'2 Dec 1974',
    record:'Filipchenko and Rukavishnikov tested the Apollo–Soyuz docking equipment in orbit. NASA reported an initial period of 89.3 minutes.',
    exercise:'Fly a simulated pass over Dzhusaly, station 7. The track is aligned to cross the sticker three minutes after the start.',
    source:'https://www.nasa.gov/wp-content/uploads/2023/04/1974.pdf#page=215',
    citation:'NASA chronology',
    period:8930,lat:45.7,lon:63.5,lead:180,turns:0,seconds:180,
    cue:'Find sticker 7 under the crosshair at +03:00. This pass is illustrative.'
  },
  docking:{
    title:'Soyuz 19 · First contact',date:'17 Jul 1975',
    record:'The Soviet press briefing put first contact with Apollo near 40° N, 20° W. A later ground call gave a period of 88.91 minutes.',
    exercise:'Start at the briefing’s approximate fix. Follow the Atlantic crossing for the roughly three and a half minutes it took to lock the two ships together.',
    source:'https://www.nasa.gov/wp-content/uploads/static/history/astp/documents/astp%20ussr5.pdf',
    citation:'Soviet mission transcript',
    period:8891,lat:40,lon:340,lead:0,turns:35,seconds:210,
    cue:'At +03:30, read the longitude at hard dock. The initial fix was a hand estimate.'
  }
}

// Both reference fixes are northbound. For a future crossing, back out
// both shafts independently so elapsed time and the replay origin stay zero.
export function alignment({lat,lon,period,lead,turns}){
  const phase=Math.asin(Math.sin(lat*rad)/Math.sin(tilt))
  const arc=Math.atan2(Math.cos(tilt)*Math.sin(phase),Math.cos(phase))/rad
  return {
    period,turnBias:turns,
    offset:phase/rad-360*lead/(period*.6),
    a:lon-arc+360*lead/daily,
    entry:50,duration:35
  }
}
