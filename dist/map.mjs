import {frame} from './orbit.mjs'

// Columns of Earth -> instrument rotation. Their dot products with a
// sightline give the inverse rotation without a second attitude model.
export const basis=actual=>projectionMatrix(frame(actual))
export function projectionMatrix(rotate){
  return [rotate([1,0,0]),rotate([0,1,0]),rotate([0,0,1])].flat()
}
export function uv(m,x,y){
  const d=Math.sqrt(Math.max(0,1-x*x-y*y))
  const a=m[0]*d+m[1]*x+m[2]*y
  const b=m[3]*d+m[4]*x+m[5]*y
  const c=m[6]*d+m[7]*x+m[8]*y
  return [.5+Math.atan2(b,a)/(2*Math.PI),.5-Math.asin(Math.min(1,Math.max(-1,c)))/Math.PI]
}

function hardware(gl,img){
  const program=gl.createProgram()
  function compile(type,source){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  compile(gl.VERTEX_SHADER,`#version 300 es
    out vec2 point;
    void main(){
      point=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(point,0.,1.);
    }`)
  compile(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec2 point;
    uniform mat3 basis;
    uniform sampler2D atlas;
    uniform float zoom;
    out vec4 pixel;
    void main(){
      vec2 p=point/zoom;
      vec3 earth=vec3(sqrt(max(0.,1.-dot(p,p))),p)*basis;
      vec2 uv=vec2(.5+atan(earth.y,earth.x)/6.283185307,
                   .5-asin(clamp(earth.z,-1.,1.))/3.141592654);
      // Wrap the horizontal derivative as well as the longitude at 180°.
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      dx.x-=round(dx.x);
      dy.x-=round(dy.x);
      pixel=textureGrad(atlas,uv,dx,dy);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const target=gl.TEXTURE_2D
  gl.bindTexture(target,gl.createTexture())
  gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
  gl.generateMipmap(target)
  const matrix=gl.getUniformLocation(program,'basis')
  const scale=gl.getUniformLocation(program,'zoom')
  return (m,zoom)=>{
    gl.uniformMatrix3fv(matrix,false,m)
    gl.uniform1f(scale,zoom)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
}

// For browsers without WebGL use the same orthographic inverse on the CPU.
function software(canvas,img){
  const src=document.createElement('canvas')
  const w=src.width=img.naturalWidth,h=src.height=img.naturalHeight
  const tex=src.getContext('2d')
  tex.drawImage(img,0,0)
  const data=new Uint32Array(tex.getImageData(0,0,w,h).data.buffer)
  const ctx=canvas.getContext('2d')
  return (m,zoom,detail)=>{
    const size=detail?960:512
    if(canvas.width!==size)canvas.width=canvas.height=size
    const out=ctx.createImageData(size,size),pixels=new Uint32Array(out.data.buffer)
    for(let j=0;j<size;j++){
      const y=(1-(2*j+1)/size)/zoom
      for(let i=0;i<size;i++){
        const x=((2*i+1)/size-1)/zoom
        if(x*x+y*y>1)continue
        const [u,v]=uv(m,x,y)
        pixels[j*size+i]=data[Math.min(h-1,Math.floor(h*v))*w+Math.floor(w*u)%w]
      }
    }
    ctx.putImageData(out,0,0)
  }
}
export async function loadMap(canvas){
  const img=new Image()
  img.src=new URL('./atlas.webp',import.meta.url)
  await img.decode()
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})
  if(gl){
    try{
      const limit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
      if(img.naturalWidth<=limit)return hardware(gl,img)
      const resized=document.createElement('canvas')
      resized.width=limit
      resized.height=limit/2
      resized.getContext('2d').drawImage(img,0,0,limit,limit/2)
      return hardware(gl,resized)
    }catch(e){console.warn(e)}
  }
  if(gl){
    const replacement=canvas.cloneNode()
    canvas.replaceWith(replacement)
    canvas=replacement
  }
  return software(canvas,img)
}
