// Enamel inlays for movement, time, and close-range abilities.
registerAbilityArt({
  jump3({path,oval,line,grad,spark,ink,gold}) {
    // Three ascending steps leave the same turquoise light as Lumen's hood.
    for(const [x,y,w,color] of [[50,75,17,'#48b4de'],[50,63,23,'#48edde'],[50,50,29,gold]]) {
      path(`M${x-w} ${y+9}L${x} ${y-4}L${x+w} ${y+9}V${y+16}L${x} ${y+6}L${x-w} ${y+16}Z`,color,ink,2.7);
      line(`M${x-w+5} ${y+9}L${x} ${y-2}L${x+w-5} ${y+9}`,'#fffee5',1.7);
    }
    path('M40 47Q20 45 8 63L19 60L16 69Q27 60 45 56Z',grad(45,68,'#ffbd59','#fc673d','#a72e4e'));
    path('M32 26Q21 22 20 9Q34 11 41 20Q44 15 40 6Q54 9 57 20Q76 22 76 41Q77 56 53 56Q27 57 26 40Q26 31 32 26Z',grad(9,56,'#ffecc1','#ebfff0','#71dece','#3785ab'));
    line('M30 33Q36 19 59 23','#ffffe8',3);
    oval(55,39,18,14,grad(24,53,ink,'#14435d'),ink,2);
    for(const x of [49,63])oval(x,38,2.7,5.5,'#a3fff9',null);
    path('M30 50Q47 59 65 54L62 60Q43 64 30 57Z','#f2612d',ink,2);
    oval(32,54,5,5,gold,ink,2);
    spark(83,27,8);spark(15,40,5,'#8bfff3');spark(82,73,5,'#8bfff3');
  },

  dash2({path,line,grad,ink,gold,spark}) {
    path('M7 52L39 40L55 53L14 61L26 55Z','#3eb6ed',ink,2);
    path('M11 34L44 28L53 38L25 40Z','#5b75db',ink,2);
    path('M9 73L39 59L55 67L23 75Z','#4461ba',ink,2);
    for(const [x,top,mid,end] of [[-4,'#d6ffff','#33c8ff','#5659be'],[24,'#fff9c0',gold,'#f17529']]) {
      const d=(a,b)=>`${a+x} ${b}`;
      path(`M${d(22,20)}L${d(44,18)}L${d(69,47)}L${d(33,80)}L${d(10,82)}L${d(44,48)}Z`,grad(20,81,top,mid,end),ink,4);
      path(`M${d(44,48)}L${d(69,47)}L${d(33,80)}L${d(10,82)}Z`,'#272d863b',null);
      line(`M${d(31,24)}L${d(50,48)}L${d(23,74)}`,top,3);
      line(`M${d(54,48)}L${d(64,47)}`,'#fffce2',2);
    }
    spark(78,19,6);spark(68,78,6,'#93fbff');
  },

  speed({path,line,grad,gold,ink,spark,gem}) {
    path('M9 28L39 32L29 47L8 38L19 37Z',gold);
    path('M12 50L35 49L28 63L6 60L17 55Z','#fd754c');
    path('M22 72L29 27L50 30L58 44L72 53Q90 51 92 65L88 74Q70 84 48 79L23 80Z',grad(30,79,'#ffd487','#ff503e','#a82d4d','#411f42'),ink,4);
    path('M23 66L53 71Q80 76 92 62L92 73Q84 84 50 81L20 78Z',grad(65,82,'#fffee5',gold,'#d47439'));
    path('M25 37L27 22L53 27L50 40Z',grad(24,40,'#ffecad','#fa9844'));
    line('M27 29L48 33','#fff8cf',2);
    path('M72 54Q73 61 70 67Q86 68 89 61Q86 52 72 54Z','#ffdd89',ink,2);
    line('M56 43L50 49M63 47L58 54M69 51L65 57','#ffeac1',3);
    path('M48 17L21 51L36 52L28 70L56 41L42 42L57 19Z','#ffd037',ink,3);
    line('M48 23L28 48L38 48','#fffee2',2.6);
    gem(40,43,5,'#ff7c25');
    spark(80,36,9);spark(14,19,4);
  },

  mega({path,line,grad,gem,pose,ink,gold,spark}) {
    for(const side of [-1,1])pose(50,0,0,()=>{
      path('M0 81L-28 89L-23 82L-44 75L-29 73L-41 50L-14 69L-20 55L0 66Z',grad(54,89,'#ff5256','#ff9b31','#fff68a'));
      path('M-16 79L-32 75L-23 77L-30 65L0 78Z','#fff7ba',null);
      path('M-39 43L-43 32L-34 28L-31 38Z','#aa6e71',ink,2.5);
      path('M-43 32L-34 28L-31 38L-37 34Z',gold,null);
      path('M-40 87L-36 81L-31 85L-31 91Z','#f2a759',ink,2);
    },side,1);
    path('M27 12L50 25L73 12L64 40L78 33L50 77L22 33L36 40Z',grad(16,72,'#ff9e54','#f3393a','#8f284e'),ink,4);
    path('M50 26L69 17L50 67Z','#791f4d',null);
    line('M26 39L50 62L74 39','#ffd25a',4);
    path('M50 8L63 32L50 53L37 32Z','#663046',gold,3);
    gem(50,32,12,'#ff7036');
    spark(50,79,13);spark(37,20,4);
  },

  glide({path,line,grad,pose,ink,gold,spark}) {
    for(const side of [-1,1])pose(50,0,0,()=>{
      path('M-1 48Q-25 38 -42 15Q-46 28 -39 39L-43 37Q-42 49 -31 56L-37 55Q-33 68 -13 70L-15 75Q-8 75 -2 70Z',grad(15,74,'#fffae2','#a2fff0','#51cfc7','#377399'),ink,3.5);
      path('M-40 23Q-25 42 -3 49L-7 54Q-29 46 -40 23Z','#fffce2',null);
      line('M-39 39Q-31 48 -14 54M-31 56L-15 61','#2a7991',2.6);
      line('M-32 46L-20 51M-27 60L-18 62','#c8fff2',2);
      path('M-35 28Q-19 42 -2 42L-3 50Q-22 47 -35 28Z',gold,ink,2);
    },side,1);
    path('M50 32L66 52L61 68L50 85L39 68L34 52Z',grad(32,85,'#fff5b2','#e38932','#fff6be'));
    path('M50 41L60 55L50 75L40 55Z',grad(40,75,'#c5fffc','#27c9bb','#2865a3'),ink,2.5);
    line('M45 54L50 45L54 51','#e7ffec',2);
    spark(50,20,9);spark(20,78,5,'#93ffe9');spark(80,78,5,'#93ffe9');
  },

  rebound({path,line,grad,ink,gold,spark}) {
    for(let i=0;i<4;i++){
      const y=9+i*20,x=74+(i%2?1:-2);
      path(`M${x} ${y+2}L90 ${y}V${y+20}L${x} ${y+22}Z`,grad(y,y+21,'#ffdf9a','#bf805b','#6c4754'));
      line(`M${x+3} ${y+15}V${y+6}L87 ${y+4}`,'#ffeabd',2);
    }
    path('M25 90L15 77L54 53L28 35L18 48L8 12L48 15L37 25L69 50L65 62Z',grad(12,89,'#f5fff0','#7effe2','#35addd','#3457bc'),ink,4);
    path('M12 16L37 20L26 24L22 36Z','#fffcdc',null);
    line('M31 31L60 53L22 80','#edfff5',3);
    path('M58 57L49 46L61 48L57 33L68 43L74 29L75 47L82 52L73 57L72 70L65 63L51 74Z',gold,ink,2);
    spark(67,52,11);spark(35,52,5,'#9affed');
  },

  pulse({path,line,oval,grad,gem,ink,gold,spark}) {
    for(const [x,y,r,h] of [[34,50,15,40],[54,50,14,31]]){
      oval(x,y,r,h,'#6046ae88',ink,9);
      oval(x,y,r,h,null,grad(y-h,y+h,'#ffe5fe','#db69ec','#776cff'),5);
      line(`M${x-r} ${y-1}Q${x-r} ${y-h+8} ${x-3} ${y-h+3}`,'#ffecff',2.7);
    }
    path('M6 49L55 42L52 30L93 50L52 70L55 58Z',grad(28,70,'#fff0c6','#fff9fb','#f488ef','#8d57e4'),ink,3.4);
    path('M13 50L77 50L59 55Z','#a44bce',null);
    line('M61 39L81 49L65 56',gold,3);
    gem(56,50,9,'#ff74c9');
    spark(17,27,6);spark(71,76,6);spark(43,84,4,'#efb9ff');
  },

  leeway({path,line,grad,gem,ink,gold,spark}) {
    path('M21 49L29 23L54 23L54 47L67 58L82 59Q93 63 88 73L78 79L50 77L17 67Z',grad(23,79,'#ffe7b2','#d48863','#8c4944'),ink,3.5);
    path('M22 61L53 70Q69 74 89 66L89 75Q75 86 49 80L15 70Z',grad(63,82,'#ffeaac','#ce7639'));
    path('M29 29L53 34L51 42L25 38ZM31 46L53 40L54 49L30 56ZM57 49L66 55L60 71L49 69ZM71 56L80 58L77 70L68 72Z',grad(29,72,'#43c2b0','#267881','#1d495c'),ink,2.5);
    line('M63 55L56 68M76 59L73 68',gold,2);
    path('M37 63Q21 69 11 52L18 51Q9 44 9 35L16 37Q7 28 9 12Q20 26 33 28Q45 33 39 52Z',grad(13,64,'#fffef3','#ffefbe','#ffbb62','#d87736'),ink,3.5);
    path('M11 19Q24 29 32 32Q39 35 38 43Q19 39 11 19Z','#fffce6',null);
    line('M16 37L32 45M18 51L30 53','#b66534',2);
    gem(38,54,11,'#50e5c0');
    spark(67,26,9);spark(83,41,5);
  },

  echo({path,line,grad,ink,gold,spark}) {
    path('M8 55Q12 24 45 19Q74 14 88 36L82 33Q95 49 83 68Q72 86 45 81L56 89Q22 88 14 64Q10 45 30 34Q55 21 69 40Q78 55 60 66Q40 75 31 57Q28 48 40 42Q51 38 56 47Q43 43 43 53Q46 60 55 55Q64 45 51 39Q29 36 25 54Q24 70 46 72Q74 71 76 51Q77 27 50 27Q23 25 8 55Z',grad(17,89,'#fffabc','#75ffe0','#33c7ae','#247ba4'),ink,2.8);
    line('M21 36Q41 12 70 27M30 72Q53 85 72 69M39 61Q55 71 65 51','#b4ffed',2.7);
    path('M10 29Q11 12 33 9Q31 24 10 29Z',grad(9,30,'#fff5ab','#84cf54'),ink,2.4);
    path('M65 88Q72 74 92 73Q86 92 65 88Z',grad(72,90,'#ffe8a0','#91e087'),ink,2.4);
    line('M15 24L26 15M72 85L85 78','#548362',1.7);
    spark(82,16,7,gold);spark(50,50,6);spark(11,78,5);
  },

  focus({path,line,oval,grad,gem,pose,ink,gold,spark}) {
    oval(50,50,37,37,grad(13,87,'#ffe9ae','#bf693e','#ffe99a'),ink,3.7);
    oval(50,50,31,31,grad(20,80,'#352b6f','#633e99','#171e4c'));
    for(let i=0;i<12;i++)pose(50,50,Math.PI*i/6,()=>{
      if(i%3===0)path('M-6 -36L0 -44L6 -36L0 -30Z',gold,ink,2);
      else line('M0 -28L0 -24',gold,2.2);
    });
    path('M7 50Q48 7 93 50Q52 93 7 50Z',grad(31,69,'#a2fbff','#fffeda','#92bdec'),ink,3);
    path('M7 50Q48 7 93 50Q50 21 7 50Z',gold,ink,1.5);
    oval(50,50,18,18,grad(32,68,'#ac9aff','#5e40b8','#201954'),ink,3);
    oval(50,50,14,14,null,'#f0b4fd',1.8);
    line('M50 39V50L60 54','#fff8cb',3);
    gem(50,50,4,'#eab4ff');
    spark(38,39,6);spark(76,16,5);
  },

  blades({path,line,grad,oval,pose,gem,ink,gold,spark}) {
    for(const side of [-1,1])pose(50,50,0,()=>{
      path('M-42 0Q-33 -43 8 -41L3 -35Q33 -35 40 -11Q24 -25 -2 -14L-11 -3L-7 -20Q-30 -16 -42 0Z',grad(-42,0,'#fcfaff','#a1ceff','#735ac0','#372d63'),ink,3.2);
      path('M-39 -5Q-22 -36 3 -38L-8 -31Q16 -34 30 -22Q-14 -36 -39 -5Z','#fffde4',null);
      path('M-16 -21L-9 -28L6 -23L4 1L-9 3L-7 -18Z',gold,ink,2.3);
      line('M-33 9Q-31 23 -12 27','#c9c2ff',3);
    },side,side);
    oval(50,50,17,17,grad(34,66,'#ffedaf','#d98737','#ffcb6d'),ink,3);
    oval(50,50,12,12,'#583468',ink,2);
    gem(50,50,10,'#fc558a');
    spark(44,43,4);spark(84,64,7,'#d8f6ff');spark(15,34,6);
  }
});
