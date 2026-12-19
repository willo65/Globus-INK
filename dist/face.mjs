import {wrap} from './orbit.mjs'
const get=id=>document.getElementById(id)
const mod=(v,n)=>((v%n)+n)%n
export function turns(s){
 return mod(s.u/360+s.turnBias,1000)
}
export function setTurns(s,n){
 s.turnBias=Math.round(Math.max(0,Math.min(999.9,n))*10)/10-s.u/360
}

// Only change the SVG ticks when a new major division enters the window.
let lastLon,lastLat
function strips(lat,lon){
 const center=Math.floor(lon/10)*10
 const middle=Math.floor(lat/10)*10
 if(lastLon!==center){
   lastLon=center
   let ticks=''
   for(let i=-50;i<=50;i+=2){
     const value=wrap(i+center)
     const x=141+3.86*i
     ticks+='<path stroke="#302d24" stroke-width="'+(value%10?1.7:3.5)+'" d="M'+x+' 0 v'+(value%10?13:21)+'"/>'
     if(value%20===0)ticks+='<text text-anchor="middle" x="'+x+'" y="39">'+value+'</text>'
   }
   get('east').innerHTML=ticks
 }
 get('east').setAttribute('transform','translate('+((center-lon)*3.86)+' 0)')
 if(lastLat!==middle){
   lastLat=middle
   const zero=123+middle*3.48
   let ticks='<rect x="0" y="-500" width="53" height="'+(500+zero)+'" fill="#3474aa"/><rect x="0" y="'+zero+'" width="53" height="600" fill="#e3af52"/>'
   for(let i=-90;i<=90;i+=2){
     const y=zero-i*3.48
     if(y< -65||y>310)continue
     const color=i>0?'#fff9e8':'#332b20'
     ticks+='<path stroke="'+color+'" stroke-width="'+(i%10?1.8:3.7)+'" d="M1 '+y+' h'+(i%10?13:22)+'"/>'
     if(i%20===0)ticks+='<text text-anchor="middle" fill="'+color+'" x="37" y="'+(y+8)+'">'+Math.abs(i)+'</text>'
   }
   get('north').innerHTML=ticks
 }
 get('north').setAttribute('transform','translate(0 '+((lat-middle)*3.48)+')')
}

const previous={}
function drums(id,num,count,comma,selected=-1,roll=0){
 const key=num+':'+selected+':'+roll
 if(previous[id]===key)return
 previous[id]=key
 const digits=String(num).padStart(count,'0')
 let markup=''
 for(let i=0;i<count;i++){
   const n=Number(digits[i])
   const shift=roll&&/^9*$/.test(digits.slice(i+1))?roll:0
   const strip=[-1,0,1].map(k=>'<span style="transform:translateY('+((k-shift)*100)+'%)">'+mod(n+k,10)+'</span>').join('')
   markup+=(i===comma?'<i>,</i>':'')+'<b class="'+(i===selected?'selected':'')+'">'+strip+'</b>'
 }
 get(id).innerHTML=markup
 const name={revDigits:'Revolutions',periodDigits:'Orbital period',landingDigits:'Landing angle'}[id]
 get(id).setAttribute('aria-label','Edit '+name.toLowerCase()+', '+(comma<0?digits:digits.slice(0,comma)+'.'+digits.slice(comma)))
}
export function gauges(s,lat,lon,motor){
 strips(lat,lon)
 const place=Number(get('step').value)
 const index=place===1?0:place===.1?1:2
 get('periodPointer').style.setProperty('background-position-x',index*50+'%')
 get('place').setAttribute('aria-label','Period step '+place+' minutes. Click to change.')
 get('periodKnob').setAttribute('aria-valuenow',s.period/100)
 get('periodKnob').setAttribute('aria-valuetext',(s.period/100).toFixed(2)+' minutes')
 get('periodKnob').style.setProperty('--turn',s.period*3.6+'deg')
 const count=Math.round(turns(s)*1e9)/1e8
 const tenths=Math.floor(count+1e-8)%10000
 const roll=Math.max(0,Math.round((count%1-.88)/.12*30)/30)
 drums('periodDigits',s.period,4,2,index+1)
 drums('revDigits',tenths,4,3,-1,roll)
 drums('landingDigits',motor.angle,3,-1)
 get('rev').setAttribute('aria-valuenow',tenths/10)
 get('rev').setAttribute('aria-valuetext',(tenths/10).toFixed(1)+' revolutions')
 get('rev').style.setProperty('--turn',s.turnBias*360+'deg')
 get('revValue').textContent=(tenths/10).toFixed(1)
 get('dailyValue').textContent=(Number(lon.toFixed(2))%360).toFixed(2)
}
