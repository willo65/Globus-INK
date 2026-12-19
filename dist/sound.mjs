import {sampleRate,waveform} from './mechanics.mjs'

// The simulation owns the clock and the stops. Audio only observes them.
const levels={pulse:.25,selector:.48,stop:.38,dial:.19,wheel:.12,motor:.09}
const samples=new Map()
function buffer(context,name){
  if(!samples.has(name)){
    const data=waveform(name)
    const clip=context.createBuffer(1,data.length,sampleRate)
    clip.copyToChannel(data,0)
    samples.set(name,clip)
  }
  return samples.get(name)
}
export function instrumentSound(){
  let ctx,master,drive=false,hidden=false,loop=null,volume=.6
  let lastTick=-Infinity,lastDial=-Infinity
  const voices=new Set()

  function play(name,rate=1){
    if(!ctx||hidden||ctx.state!=='running'||volume===0)return
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    source.buffer=buffer(ctx,name)
    const t=ctx.currentTime
    const voice={name,source,gain}
    source.connect(gain)
    gain.connect(master)
    if(name==='motor'){
      source.loop=true
      source.playbackRate.setValueAtTime(rate*.58,t)
      source.playbackRate.exponentialRampToValueAtTime(rate,t+.105)
      gain.gain.setValueAtTime(0,t)
      gain.gain.linearRampToValueAtTime(levels.motor,t+.046)
    }else{
      gain.gain.value=levels[name]
      source.playbackRate.value=rate
    }
    voices.add(voice)
    source.onended=()=>{
      voices.delete(voice)
      source.disconnect()
      gain.disconnect()
    }
    source.start()
    return voice
  }
  function fade(voice){
    if(!voice||!voices.delete(voice))return
    const t=ctx.currentTime,param=voice.gain.gain
    const level=param.value
    param.cancelScheduledValues(t)
    param.setValueAtTime(level,t)
    param.linearRampToValueAtTime(0,t+.014)
    voice.source.stop(t+.016)
  }
  function silence(){
    for(const voice of voices)fade(voice)
    loop=null
  }
  function disable(){
    silence()
    // Let the 14 ms fade finish before releasing this context. A rapid
    // second toggle may already have opened another one by then.
    const previous=ctx
    if(previous)setTimeout(()=>previous.close().catch(()=>{}),40)
    ctx=master=null
    lastTick=lastDial=-Infinity
  }
  async function enable(){
    // Called directly from a click or keypress. No startup autoplay.
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Audio)return false
    try{
      ctx=new Audio()
      master=ctx.createGain()
      master.gain.value=volume
      master.connect(ctx.destination)
      await ctx.resume()
      if(ctx?.state==='running')return true
    }catch{}
    disable()
    return false
  }
  function motion(running,motor){
    drive=running&&!hidden
    const target=motor.selected?motor.angle:0
    const direction=drive?Math.sign(target-motor.travel):0
    if(!drive)for(const v of voices)if(v.name==='pulse')fade(v)
    if(loop && loop.direction!==direction){fade(loop);loop=null}
    if(!loop && direction){
      loop=play('motor',direction>0?1:.94)
      if(loop)loop.direction=direction
    }
  }
  return {
    enable,disable,motion,
    setVolume(percent){
      volume=Math.max(0,Math.min(100,percent))/100
      if(master)master.gain.setTargetAtTime(volume,ctx.currentTime,.012)
    },
    visible(show){
      hidden=!show
      if(hidden)silence()
    },
    advance(time,n,speed,motor,moved){
      if(!ctx||!drive||hidden)return
      // At 1x use every whole pulse. At 60x use every sixtieth.
      // Never play a backlog of clicks after a late animation frame.
      if(n && Math.floor((time+1e-7)/speed)>Math.floor((time-n+1e-7)/speed)
          && ctx.currentTime-lastTick>.5){
        play('pulse')
        lastTick=ctx.currentTime
      }
      if(moved){
        motion(true,motor)
        if(motor.travel===(motor.selected?motor.angle:0))play('stop',motor.selected?1:.88)
      }
    },
    selector(){play('selector')},
    knob(stepped){
      if(ctx && ctx.currentTime-lastDial>=.045){
        play(stepped?'dial':'wheel',.97+Math.random()*.06)
        lastDial=ctx.currentTime
      }
    }
  }
}
