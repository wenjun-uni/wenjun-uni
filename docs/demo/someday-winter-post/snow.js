// Version 1. Geometry depends only on saved input, never the viewport or wall clock.
const Ice = (() => {
  const turn = Math.PI / 3
  const ink = ['#285b73','#266353','#704b77'], light = ['#bcdeff','#b5fae6','#e1caff']
  function random(seed) {
    return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  }
  function make(text,bands=[],ice=0,angle=0) {
    let seed=2166136261
    for (const s of text+'|'+bands.map(x=>Math.round(x*255)).join('.')) seed=Math.imul(seed^s.charCodeAt(0),16777619)
    return {v:1,seed:seed>>>0,ice,angle,bands}
  }
  function render(canvas,base,reply=null,t=1,u=1,night=false) {
    const c=canvas.getContext('2d',{willReadFrequently:true}), scale=canvas.width/220
    c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2)
    c.clearRect(-112,-112,224,224)
    c.rotate(base.angle)
    c.lineJoin='round'
    function layer(f,accent,p) {
      const r=random(base.seed), a=random(f.seed^1255127), n=7+Math.floor(r()*6)
      const color=accent?(night?'#ffcc96':'#ab4d28'):(night?light[base.ice]:ink[base.ice])
      const strength=(snow,i,other)=>snow.bands.length ? snow.bands[Math.min(snow.bands.length-1,Math.floor(i*snow.bands.length))] : other()
      const strands=[]
      function stroke(points,width,alpha,phase,fill=false) {
        const reveal=Math.max(0,Math.min(1,(p-phase)*7))
        if(!reveal)return
        const path=new Path2D()
        path.moveTo(...points[0])
        for (const [x,y] of points.slice(1)) path.lineTo(x,y)
        strands.push({path,width,alpha:alpha*reveal,fill})
      }
      const core=10+r()*10
      if(!accent){
        stroke([[0,0],[0,96]],2.4,.85,-.12)
        stroke([[-2,5],[-1.7,78],[0,99],[1.7,78],[2,5]],.55,.67,0)
        for(const d of [core*.43,core,core+3,core*1.52]){
          stroke([[0,d],[d*.866,d*.5]],.85,.8,d/170)
          stroke([[0,d],[d*.43,d*.75],[0,d*1.48],[-d*.43,d*.75],[0,d]],.45,.75,d/165)
        }
      }
      const plate=Math.floor(r()*(n-2))+1
      for(let j=0;j<n;j++){
        const k=(j+.45)/n
        const y=14+k*77, vol=strength(base,k,r)
        const L=Math.min(12+y*.67,104-y)*(0.24+.38*r()+.53*vol)
        const q=accent?strength(f,k,a):vol
        const phase=y/128
        const plateHere=j===plate||j===0
        const width=(j%3===0?1.7:.84)*(.62+vol)
        // Mirror every barb. Reply dendrites share exactly these attachment points.
        for(let sign of [-1,1]){
          const pt=(d,b=0)=>[sign*.866*d,y+.5*d+b]
          if(!accent){
            stroke([pt(0),pt(L)],width,.9,phase)
            if(plateHere || j===n-1){
              stroke([pt(0),pt(L*.52,L*.22),pt(L*1.16),pt(L*.52,-L*.22),pt(0)],.76,.72,phase,true)
              stroke([pt(0),pt(L*.52,L*.12),pt(L*.88)],.56,.8,phase)
            }
          } else {
            stroke([pt(L*.45),pt(L*(1+.26*q))],1.4,.92,phase)
          }
          const frets=2+Math.floor(L/9)
          for(let b=1;b<=frets;b++){
            const d=L*b/(frets+1)
            const m=L*(.14+.33*q)*(1-d/L*.75)*(b%2?.65:1)
            const h=accent?-m*1.2:m
            stroke([pt(d),pt(d,h)],b===2?1.12:.66,.88,phase+.052)
            if(m>4)stroke([pt(d,h*.58),pt(d+m*.32,h*.58)],.6,.8,phase+.09)
            if(b===2&&!accent)stroke([pt(d),pt(d+m*.78,-m*.78)],.7,.8,phase+.06)
          }
        }
      }
      for(let i=0;i<6;i++){
        c.rotate(turn)
        for(let j=0;j<2;j++){
          c.save()
          if(!j)c.translate(.38,.48)
          c.strokeStyle=!j?(night?color:'#fffdf2'):color
          c.fillStyle=color
          for(const s of strands){
            c.lineWidth=s.width+(j?0:.6)
            c.globalAlpha=s.alpha*(j?1:night?.22:.8)
            c.stroke(s.path)
            if(j&&s.fill){ c.globalAlpha=s.alpha*.27;c.fill(s.path) }
          }
          c.restore()
        }
      }
    }
    c.save()
    c.beginPath();c.arc(0,0,110*Math.min(t*1.15,1),0,2*Math.PI);c.clip()
    layer(base,false,t)
    c.restore()
    if(reply)layer(reply,true,u)
    c.resetTransform()
  }
  function grow(canvas,base,reply,animate=true) {
    const start=performance.now()
    function tick(){
      if(!canvas.isConnected)return
      const t=animate?Math.min(1,(performance.now()-start)/1650):1
      render(canvas,base,reply,reply?1:t,t)
      if(t<1)requestAnimationFrame(tick)
    }
    tick()
  }
  function wallpaper(g,reply){
    const cv=document.createElement('canvas');cv.width=1290;cv.height=2796
    const c=cv.getContext('2d'), r=random(g.snow.seed)
    const palette=['#22425a','#224944','#453953']
    const grad=c.createRadialGradient(645,1180,0,645,1180,1680)
    grad.addColorStop(0,palette[g.snow.ice]);grad.addColorStop(1,'#070e19')
    c.fillStyle=grad;c.fillRect(0,0,cv.width,cv.height)
    const pixels=c.getImageData(0,0,cv.width,cv.height)
    for(let i=0;i<pixels.data.length;i+=4){
      let n=(r()-.5)*8
      for(let j=0;j<3;j++)pixels.data[i+j]+=n
    }
    c.putImageData(pixels,0,0)
    for(let i=0;i<730;i++){
      c.fillStyle='rgba(255,247,225,'+(r()**3*.62)+')'
      c.beginPath();c.arc(r()*1290,r()*2796,r()**4*3.9+.52,0,Math.PI*2);c.fill()
    }
    const big=document.createElement('canvas');big.width=big.height=1100
    render(big,g.snow,reply?.snow,1,1,true)
    c.shadowColor=light[g.snow.ice];c.shadowBlur=12
    c.drawImage(big,95,755)
    c.shadowBlur=0;c.textAlign='center';c.fillStyle='#fff5de'
    c.font='56px Song, Songti SC, serif'
    c.fillText(g.snowName||'冬夜',645,2070,1040)
    c.font='30px Georgia';c.fillStyle='#d2bc97';c.fillText('S  O  M  E  D  A  Y',645,2550)
    return cv.toDataURL()
  }
  return {make,render,grow,wallpaper}
})()

function snowfall(canvas,reduce){
  const c=canvas.getContext('2d'), particles=[]
  let w,h,frame=0,last=0
  function resize(){
    const d=Math.min(devicePixelRatio,2)
    w=innerWidth;h=innerHeight;canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
    particles.length=0
    for(let i=0;i<Math.min(236,w*h/5300+14);i++){
      const z=Math.random()
      particles.push({x:Math.random()*w,y:Math.random()*h,z,phase:Math.random()*6.28})
    }
    if(reduce)paint(0)
  }
  function paint(now) {
    let step=Math.min(.048,(now-last)/1000);last=now
    c.clearRect(0,0,w,h)
    for(const f of particles){
      const {z,phase}=f, size=.48+z*z*1.45+(z>.965?1.42:0)
      f.y+=step*(14+z**2*60)
      f.x+=step*(6+z*14+Math.sin(now/2200+phase)*11)
      if(f.y>h+7){f.y=-7;f.x=Math.random()*w}
      if(f.x>w+7)f.x=-7
      const warm=f.x/w>.45&&f.y/h<.72
      const opacity=(.4+.46*z)*(.86+.14*Math.sin(phase+now/1700))*(warm?1:.8)*(z>.965?.53:1)
      const g=c.createRadialGradient(f.x,f.y,0,f.x,f.y,size*1.65)
      const tone=warm?'255,239,212':'223,234,252'
      g.addColorStop(0,'rgba('+tone+','+opacity+')')
      g.addColorStop(1,'rgba('+tone+',0)')
      c.fillStyle=g;c.fillRect(f.x-2*size,f.y-2*size,4*size,4*size)
    }
    if(!reduce)frame=requestAnimationFrame(paint)
  }
  resize();if(!reduce)paint(0)
  addEventListener('resize',resize)
  return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',resize)}
}
