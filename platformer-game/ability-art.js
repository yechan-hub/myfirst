// Vector miniatures use a 100-by-100 drawing surface. Render a small, transparent
// copy on first use for the HUD and world, and draw the large portraits at native scale.
const abilityArt = Object.create(null);
function registerAbilityArt(entries) {
  for (const [key, paint] of Object.entries(entries)) {
    if (abilityArt[key]) throw new Error('Duplicate ability illustration: '+key);
    abilityArt[key] = paint;
  }
}
const abilityColors = {
  bolt:'#ffe66f', fire:'#ff7c51', boomerang:'#6bf6cc', ice:'#76daff', star:'#c3a5ff',
  prism:'#6cf0fc', sun:'#ffc661', reed:'#acda77', moon:'#94b9ff', eclipse:'#df95ff',
  jump3:'#acfbfa',dash2:'#77cdff',speed:'#ffce63',mega:'#ff8c58',glide:'#7bf4d5',
  rebound:'#92d9fc',pulse:'#c193ff',leeway:'#fdcb75',echo:'#6ee7d7',focus:'#7bcefa',
  blades:'#e9a3ff',magnet:'#ff7b78',shield:'#66e6e6',rescue:'#fcdb9b',amber:'#ffae56',
  lotusHeart:'#ff92c4',veil:'#a99aff',lodestar:'#f9cd6e',hourglass:'#efb166',
  mirror:'#9edcff',lion:'#fe9f56',oasis:'#71f2b8',lastlight:'#ff9c65',nova:'#ffb156',altar:'#73f7ed'
};
function artTools(c) {
  const ink='#10192d', gold='#ffce71';
  const paint=(shape,fill,stroke,width)=>{
    if(fill){c.fillStyle=fill;c.fill(shape);}
    if(stroke && width>0){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape);}
  };
  const path=(d,fill,stroke=ink,width=3)=>paint(new Path2D(d),fill,stroke,width);
  const line=(d,stroke=ink,width=3)=>path(d,null,stroke,width);
  function oval(x,y,rx,ry,fill,stroke=ink,width=3){
    const shape=new Path2D();
    shape.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    paint(shape,fill,stroke,width);
  }
  function pose(x,y,angle,draw,sx=1,sy=sx) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);draw();c.restore();
  }
  function grad(y1,y2,...colors) {
    const g=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function gem(x,y,r,fill,edge=gold) {
    pose(x,y,0,()=>{
      path('M0 -1.22 1 0 0 1.22 -1 0Z',fill,ink,.5);
      path('M0 -1.22 1 0 0 1.22 -1 0Z',null,edge,.2);
      path('M0 -1.07 0 0 -.85 0Z','#ffffffbb',null);
      path('M0 1.05 0 0 .85 0Z','#0c11456b',null);
      path('M0 -.65 .46 0 0 .65 -.46 0Z',fill,null);
      path('M0 -.65 .46 0 -.46 0Z','#ffffff65',null);
    },r);
  }
  function spark(x,y,r,color='#fff7cc'){
    pose(x,y,0,()=>{
      path('M0 -1 Q.12 -.14 .78 0 Q.12 .14 0 1 Q-.12 .14 -.78 0 Q-.12 -.14 0 -1',color,null);
    },r);
  }
  return {path,oval,line,gem,spark,pose,grad,ink,gold,c};
}
function paintAbility(c,key,x,y,size) {
  if (typeof Path2D==='undefined') return;
  c.save();
  c.translate(x,y); c.scale(size/100,size/100);
  c.lineJoin=c.lineCap='round';
  abilityArt[key](artTools(c));
  c.restore();
}
const abilitySprites=new Map();
function drawAbility(c,key,x,y,size) {
  if(!abilitySprites.has(key)) {
    const art=document.createElement('canvas');
    art.width=art.height=160;
    paintAbility(art.getContext('2d'),key,0,0,160);
    abilitySprites.set(key,art);
  }
  c.drawImage(abilitySprites.get(key),x-size/2,y-size/2,size,size);
}
function abilityImage(key,size=160) {
  const image=document.createElement('canvas');
  image.width=image.height=size;
  image.setAttribute('aria-hidden','true');
  image.dataset.ability=key;
  const c=image.getContext('2d');
  if(c?.drawImage && typeof Path2D!=='undefined')drawAbility(c,key,size/2,size/2,size);
  return image;
}

// Gold-leaf borders, a carved solar calendar and the stepped sanctuary in the distance.
function paintAbilityCard(c,key,number,category,title) {
  if (typeof Path2D==='undefined')return;
  const hue=abilityColors[key];
  const {oval,gem,line,path,spark,pose,grad}=artTools(c);
  c.save();
  c.scale(c.canvas.width/360,c.canvas.height/480);
  c.lineJoin='round';c.lineCap='round';
  c.fillStyle=grad(0,480,'#061420','#172c39','#081526');c.fillRect(0,0,360,480);
  const glow=c.createRadialGradient(180,189,5,180,188,276);
  glow.addColorStop(0,hue+'ae');glow.addColorStop(.48,hue+'3a');glow.addColorStop(1,hue+'00');
  c.fillStyle=glow;c.fillRect(0,0,360,480);
  const leaf=grad(0,480,'#ffebac','#98663f','#ffdd8f','#a47d4e','#ffe7a1');
  // Each plate has its own fixed star chart. It never advances gameplay randomness.
  for(let j=0;j<68;j++){
    const x=22+(j*139+number*17)%314, y=35+(j*j*17+number*61+j*8)%301;
    oval(x,y,j%5?.7:1.4,j%5?.7:1.4,j%2?'#fff4d889':hue+'88',null);
  }
  for(let k=0;k<2;k++) {
    const base=326+19*k;
    for(let i=-1;i<8;i++){
      const x=58*i+22*k, h=19+((i+1)*31+number*7+k*12)%57;
      c.fillStyle=k?'#0b1b2bdd':'#0f253667';
      for(let z=0;z<6;z++)c.fillRect(x+z*5,base-(z+1)*h/6,65-z*10,h/6+1);
      c.fillRect(x+28,base-h-10,9,13);
    }
  }
  c.fillStyle=grad(273,410,'#07182800','#081828e0','#091826');c.fillRect(0,273,360,207);
  for(const r of [115,122,137,140])oval(180,189,r,r,null,r===137?leaf:'#ebd39873',r===137?1.8:.86);
  for(let i=0;i<72;i++){
    pose(180,189,i*Math.PI/36,()=>{
      if(i%9===0) {
        path('M-5 -136 0 -151 5 -136 0 -124Z',leaf,'#463432',1);
        oval(0,-136,2.5,2.5,hue,null);
      }else line('M0 -134V'+(i%3?'-130':'-125'),i%3?'#f5dea877':leaf,i%3?1.1:2);
      if(i%2===0)path('M-3 -111 0 -44 3 -111Z',hue+'1b',null);
    });
  }
  oval(180,189,101,101,'#09172626',hue+'45',1);
  for(const [x,y,s] of [[75,116,8],[305,204,6],[100,280,6],[263,98,4]])spark(x,y,s);
  c.save();
  c.shadowColor='#030b19';c.shadowBlur=14;c.shadowOffsetY=7;
  // Composite before adding the shadow so individual facets stay bright.
  const icon=document.createElement('canvas');
  icon.width=icon.height=Math.ceil(c.canvas.width*.71);
  paintAbility(icon.getContext('2d'),key,0,0,icon.width);
  c.drawImage(icon,52,61,256,256);
  c.restore();
  line('M104 19H32L19 32V448L32 461H328L341 448V32L328 19H256',leaf,1.25);
  line('M122 10H24L10 24V456L24 470H336L350 456V24L336 10H238',leaf,2.3);
  for(const [x,y,a] of [[14,14,0],[346,14,1],[346,466,2],[14,466,3]]) {
    pose(x,y,a*Math.PI/2,()=>{
      path('M-5 29V-5H29L17 1H1V17Z',leaf,null);
      gem(11,11,5,hue);
      line('M8 26V43M26 8H43',leaf,1.5);
    });
  }
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold 14px Georgia, serif';c.fillStyle='#ffe2a1';
  c.fillText('L U M E N   ·   '+String(number).padStart(2,'0'),180,20);
  line('M44 354H158L166 359M316 354H202L194 359',leaf,1.6);
  gem(180,354,6,hue);
  c.font='bold 30px "Apple SD Gothic Neo", system-ui, sans-serif';c.fillStyle='#fff2d2';
  c.fillText(title,180,392,290);
  c.font='bold 17px "Apple SD Gothic Neo", system-ui, sans-serif';c.fillStyle=hue;
  c.fillText(category,180,429);
  for(const x of [133,227])spark(x,428,4,'#ffdd9a');
  c.restore();
}
