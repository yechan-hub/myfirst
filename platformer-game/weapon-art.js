// Enamel weapon miniatures. Paths are drawn back to front in a 100-unit square.
registerAbilityArt({
  bolt(g) {
    const {path, line, spark, grad, ink} = g;
    path('M11 43L23 21L32 23L17 44L28 41L11 68L18 47Z','#72eeff',ink,2.5);
    path('M74 59L89 48L79 67L88 63L68 83L74 69L67 73Z','#699dff',ink,2.5);
    path('M46 9L82 9L57 39L81 34L26 92L38 57L17 61Z',grad(12,84,'#fff992','#ffcf36','#f78820'),ink,4.2);
    path('M46 12H74L51 26L24 56Z','#fffbd4',null);
    path('M74 12L50 43L42 47L51 26Z','#ffab1f',null);
    path('M24 56L43 49L73 39L36 77L44 53Z','#fff16c',null);
    path('M44 53L73 39L36 77Z','#ffad20',null);
    line('M25 55L47 15H59M44 50L65 42','#fff',2.5);
    spark(83,25,7);spark(20,77,5,'#adf6ff');
  },

  fire(g) {
    const {path, oval, line, spark, grad, ink} = g;
    path('M19 15Q17 29 33 39Q31 22 47 9Q43 22 62 29L69 15Q71 28 80 40Q99 73 66 88Q35 99 17 69Q11 59 10 43Q15 49 22 49Q11 30 19 15Z',grad(13,89,'#ffad30','#ff502c','#bc2341'),ink,4);
    path('M23 24Q24 42 43 43Q38 36 45 23Q49 37 66 40L71 34Q88 61 67 79Q44 95 26 68L32 69Q23 59 25 51L33 54Q23 41 23 24Z','#ffbd27',null);
    oval(53,63,20,19,grad(44,82,'#fffbd1','#fff671','#ff8022'),'#ffecd3',2);
    path('M33 61Q31 52 43 43L45 49Q53 46 50 34Q65 41 68 55L57 70Z','#fff79a',null);
    path('M46 71Q37 63 52 50Q51 56 60 59Q68 72 53 76Z','#fffef1',null);
    line('M46 87Q74 90 83 65','#f46637',2.5);
    spark(70,54,6);spark(11,36,4,'#ffbd49');
  },

  boomerang(g) {
    const {path,line,gem,grad,gold,ink,spark} = g;
    path('M81 31C103 68 68 97 33 81L40 74Q78 86 81 31Z','#4bcdc5',ink,2);
    path('M24 77L44 65L40 85Z','#a7ffed',ink,2.5);
    path('M10 75Q8 50 23 20Q28 10 41 12Q69 14 89 30Q95 38 76 42Q55 41 44 39Q37 61 25 76Q17 86 10 75Z',grad(13,79,'#ffde91','#be713f','#65344d'),ink,4);
    path('M13 69Q15 38 28 20L34 18L28 40Z','#fff0b2',null);
    path('M38 15L63 20L86 31Q72 28 49 24Z','#ffe8a2',null);
    path('M19 35L37 43L30 60L13 55Z','#177481',ink,2);
    path('M56 16L51 40L71 41L77 24Z','#166878',ink,2);
    line('M15 46L24 40L32 52M16 51L23 45L31 57M62 19L57 30L66 39M68 21L63 30L71 36','#8ffff1',2.5);
    gem(36,27,10,'#65ffe5',gold);spark(38,23,5);
  },

  ice(g) {
    const {path,line,gem,grad,ink,spark} = g;
    path('M12 41L21 28L31 32L24 44Z','#9bfcff',ink,2.5);
    path('M58 78L65 65L74 72L68 87Z','#a7ceff',ink,2.5);
    path('M42 52L18 57L9 73L21 70L16 84L32 80L27 91L45 83L48 61Z',grad(50,86,'#68ecff','#4786ee'),ink,3.5);
    path('M58 33L67 43L25 84L15 76Z',grad(37,77,'#ebffff','#63cdfc','#3855b0'),ink,3);
    line('M22 76L58 40','#baffff',3);
    path('M90 9L78 55L68 46L57 64L51 49L35 43L54 33L42 24Z',grad(9,59,'#f4ffff','#87fafd','#347bdc'),ink,4);
    path('M86 13L50 26L65 32L43 42L54 44Z','#e2ffff',null);
    path('M86 13L67 40L76 48Z','#6ddcff',null);
    line('M54 44L84 15','#fff',3);
    gem(54,47,7,'#49dfff','#eaffff');spark(78,22,8);spark(82,64,5,'#9aefff');
  },

  star(g) {
    const {path,line,pose,spark,grad,ink} = g;
    for(const d of ['M12 86Q31 85 58 49','M13 79Q26 64 27 34','M22 90Q48 91 74 73']){
      line(d,ink,9);line(d,'#ed80c5',5);line(d,'#fff7ba',2);
    }
    function star(x,y,angle,size) {
      pose(x,y,angle,()=>{
        path('M0 -25L8 -9L26 -6L13 7L16 24L0 16L-16 24L-13 7L-26 -6L-8 -9Z',grad(-24,24,'#fffcd3','#ffdd50','#ff9847'),ink,3.8);
        path('M0 -20L0 1L-20 -5L-6 -6Z','#fffdda',null);
        path('M0 1L20 -4L10 6L13 18Z','#ffe775',null);
        path('M0 1L0 13L-13 19Z','#ffb01c',null);
        spark(0,1,8);
      },size);
    }
    star(24,30,-.27,.56);star(77,72,.36,.54);star(60,35,.25,1.06);
    spark(42,12,5);spark(87,46,6,'#ffa8eb');
  },

  prism(g) {
    const {path,line,spark,grad,ink} = g;
    path('M8 48L41 41L40 58L8 53Z','#f8ffff',ink,2.5);
    for(const [n,col] of ['#ff91cd','#ffeb86','#69f6f7'].entries()){
      const y=20+n*28;
      path('M51 44L90 '+(y-5)+'V'+(y+6)+'L51 55Z',col,ink,2.5);
    }
    path('M24 34L47 10L68 30L66 66L44 89L21 67Z',grad(10,88,'#eeffff','#61e9fc','#7779ee','#df73eb'),ink,4);
    path('M26 35L46 14L37 41L24 64Z','#defbff',null);
    path('M37 41L46 14L65 31Z','#abfff3',null);
    path('M37 41L65 31L54 58L24 64Z','#54d3ff',null);
    path('M37 41L54 58L24 64Z','#a887fc',null);
    path('M65 31L64 65L54 58Z','#25a1df',null);
    path('M54 58L64 65L45 84Z','#fface5',null);
    line('M25 35L37 41L65 31M26 65L54 58L64 64M37 41L46 15','#fff9',1.8);
    spark(46,46,14);spark(24,20,6,'#a1ffef');spark(72,84,5,'#ffbce3');
  },

  sun(g) {
    const {path,line,oval,gem,grad,ink,gold,spark} = g;
    path('M11 88L19 69L57 32L67 42L29 81Z',grad(34,85,'#ffe293','#aa4e36'),ink,3.5);
    line('M19 79L50 48','#ffda70',3);
    line('M19 70L30 80M25 64L36 74M31 58L42 68',ink,2.5);
    path('M38 50Q20 47 15 23L28 31L25 15Q34 27 47 30L89 10L71 54Q73 68 85 74L69 71L77 85Q51 80 49 61Z',grad(10,80,'#fff1af','#ffa93d','#bf4b32'),ink,4);
    path('M45 39L85 14L56 48L67 54L85 14L69 42Z','#fff6b4',null);
    path('M26 35L41 40L37 47ZM57 56L68 73L54 66Z','#ff7826',null);
    line('M43 50L84 15','#fffccc',3);
    oval(46,53,14,14,'#bf3a28',ink,3.5);
    gem(46,53,11,'#ffed6f',gold);
    spark(46,53,8); spark(58,13,6,'#ffdd75');spark(85,43,5);
  },

  reed(g) {
    const {path,line,gem,pose,grad,ink,gold,spark} = g;
    line('M29 10L13 50L29 90',ink,6);
    line('M29 10L13 50L29 90','#fff8bd',2.5);
    for(let i=-2;i<=2;i++)pose(13,50,i*.222,()=>{
      path('M0 -2H60V-7L78 0L60 7V2H0Z',i?'#baff8d':'#ffe891',ink,2.5);
      line('M60 0H71',i?'#5ec99d':'#fffce2',2);
    });
    for(const sy of [-1,1])pose(0,50,0,()=>{
      path('M42 0Q45 14 28 23Q17 31 29 41Q27 31 45 28Q57 23 56 0Z',grad(0,39,'#287967','#67db8a','#f7ed94'),ink,3.5);
      path('M31 30Q38 21 56 21Q53 13 62 8Q60 30 31 30Z','#9cdc60',ink,2);
      line('M27 37Q25 32 35 26L44 20',gold,2.5);
    },1,sy);
    gem(50,50,10,'#87f5aa',gold);spark(51,47,6);
  },

  moon(g) {
    const {path,line,pose,gem,ink,gold,grad,spark}=g;
    function blade(){
      path('M14 85L36 61L44 69L23 91Z','#5d57a2',ink,3);
      line('M20 84L38 66',gold,3);
      path('M24 54Q51 63 75 12Q73 68 36 73L32 65Z',grad(14,73,'#eafaff','#72efff','#6763e7'),ink,4);
      path('M34 58Q56 58 71 24Q65 57 39 66Z','#defdff',null);
      path('M21 51Q37 60 51 77L50 85L39 74L15 62Z',grad(51,85,'#edf7ff','#ce91fa','#6a4894'),ink,3);
      gem(34,65,7,'#d7b8ff',gold);
    }
    pose(100,0,0,blade,-1,1);blade();
    spark(50,28,10);spark(11,37,5,'#91f9ff');spark(84,18,5);
  },

  eclipse(g) {
    const {path,line,pose,oval,gem,grad,ink,gold,spark} = g;
    oval(36,50,22,22,'#2d2156','#eba6fa',3);
    path('M41 29A21 21 0 1 0 41 71A24 24 0 0 1 41 29Z','#ffdfa6',null);
    line('M45 12L11 50L45 88',ink,6);
    line('M45 12L11 50L45 88','#ef77ff',2.5);
    for(const sy of [-1,1])pose(0,50,0,()=>{
      path('M54 0L47 10Q43 24 29 29L43 31L38 42Q69 37 70 4L78 10L73 0Z',grad(0,42,'#8042b9','#e06adc','#633a94'),ink,3.5);
      path('M62 3Q61 30 43 38Q65 34 67 6Z','#ffb0ff',null);
      line('M47 14L54 22L43 27',gold,2);
    },1,sy);
    path('M10 50L26 43L30 47H73L72 39L92 50L72 61L73 53H30L26 57Z','#fcdfff',ink,3);
    gem(61,50,11,'#c276ff',gold);spark(59,46,6);spark(29,35,4,'#ffe198');
  },

  altar(g) {
    const {path,line,pose,gem,grad,ink,gold,spark}=g;
    line('M29 11L12 50L29 89',ink,6);
    line('M29 11L12 50L29 89','#f4ffe0',2.5);
    for(const sy of [-1,1])pose(0,50,0,()=>{
      path('M51 0L50 14L32 23L32 30L17 40L40 40L47 30L65 23L66 0Z',grad(0,40,'#173f69','#4cdbcd','#e4ffe5'),ink,3.5);
      line('M28 35L40 33L43 26L59 19L59 5',gold,3);
      path('M50 11L65 11V16H50Z','#f9c76c',ink,1.5);
    },1,sy);
    path('M10 43L26 46H70V38L91 50L70 62V54H26L10 57L17 50Z','#aafff3',ink,3.5);
    gem(58,50,10,'#4beace',gold);spark(75,49,7);
  }
});
