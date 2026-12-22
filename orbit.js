'use strict'
// Exterior only, in the V32 Blender coordinate system.
async function startOrbit(geometry) {
let x,y,z,yaw,tilt,zoom,paint=()=>{}
function reset() {
  x=40; y=24; z=11; yaw=.29; tilt=.29; zoom=1
  paint()
}
function scale(k){zoom=Math.max(.5,Math.min(8,zoom*k));paint()}
$('reset').onclick=reset
$('in').onclick=()=>scale(1.23)
$('out').onclick=()=>scale(1/1.23)
function width(){return Math.max(109,57*canvas.clientWidth/canvas.clientHeight)/zoom}
function orbit(dx,dy){yaw-=dx;tilt=Math.min(Math.PI/2,Math.max(.005,tilt+dy));paint()}
canvas.onwheel=e=>{
  if(!e.ctrlKey && document.activeElement!==canvas)return
  e.preventDefault()
  scale(Math.exp(-e.deltaY*.0015))
}
canvas.onkeydown=e=>{
 let actions={ArrowLeft:()=>orbit(.15,0),ArrowRight:()=>orbit(-.15,0),ArrowDown:()=>orbit(0,-.12),ArrowUp:()=>orbit(0,.12),
 '+':()=>scale(1.2),'=':()=>scale(1.2),'-':()=>scale(.84),r:()=>$('reset').click()}
 if(actions[e.key]){actions[e.key]();e.preventDefault()}
}
const pointers=new Map()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const last=pointers.get(e.pointerId);if(!last)return
 pointers.set(e.pointerId,e)
 const dx=e.clientX-last.clientX,dy=e.clientY-last.clientY
 if(pointers.size===2){
  let p=[...pointers.values()].find(o=>o.pointerId!==e.pointerId)
  const dist=o=>Math.hypot(p.clientX-o.clientX,p.clientY-o.clientY)
  scale(dist(e)/Math.max(dist(last),1))
  pan(dx/2,dy/2)

 }else if(e.shiftKey||e.buttons===2){
  pan(dx,dy)
 }else orbit(dx*.008,dy*.008)
}
function pan(dx,dy){
  const unit=width()/canvas.clientWidth
  x-=unit*(dx*Math.cos(yaw)+dy*Math.sin(yaw)*Math.sin(tilt))
  y-=unit*(dx*Math.sin(yaw)-dy*Math.cos(yaw)*Math.sin(tilt))
  z+=unit*dy*Math.cos(tilt);paint()
}
canvas.oncontextmenu=e=>e.preventDefault()
// Indexed triangles from the saved Blender scenes. No local server or network requests.
async function unpack(data){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
 const buf=new DataView(await new Response(stream).arrayBuffer())
 let i=0,out=[]
 function read(){i+=2;return buf.getUint16(i-2,true)}
 while(i<buf.byteLength){
  i++ // Exterior mesh flag
  const n=read(),m=read(),pts=[]
  for(let j=0;j<n*3;j++){pts.push(buf.getInt16(i,true)/250);i+=2}
  for(let j=0;j<m;j++){
   const tri=[read()*3,read()*3,read()*3],c=[buf.getUint8(i++)/255,buf.getUint8(i++)/255,buf.getUint8(i++)/255]
   for(let k of tri)out.push(pts[k],pts[k+1],pts[k+2],...c)
  }
 }
 return new Float32Array(out)
}
async function init(){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!gl)throw Error('WebGL 2 unavailable')
 const vertices=await unpack(geometry)
 const prog=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 position; layout(location=1) in vec3 color;
 uniform vec3 center; uniform mat3 axes; out vec3 world; out vec3 rgb;
 void main(){world=position;rgb=color;gl_Position=vec4(axes*(position-center),1.);}`],
 [gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 world; in vec3 rgb; out vec4 frag;
 uniform mat3 sun; uniform sampler2D depthMap; uniform int casting;
 void main(){
  if(casting==1){frag=vec4(1.);return;}
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  vec3 light=normalize(vec3(.45,-.56,1.));
  vec3 q=sun*(world-vec3(40.,26.,10.))*.5+.5;
  float lit=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float d=texture(depthMap,q.xy+vec2(i,j)/1024.).r;
    lit+=step(q.z-.00065,d)/9.;
  }
  float intensity=.69+.15*n.z+.23*max(0.,dot(light,n))*lit+.065*lit;
  frag=vec4(rgb*intensity,1.);
 }`]]){
  const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(prog,s)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 const depth=gl.createTexture(), fb=gl.createFramebuffer()
 gl.bindTexture(gl.TEXTURE_2D,depth)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024)
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow buffer unavailable')
 const uniform=k=>gl.getUniformLocation(prog,k)
 function axes(a,b,w,h){
  const c=Math.cos(a),s=Math.sin(a),t=Math.cos(b),u=Math.sin(b)
  return [2*c/w,-2*s*u/h,-s*t/110,2*s/w,2*c*u/h,c*t/110,0,2*t/h,-u/110]
 }
 const sun=axes(Math.atan2(.45,.56),Math.atan2(1,Math.hypot(.45,.56)),123,123)
 gl.uniformMatrix3fv(uniform('sun'),false,sun)
 // The exterior is static, so the sun's shadow map only needs one pass.
 gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
 gl.bindTexture(gl.TEXTURE_2D,null)
 gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT)
 gl.uniform1i(uniform('casting'),1);gl.uniform3f(uniform('center'),40,26,10)
 gl.uniformMatrix3fv(uniform('axes'),false,sun);gl.drawArrays(gl.TRIANGLES,0,vertices.length/6)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,depth)
 let queued=false
 paint=()=>{
  if(queued)return
  queued=true
  requestAnimationFrame(draw)
 }
 function draw(){
  queued=false
  if(canvas.hidden || !canvas.clientWidth || !canvas.clientHeight)return
  const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(1900000/(canvas.clientWidth*canvas.clientHeight)))
  let w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1i(uniform('casting'),0);gl.uniform3f(uniform('center'),x,y,z)
  const matrix=axes(yaw,tilt,width(),width()*h/w)
  gl.uniformMatrix3fv(uniform('axes'),false,matrix)
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/6)
 }
 new ResizeObserver(paint).observe(canvas);paint()
}
reset()
await init()
}
