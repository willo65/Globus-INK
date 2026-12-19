// Original mono samples, generated locally once per voice. Pitch, levels,
// damping and small offsets between contacts are artistic estimates.
export const sampleRate=32000
const tau=2*Math.PI
const strikes={
  // [delay in ms, strength, pitch ratio]. Two pawls pull in and release
  // around the edges of the same 100 ms pulse (K2, drive solenoids).
  pulse:[[0,1,.87],[4,.54,1.16],[13,.19,1.45],[100,.53,1.19],[106,.35,1.33]],
  selector:[[0,.45,1.24],[18,1,.68],[22,.48,.92],[35,.16,1.38]],
  stop:[[0,1,.74],[7,.58,1.23],[19,.22,.96]],
  dial:[[0,.9,1.52],[7,.4,1.17]],
  wheel:[[0,.7,1],[9,.33,1.3],[17,.2,1.61]]
}
function randomNoise(){
  let seed=1735
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/2147483648-1
  }
}
function impact(events){
  const samples=new Float32Array(Math.round((events.at(-1)[0]+110)*sampleRate/1000))
  const noise=randomNoise()
  for(const [delay,weight,pitch] of events){
    const start=delay*sampleRate/1000
    let last=0
    for(let i=start;i<samples.length;i++){
      const t=(i-start)/sampleRate
      const white=noise()
      const transient=(white-.54*last)*Math.exp(-780*t)
      last=white
      const mode=(hz,decay)=>Math.sin(tau*hz*t)*Math.exp(-t/decay)
      // The case is shared. Different steel parts excite different overtones.
      const body=.31*mode(326,.014)+.16*mode(591,.010)
      const pawl=.6*mode(1275*pitch,.004)+.36*mode(2961*pitch,.003)+.14*mode(4195*pitch,.006)
      samples[i]+=weight*(transient+body+pawl)*(1-Math.exp(-16000*t))
    }
  }
  return samples
}
function motor(){
  // A two-second loop. Integer cycle counts keep the shaft, gear mesh
  // and their modulation phase-continuous through the splice.
  const n=sampleRate*2, samples=new Float32Array(n)
  const noise=randomNoise()
  let dark=0,brush=0
  for(let i=0;i<n;i++){
    const p=tau*i/n
    const shaft=146*p+.14*Math.sin(9*p)+.026*Math.sin(23*p)
    const mesh=8*shaft+.32*Math.sin(shaft)
    const white=noise()
    dark+=.09*(white-dark)
    brush+=.48*(white-brush)
    const friction=(brush-dark)*(.31+.10*Math.sin(shaft))
    samples[i]=friction+.16*Math.sin(shaft)+.24*Math.sin(3*shaft)
      +.11*Math.sin(5*shaft)+.09*Math.sin(mesh)+.035*Math.sin(2*mesh)
      +.06*Math.sin(623*p+.35*Math.sin(14*p))
  }
  return samples
}
export function waveform(name){
  const data=name==='motor'?motor():impact(strikes[name])
  let peak=0
  for(const x of data)peak=Math.max(peak,Math.abs(x))
  for(let i=0;i<data.length;i++)data[i]/=peak
  return data
}
