// Orthographic projection of concentric (2,3) torus knots.
(() => {
  const canvas = document.querySelector('#knot'), ctx = canvas.getContext('2d')
  const slider = document.querySelector('figure input'), motion = document.querySelector('#motion')
  const {sin,cos,PI} = Math, tau = 2*PI
  const lines = Array.from({length:69},(_,j)=>{
    const u = j/68, phi = (u-.5)*1.32
    return Array.from({length:481},(_,k)=>{
      const t = tau*k/480, r = 2 + (.65+.55*u)*cos(3*t+phi)
      return [r*cos(2*t),r*sin(2*t),1.25*sin(3*t+phi)]
    })
  })
  function draw(angle){
    const a=angle*PI/180, b=.67+.42*sin(a), c=.32+a
    ctx.setTransform(1,0,0,1,480,450)
    ctx.clearRect(-480,-450,960,900)
    ctx.lineWidth=1
    ctx.strokeStyle='#e7d5b337'
    for(const r of [184,338,404]){
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()
    }
    for(let i=0;i<120;i++){
      const t=tau*i/120, r=i%10?411:428
      ctx.beginPath();ctx.moveTo(404*cos(t),404*sin(t));ctx.lineTo(r*cos(t),r*sin(t));ctx.stroke()
    }
    ctx.beginPath();ctx.moveTo(-455,0);ctx.lineTo(455,0);ctx.moveTo(0,-441);ctx.lineTo(0,441);ctx.stroke()
    ctx.save();ctx.rotate(-.43)
    ctx.globalCompositeOperation='lighter'
    const project=([x,y,z])=>{
      const v=x*sin(c)+y*cos(c)
      return [122*(x*cos(c)-y*sin(c)),122*(v*cos(b)-z*sin(b))]
    }
    lines.forEach((line,j)=>{
      ctx.strokeStyle=j%17===0?'#ffeac4bd':j<21?'#88c2c667':j<48?'#eed4ab67':'#e2895e94'
      ctx.lineWidth=j%17===0?1.8:1.04
      ctx.beginPath()
      for(const point of line)ctx.lineTo(...project(point))
      ctx.stroke()
    })
    for(let i=0;i<480;i+=8){
      ctx.beginPath()
      for(const line of lines)ctx.lineTo(...project(line[i]))
      ctx.strokeStyle='#f6cf983e';ctx.stroke()
    }
    for(const i of [35,195,355]){
      const [x,y]=project(lines[34][i])
      ctx.fillStyle='#ffdbab';ctx.shadowColor='#f09855';ctx.shadowBlur=18
      ctx.beginPath();ctx.arc(x,y,5,0,tau);ctx.fill()
    }
    ctx.restore()
  }
  let angle=18, last=0, frame, visible=true
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let moving=!reduce.matches
  function tick(now){
    if(now-last>50){
      angle=(angle+Math.min(now-last,100)*.004)%360
      slider.value=Math.floor(angle);draw(angle);last=now
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    motion.textContent=moving?'Pause Ⅱ':'Play ▷'
    if(visible && moving && !document.hidden)frame=requestAnimationFrame(tick)
  }
  motion.onclick=()=>{moving=!moving;sync()}
  slider.oninput=()=>{moving=false;sync();angle=+slider.value;draw(angle)}
  document.addEventListener('visibilitychange',sync)
  reduce.onchange=()=>{moving=!reduce.matches;sync()}
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
  draw(angle);sync()
})()
