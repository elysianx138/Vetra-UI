// Sample the exact same cover crop as the photo outside the player.
export function water(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', { antialias:false, preserveDrawingBuffer:true })
  if (!gl) return
  const program = gl.createProgram()!
  function attach(type:number, code:string) {
    const shader = gl!.createShader(type)!
    gl!.shaderSource(shader, '#version 300 es\n' + code)
    gl!.compileShader(shader)
    gl!.attachShader(program,shader)
    gl!.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,`out vec2 uv;
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
      uv=vec2(p.x,1.-p.y);
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`)
  attach(gl.FRAGMENT_SHADER,`precision highp float;
    uniform highp sampler2D scene;
    uniform vec4 crop;
    uniform vec2 size;
    uniform highp sampler2D slopes;
    in vec2 uv;
    out vec4 pixel;
    void main(){
      vec2 slope=(texture(slopes,uv).rg*255.-128.)/85.;
      vec2 flow=slope*inversesqrt(1.+dot(slope,slope));
      vec2 q=(uv-.5)*size;
      vec2 b=abs(q)-size*.5+30.;
      float edge=30.-length(max(b,0.))-min(max(b.x,b.y),0.);
      vec2 bend=sign(q)*smoothstep(size*.5-36.,size*.5,abs(q))*exp(-max(edge,0.)*.10);
      vec2 sampleUV=uv+(flow*34.-bend*15.)/size;
      vec3 c=texture(scene,crop.xy+crop.zw*sampleUV).rgb;
      float light=dot(flow,vec2(-.65,-.76));
      c+=light*.32+pow(max(light,0.),3.)*.55;
      pixel=vec4(c,1.);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const texture=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  const loc=(key:string)=>gl.getUniformLocation(program,key)
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const slopes=gl.createTexture()
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D,slopes)
  gl.uniform1i(loc('slopes'),1)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)

  // Four CSS pixels per cell. Only the surface normals go to the GPU.
  let cols=0, rows=0, height=new Float32Array(), velocity=new Float32Array()
  let normals=new Uint8Array(), damping=new Float32Array()
  let frame=0, last=0, until=0, ready=false
  let previous:{x:number;y:number;id:number}|undefined
  function step(){
    for(let y=1;y<rows-1;y++){
      for(let i=y*cols+1;i<(y+1)*cols-1;i++){
        const lap=height[i-1]+height[i+1]+height[i-cols]+height[i+cols]-4*height[i]
        velocity[i]=(velocity[i]+.33*lap)*damping[i]
      }
    }
    for(let i=0;i<height.length;i++)height[i]+=velocity[i]
  }
  function draw(now:number){
    // Fixed 90 Hz integration keeps the wave speed independent of display refresh.
    last=Math.max(last,now-100)
    while(last+1000/90<=now){step();last+=1000/90}
    const gain=85*Math.min(1,Math.max(0,(until-now)/700))
    for(let i=cols;i<height.length-cols;i++){
      normals[2*i]=Math.max(0,Math.min(255,128.5+gain*(height[i+1]-height[i-1])))
      normals[2*i+1]=Math.max(0,Math.min(255,128.5+gain*(height[i+cols]-height[i-cols])))
    }
    gl!.texSubImage2D(gl!.TEXTURE_2D,0,0,0,cols,rows,gl!.RG,gl!.UNSIGNED_BYTE,normals)
    gl!.drawArrays(gl!.TRIANGLES,0,3)
    frame=now<until?requestAnimationFrame(draw):0
    if(!frame){height.fill(0);velocity.fill(0)}
  }
  function reset(){
    cancelAnimationFrame(frame)
    previous=undefined
    until=0
    last=performance.now()
    if(ready)draw(last)
  }
  function disturb(x:number,y:number,force:number){
    for(let j=Math.max(1,Math.floor(y)-14);j<=Math.min(rows-2,y+14);j++){
      for(let k=Math.max(1,Math.floor(x)-14);k<=Math.min(cols-2,x+14);k++){
        const r=((k-x)**2+(j-y)**2)/33
        // A depression surrounded by a raised rim displaces water without adding volume.
        velocity[j*cols+k]+=force*(r-1)*Math.exp(-r)
      }
    }
  }
  function trace(e:PointerEvent){
    if(!ready||motion.matches)return
    const rect=canvas.getBoundingClientRect()
    const x=(e.clientX-rect.left)*cols/rect.width, y=(e.clientY-rect.top)*rows/rect.height
    if(x<0||x>cols||y<0||y>rows){previous=undefined;return}
    if(e.type==='pointermove' && previous?.id===e.pointerId){
      const dx=x-previous.x,dy=y-previous.y,d=Math.hypot(dx,dy)
      if(d<.45)return
      const count=Math.ceil(d/1.6)
      for(let i=1;i<=count;i++)disturb(previous.x+dx*i/count,previous.y+dy*i/count,.085*d/count)
    }else disturb(x,y,e.type==='pointerdown'?1.2:.45)
    previous={x,y,id:e.pointerId}
    const now=performance.now()
    until=now+3200
    if(!frame){last=now-12;frame=requestAnimationFrame(draw)}
  }
  motion.addEventListener('change',reset)
  function resize(){
    if(!ready)return
    const a=photo.getBoundingClientRect(), b=canvas.getBoundingClientRect()
    const s=Math.max(a.width/photo.naturalWidth,a.height/photo.naturalHeight)
    const w=photo.naturalWidth*s,h=photo.naturalHeight*s
    canvas.width=b.width*Math.min(devicePixelRatio,1.5)
    canvas.height=b.height*Math.min(devicePixelRatio,1.5)
    gl!.viewport(0,0,canvas.width,canvas.height)
    gl!.uniform4f(loc('crop'),(b.left-a.left+(w-a.width)/2)/w,(b.top-a.top+(h-a.height)/2)/h,b.width/w,b.height/h)
    gl!.uniform2f(loc('size'),b.width,b.height)
    cols=Math.max(3,Math.ceil(b.width/4))
    rows=Math.max(3,Math.ceil(b.height/4))
    height=new Float32Array(cols*rows)
    velocity=new Float32Array(cols*rows)
    normals=new Uint8Array(cols*rows*2).fill(128)
    damping=height.map((_,i)=>{
      const x=i%cols,y=Math.floor(i/cols)
      return .981-.19*Math.max(0,1-Math.min(x,y,cols-1-x,rows-1-y)/10)**2
    })
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RG8,cols,rows,0,gl!.RG,gl!.UNSIGNED_BYTE,null)
    reset()
  }
  function load(){
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,photo)
    gl!.activeTexture(gl!.TEXTURE1)
    ready=true
    resize()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(photo)
  if(photo.naturalWidth)load()
  else photo.addEventListener('load',load)
  return {
    trace,
    leave(){previous=undefined},
    dispose(){
      cancelAnimationFrame(frame)
      motion.removeEventListener('change',reset)
      gl.deleteTexture(slopes)
      observer.disconnect()
      photo.removeEventListener('load',load)
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
    }
  }
}
