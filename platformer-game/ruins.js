// Each courtyard occupies 24 tiles. Their shared approach and landing strips are
// safe, even with no extra jumps. Upper routes carry the more difficult rewards.
const vaults = {
  // A touch plate rebuilds the lost bridge for four seconds. The upper path is permanent.
  bridge(l,x,n) {
    l.ground(x,x+5); l.ground(x+18,x+23);
    l.device('bridge',x+4,11,12);
    l.plat(x+7,9,3); l.plat(x+14,8,3);
    l.coin(11,x+7,x+10,x+13,x+16); l.coin(7,x+15); l.beast(n,x+20);
  },
  // A moving stream travels against the player; the upper route avoids the flow.
  current(l,x,n) {
    l.ground(x,x+23); l.device('belt',x+5,11,14);
    l.plat(x+7,9,3); l.plat(x+14,7,4); l.coin(8,x+7,x+9); l.coin(6,x+15,x+16);
    l.coin(11,x+12,x+18); l.beast(n,x+12); l.beast(n+3,x+19);
  },
  hall(l,x,n) {
    l.ground(x,x+23); l.device('pendulum',x+9,5,5.8); l.device('pendulum',x+16,4,6.8);
    l.coin(11,x+6,x+9,x+13,x+16,x+19); l.plat(x+11,8,3);
    l.coin(7,x+12); l.beast(n,x+20);
  },
  gate(l,x,n) {
    l.ground(x,x+23); l.device('seal',x+11,11);
    l.plat(x+5,8,3); l.plat(x+14,7,3);
    l.coin(7,x+5,x+7); l.coin(6,x+14,x+16); l.coin(11,x+13);
    l.beast(n,x+17); l.beast(n+5,x+20);
  },
  // Flames warn in gold, then flare red.
  kiln(l,x,n) {
    l.ground(x,x+23); l.device('jet',x+6,11); l.device('jet',x+12,11); l.device('jet',x+18,11);
    l.coin(8,x+6,x+12,x+18); l.coin(11,x+9,x+15);
    l.plat(x+8,9,3); l.plat(x+14,7,3); l.beast(n,x+20);
  },
  well(l,x,n) {
    l.ground(x,x+5); l.ground(x+18,x+23); l.device('pool',x+5,8,14);
    l.plat(x+7,11,3); l.mover(x+11,10,3,2,-3,1.6); l.plat(x+15,9,3);
    l.coin(10,x+7,x+9); l.coin(6,x+12,x+13); l.coin(8,x+15,x+17);
    l.beast(n,x+20);
  },
  ring(l,x,n) {
    l.ground(x,x+4); l.ground(x+19,x+23);
    l.device('ring',x+8,8); l.device('ring',x+14,6);
    l.crumble(x+7,11,3); l.plat(x+13,10,4);
    l.coin(8,x+6,x+10); l.coin(6,x+12,x+16); l.coin(9,x+15);
    l.beast(n,x+21);
  },
  quake(l,x,n) {
    l.ground(x,x+23); l.device('fall',x+7,11); l.device('fall',x+17,11);
    l.solid(x+11,10,2,2); l.coin(11,x+6,x+8,x+16,x+18); l.coin(9,x+11,x+12);
    l.beast(n,x+19);
  },
  vault(l,x,n) {
    l.ground(x,x+7); l.ground(x+16,x+23);
    l.spring(x+5); l.plat(x+7,4,3); l.plat(x+13,6,3);
    l.blink(x+8,11,4,'a'); l.blink(x+12,9,4,'b');
    l.coin(3,x+7,x+9); l.coin(5,x+13,x+15); l.coin(10,x+9,x+11);
    l.beast(n,x+19);
  },
  stairs(l,x,n) {
    l.ground(x,x+23); l.solid(x+6,10,3,2); l.solid(x+11,8,3,4);
    l.solid(x+16,6,3,6); l.device('ring',x+9,6);
    l.coin(9,x+6,x+8);l.coin(7,x+11,x+13);l.coin(5,x+16,x+18);l.beast(n,x+21);
  },
  barge(l,x,n) {
    l.ground(x,x+5); l.ground(x+18,x+23); l.mover(x+6,11,3,3,-4,1.3);
    l.mover(x+13,7,3,1,4,1.7); l.crumble(x+10,10,3);
    l.wind(x+15,3,3,10); l.coin(6,x+7,x+9,x+14,x+16); l.coin(9,x+11);
    l.beast(n,x+20);
  },
  crypt(l,x,n) {
    l.ground(x,x+23); l.spikes(x+6,x+8); l.spikes(x+15,x+18);
    l.plat(x+8,9,4); l.breakable(x+12,9,2,3); l.coin(11,x+12,x+13);
    l.coin(8,x+8,x+10,x+16,x+18); l.beast(n,x+20);
  },
  cistern(l,x,n) {
    l.ground(x,x+5); l.ground(x+18,x+23);
    l.solid(x+8,10,2,4);l.spring(x+8,9);l.solid(x+14,7,3,7);
    l.wind(x+10,4,4,9);l.plat(x+11,4,3);l.coin(3,x+11,x+12,x+13);
    l.coin(6,x+14,x+16);l.beast(n,x+20);
  },
  passage(l,x,n) {
    l.ground(x,x+23); l.laser(x+7,1,1.6);l.laser(x+12);l.laser(x+17,1,1.6);
    l.coin(11,x+6,x+8,x+10,x+12,x+14,x+16,x+18);l.beast(n,x+21);
  },
  shaft(l,x,n) {
    l.ground(x,x+4);l.ground(x+18,x+23);l.wind(x+5,4,3,9);
    l.crumble(x+8,8,4);l.plat(x+14,10,3);l.device('pendulum',x+13,3,4);
    l.coin(7,x+8,x+9,x+10);l.coin(9,x+14,x+15,x+16);l.beast(n,x+20);
  },
  twins(l,x,n) {
    l.ground(x,x+23);l.plat(x+5,9,3);l.plat(x+16,6,3);
    l.portal(x+6,8,x+17,5);l.firebar(x+11,9,5,1.8);
    l.coin(8,x+5,x+7);l.coin(5,x+16,x+18);l.coin(11,x+8,x+14);l.beast(n,x+21);
  },
};

function ruinsLevels(makeLevel) {
  // Hand-routed in groups of five, each ending with a guardian. The number is
  // the starting index in the bestiary, not a difficulty multiplier.
  const maps = [
    ['mesa','나일의 황금문',0,'bridge stairs hall gate'],
    ['pine','덩굴에 잠긴 회랑',7,'current ring crypt bridge','leeway'],
    ['pine','푸른 샘의 사원',8,'well gate barge quake'],
    ['pine','향로의 정원',3,'kiln current vault hall twins'],
    ['frost','안개 속 수로',9,'bridge well stairs shaft','reed'],
    ['frost','수몰된 왕궁',5,'barge gate well ring quake'],
    ['mesa','사암 채석장',6,'quake stairs crypt current hall'],
    ['mesa','상아 탑의 문장',11,'ring shaft twins barge gate'],
    ['ember','사자의 순례길',4,'gate kiln current crypt cistern','oasis'],
    ['ember','검붉은 제단',2,'stairs passage vault quake ring'],
    ['mesa','날개 달린 성채',1,'gate ring hall kiln bridge'],
    ['pine','천 년의 온실',10,'well vault shaft stairs twins'],
    ['frost','은하의 관측소',8,'twins bridge passage cistern hall','moon'],
    ['frost','돌아가는 별자리',11,'current barge hall gate vault shaft'],
    ['ember','흑요석 용광로',0,'crypt quake kiln stairs ring'],
    ['ember','거미 여왕의 묘실',7,'shaft gate current hall passage vault'],
    ['mesa','모래에 묻힌 도시',6,'bridge cistern quake crypt current hall'],
    ['pine','잊힌 숲의 심장',3,'gate well vault stairs passage twins','echo'],
    ['frost','달빛 바늘탑',9,'stairs shaft ring barge cistern quake'],
    ['frost','극야의 계단',1,'barge gate stairs hall well crypt'],
    ['ember','용의 천문대',10,'vault twins quake passage ring kiln'],
    ['pine','새벽의 봉인',4,'bridge crypt gate well shaft stairs'],
    ['mesa','태양과 달의 길',5,'twins current ring kiln cistern passage','lastlight'],
    ['ember','하늘을 받친 기둥',2,'cistern quake vault crypt hall gate'],
    ['frost','마지막 별의 방',11,'well passage stairs shaft twins barge','nova'],
    ['ember','일식의 대성전',0,'gate stairs hall bridge kiln shaft ring'],
  ];
  return maps.map(([theme,name,first,order,relic],i)=>{
    const rooms=order.split(' ');
    const end=10+24*rooms.length;
    return {theme,name,rooms,data:()=>makeLevel(end+10,l=>{
      l.ground(0,9); l.ground(end,end+9);
      if(relic)l.power(5,11,relic);
      l.coin(11,4,7,end+1,end+3);
      // Repeat early traversal pickups for explorers who took a different route.
      l.power(8,11,['glide','jump3','bolt','rebound','dash2','focus','shield'][i%7]);
      rooms.forEach((key,k)=>{
        const x=10+k*24;
        if(k && k%2===0)l.check(x);
        vaults[key](l,x,(first+k*5)%12);
      });
      l.goal(end+6);
    })};
  });
}
