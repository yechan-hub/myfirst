// Field notes. Paint a fresh, still pose rather than sampling a live enemy.
// A trip to the atlas never consumes a random number or advances a game clock.
function showAtlas(initial=0) {
  const list = document.getElementById('panel-list');
  document.getElementById('panel-name').textContent = '유적 도감';
  document.getElementById('panel-note').textContent = '문양과 움직임을 살펴보고 다음 모험을 준비하세요.';
  list.replaceChildren();
  list.className = 'atlas';
  const monsters = window.LumenBestiary, guardians = window.LumenGuardians;
  function node(tag, parent, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  const tabs = node('div',list);
  tabs.setAttribute('role','tablist');
  tabs.setAttribute('aria-label','도감 분류');
  const panel = node('div',list);
  panel.id = 'atlas-entries';
  panel.setAttribute('role','tabpanel');
  panel.tabIndex = 0;
  const sections = [
    {title:'몬스터', entries:monsters.types.map(type=>({type,...monsters.info(type)}))},
    {title:'수호자', entries:guardians.list},
    {title:'장치', entries:Object.entries(deviceInfo).map(([type,[name,tip]])=>({type,name,tip}))},
  ];
  function portrait(art,section,entry,i) {
    const c = art.getContext('2d');
    if (!c?.translate) return; // Text remains usable in browsers without canvas.
    c.translate(120,120);
    if (section===0) {
      const e = monsters.create(entry.type,0,0);
      e.x = -e.w/2;
      e.y = -e.h/2+2;
      e.ox = e.x;
      e.oy = e.y;
      c.scale(3.9,3.9);
      monsters.draw(c,e,.65);
    } else if (section===1) {
      c.scale(.87,.87);
      guardians.draw(c,{index:i,x:-58,y:-64,w:116,h:144,hp:1,maxHp:1,active:false},.8);
    } else {
      c.scale(2.4,2.4);
      deviceIcon(c,entry.type);
    }
  }
  function select(index) {
    for(const [i,tab] of Array.from(tabs.children).entries()) {
      tab.setAttribute('aria-selected',String(i===index));
      tab.tabIndex = i===index ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby',tabs.children[index].id);
    panel.replaceChildren();
    const section = sections[index];
    section.entries.forEach((entry,i)=>{
      const card = node('article',panel);
      const art = node('canvas',card);
      art.width = art.height = 240;
      art.setAttribute('aria-hidden','true');
      const body = node('div',card);
      const label = index===1 ? (i+1)*5 + '단계 보스' :
        index===0 ? (entry.flying ? '공중' : '지상') : '장치';
      node('small',body,index===1 ? label : label + ' · ' + String(i+1).padStart(2,'0'));
      node('h3',body,entry.name);
      node('p',body,entry.tip);
      if(index===1 && state==='title'){
        const btn=node('button',body,'보스 연습');
        btn.setAttribute('aria-label',entry.name+' 보스 연습');
        btn.onclick=()=>{closePanel();startGame(true,(i+1)*5-1,true);};
      }
      portrait(art,index,entry,i);
    });
    panel.scrollTop = 0;
  }
  sections.forEach(({title,entries},i)=>{
    const tab = node('button',tabs,title);
    node('span',tab,String(entries.length));
    tab.id = 'atlas-tab-' + i;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panel.id);
    tab.onclick = () => select(i);
    tab.onkeydown = event => {
      const count = sections.length;
      const next = {ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1}[event.key];
      if (next===undefined) return;
      event.preventDefault();
      select(next);
      tabs.children[next].focus({preventScroll:true});
    };
  });
  select(initial);
  list.scrollTop = 0;
  tabs.children[initial].focus({preventScroll:true});

  // Miniature engravings, in the same gold and turquoise as the mural.
  function deviceIcon(c,type) {
    const gold='#ffd98d', light='#b5fff0', jade='#38b7ad', fire='#ff8663', deep='#18384a';
    function path(d,fill,stroke=gold,width=2) {
      const p = new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p);}
      c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);
    }
    function ring(x,y,r,fill,stroke=gold,width=2) {
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      c.lineWidth=width;c.strokeStyle=stroke;c.fillStyle=fill;c.fill();c.stroke();
    }
    c.lineJoin='round';c.lineCap='round';
    switch(type) {
      case 'bridge':
        path('M-33 19V0Q0 -22 33 0V19H23Q0 -12 -23 19Z',deep);
        path('M-35 0Q0 -24 35 0M-26 -3V-19M26 -3V-19',null,light);
        path('M-25 -18Q0 1 25 -18',null,jade);
        break;
      case 'belt':
        path('M-23 -10H23A10 10 0 0 1 23 10H-23A10 10 0 0 1 -23 -10Z',deep);
        for(const x of [-19,-7,5,17])path('M'+(x+3)+' -5l-5 5 5 5',null,light,3);
        path('M-24 11V17H-16V11M24 11V17H16V11',null);
        break;
      case 'pendulum':
        path('M-24 -25H10M-8 -24L12 8',null,gold,4);
        ring(-8,-25,4,jade);ring(15,15,12,deep);ring(15,15,7,fire);
        path('M-27 10Q-14 22 -3 21M-19 9Q-12 15 -7 14',null,jade);
        break;
      case 'seal':
        path('M-19 25V-19L0 -29L19 -19V25Z',deep);
        path('M-11 23V-13L0 -20L11 -13V23M-24 25H24');
        ring(0,0,10,deep,light);path('M0 -6L4 0L0 6L-4 0Z',jade,light);
        break;
      case 'jet':
        path('M-24 21H24L18 12H-18Z',deep);
        path('M-11 10Q-22 -2 -9 -13L-6 -3Q4 -11 -1 -30Q21 -14 14 10Z',fire);
        path('M-4 10Q-8 1 5 -9L7 10Z',gold);
        break;
      case 'pool':
        for(let y=-3;y<=19;y+=11)path('M-29 '+y+'q7 7 14 0t14 0t14 0t14 0',null,y>0?jade:light,3);
        path('M0 -30Q-18 -10 0 -10Q18 -10 0 -30Z',jade,light);
        break;
      case 'ring':
        ring(0,0,24,deep,gold,3);ring(0,0,18,deep,jade);
        path('M0 -13L4 -3L12 0L4 3L0 13L-4 3L-12 0L-4 -3Z',light,light);
        break;
      case 'fall':
        path('M-21 -11L-10 -22L13 -17L22 0L7 13L-19 8Z',deep);
        path('M-21 -11L3 -5L13 -17M3 -5L7 13');
        path('M-10 18L0 26L10 18M-26 -18V-29M24 -12V-22',null,fire,3);
    }
  }
}
