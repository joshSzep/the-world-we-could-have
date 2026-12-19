// A still horizon. Seeded specks keep the composition steady when resizing.
const canvas=document.querySelector('canvas')
function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  canvas.width=w*d
  canvas.height=h*d
  const ctx=canvas.getContext('2d')
  ctx.scale(d,d)
  let seed=712
  function rand(){ seed=seed*16807%2147483647;return seed/2147483647 }
  const r=Math.max(w*1.16,h*.93), y=h*.807
  function glow(x,cy,rx,ry,stops){
    ctx.save()
    ctx.translate(x,cy)
    ctx.scale(rx,ry)
    let grad=ctx.createRadialGradient(0,0,0,0,0,1)
    stops.forEach(([pos,col])=>grad.addColorStop(pos,col))
    ctx.fillStyle=grad
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  glow(w/2,y,w*.68,h*.69,[[0,'#434451'],[.55,'#101219'],[1,'#030406']])
  for(let i=0;i<w*h/780;i++){
    let x=rand()*w,t=rand()*h
    ctx.fillStyle='rgba(238,235,218,'+(.12+.65*rand()**3)+')'
    ctx.beginPath();ctx.arc(x,t,.22+rand()**3*.83,0,7);ctx.fill()
  }
  glow(w/2,y,w*.44,h*.15,[[0,'#fff4da'],[.1,'#ffbd76ba'],[.48,'#b475473d'],[1,'#bf825000']])
  ctx.beginPath();ctx.arc(w/2,y+r,r,0,7)
  const edge=ctx.createLinearGradient(0,y,0,h)
  edge.addColorStop(0,'#fce2bd');edge.addColorStop(.16,'#e4bc8a');edge.addColorStop(.58,'#605d62');edge.addColorStop(1,'#030406')
  ctx.strokeStyle=edge;ctx.shadowColor='#ffc794';ctx.shadowBlur=10*d;ctx.lineWidth=1.3;ctx.stroke()
  ctx.shadowBlur=0
  const earth=ctx.createRadialGradient(w/2,y+r,r-.15*h,w/2,y+r,r)
  earth.addColorStop(0,'#020305');earth.addColorStop(.81,'#090b10');earth.addColorStop(1,'#202329')
  ctx.fillStyle=earth;ctx.fill()
  glow(w/2,y,w*.21,5,[[0,'#fff'],[.18,'#fff0cfcc'],[1,'#ffbb6600']])
  glow(w/2,y,w*.085,h*.045,[[0,'#fff4dc'],[.24,'#ffd39885'],[1,'#ffb65500']])
}
new ResizeObserver(paint).observe(canvas)
