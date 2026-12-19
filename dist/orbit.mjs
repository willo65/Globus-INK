export const rad=Math.PI/180, tilt=(51+46/60)*rad, daily=84952
export const wrap=x=>((x%360)+360)%360
export function advance(state,pulses){
  state.time+=pulses
  state.u+=360*pulses/(state.period*.6)
  state.a-=360*pulses/daily
}
export function position({u,a}){
  const s=Math.sin(u*rad)
  return {lat:Math.asin(Math.sin(tilt)*s)/rad,
    lon:wrap(a+Math.atan2(Math.cos(tilt)*s,Math.cos(u*rad))/rad)}
}
// Earth-fixed vector -> [toward viewer, panel right, panel up].
// The shaft runs horizontally. Positive along-track points up, so a
// fixed landmark drops through the sight. See K3 and docs/research/validation.md.
export function frame({u,a}){
 const c=Math.cos(a*rad),s=Math.sin(a*rad),h=Math.cos(tilt),k=Math.sin(tilt)
 const p=Math.cos(u*rad),q=Math.sin(u*rad)
 return ([x,y,z])=>{
   const X=c*x+s*y,Y=c*y-s*x,B=h*Y+k*z
   return [p*X+q*B,k*Y-h*z,p*B-q*X]
 }
}

// u measures drive travel for the replay slider. The manual orbital
// correction shifts the cam independently of elapsed drive pulses.
export function physical(s){
  return {...s,u:s.u+s.offset}
}
export function align(s,axis,value){
  if(axis==='orbit') s.offset=wrap(value)-s.u
  else if(axis==='daily') s.a+=value-position(physical(s)).lon
  else throw new Error('Unknown shaft')
}
export function ready(s){
  const {lon}=position(physical(s))
  return s.period===9150 && Math.abs(wrap(physical(s).u+180)-180)<.005 && Math.abs(lon-45)<.005
}
