// Enamel miniatures. Slots 0–3 follow G, R, V, F and 4–7 the passive traits.
// Each drawing is composed at 100 units with a transparent margin.
function paintJobIcon(c,key,index) {
  if (!c || typeof Path2D==='undefined') return;
  const draw=jobIcons[key]?.[index];
  if (!draw) return;
  c.save();
  c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.scale(c.canvas.width/100,c.canvas.height/100);
  c.lineJoin=c.lineCap='round';
  const g=artTools(c);
  const {path,pose,grad,ink}=g;
  function star(x,y,r) {
    pose(x,y,0,()=>{
      path('M0 -21L6 -7L21 -5L10 5L13 20L0 13L-13 20L-10 5L-21 -5L-6 -7Z',grad(-20,20,'#ffffcb','#ffd655','#ec7d20'),ink,3.5);
      path('M0 -17L0 0L-17 -4L-5 -5Z M0 0L15 -4L7 4L10 15Z','#fffacc',null);
    },r/21);
  }
  function mirror(paint) {
    paint();
    pose(100,0,0,paint,-1,1);
  }
  function cycle(color) {
    for(const angle of [0,Math.PI])pose(50,50,angle,()=>{
      path('M-40 0A40 40 0 0 1 30 -27L39 -34L38 -4L8 -12L18 -20A26 26 0 0 0 -26 0Z',color,ink,4);
    });
  }
  function heart(x,y,size) {
    pose(x,y,0,()=>{
      path('M0 22Q-34 -1 -20 -16Q-10 -24 0 -14Q10 -24 20 -16Q34 -1 0 22Z',grad(-19,22,'#ffb3d0','#ff5071','#c1286d'),ink,3.5);
      g.line('M-16 -7Q-15 -13 -10 -12','#fff7db',3);
    },size/24);
  }
  draw({...g,star,mirror,cycle,heart});
  c.restore();
}

const jobIcons={
  wanderer:[
    // 별빛 도약
    ({path,grad,ink,mirror,star,spark})=>{
      mirror(()=>{
        path('M45 45L7 14Q9 35 23 44L11 42Q17 56 31 61L23 63L45 74Z',grad(18,73,'#ebfff0','#83ffe6','#229bae'),ink,4);
        path('M15 27L40 49L40 54Z M22 49L39 58L39 61Z','#1593a4',null);
      });
      path('M29 91L50 68L71 91L50 83Z','#77ffe0',ink,3);
      star(50,47,23);spark(50,14,10);spark(70,19,5);
    },
    // 북두칠성
    ({path,line,grad,ink,star,oval,spark})=>{
      const route='M12 68L19 46L33 28L56 22L87 33L76 60L52 47L56 22';
      path('M56 22L87 33L76 60L52 47Z',grad(24,62,'#3c6aa8','#22c8b5'),null);
      line(route,ink,10);line(route,'#65f8e8',5);
      for(const [x,y] of [[12,68],[19,46],[33,28],[56,22],[87,33],[76,60],[52,47]]){
        oval(x,y,7,7,'#ffe095',ink,3);
        spark(x,y,6,'#fffde8');
      }
      path('M14 86Q52 91 92 56Q63 96 14 86Z','#9affe9',ink,2);
      spark(65,10,6);spark(39,67,9,'#79ffed');
    },
    // 은하 순례
    ({path,oval,grad,pose,line,ink,star,spark})=>{
      oval(50,50,32,32,grad(17,80,'#75f6e8','#3768ca','#8740bb'),ink,4);
      pose(50,50,-.58,()=>{
        oval(0,0,47,12,null,ink,11);
        oval(0,0,47,12,null,'#90ffed',6);
        line('M-43 4Q-15 18 27 10','#fff9ce',2.5);
      });
      star(50,44,20);spark(18,19,9);spark(86,70,8,'#88ffdd');spark(61,86,8);
    },
    // 별빛 자석
    ({path,grad,ink,line,star,spark})=>{
      path('M12 28L34 34L30 56A20 20 0 0 0 70 56L66 34L88 28L91 52A41 41 0 0 1 9 52Z',grad(30,93,'#dafff7','#2fe8cf','#267caf'),ink,4);
      path('M12 28L34 34L31 47L10 41Z M88 28L66 34L69 47L90 41Z',grad(28,47,'#fffac7','#ffa63a'));
      line('M16 50Q10 76 42 86M84 51Q88 63 79 72','#c7ffef',3);
      star(50,27,21);
      spark(50,57,11);spark(21,11,6,'#95fffb');spark(80,14,7,'#95fffb');
    },
    // 깃발 재충전
    ({path,grad,ink,gold,star,oval})=>{
      path('M17 8H26V92H17Z',gold,ink,4);
      path('M26 16Q48 3 89 21L72 42L88 63Q56 52 26 65Z',grad(12,66,'#b3fff3','#13c4b4','#126878'),ink,4);
      star(49,37,15);oval(21,11,7,7,gold);
    },
    // 별빛 인력
    ({path,grad,ink,star,mirror,spark})=>{
      mirror(()=>path('M6 18L36 50L6 82L13 51Z',grad(18,82,'#ebffed','#25dcc0','#1187ba'),ink,4));
      star(50,49,24);spark(48,15,10);spark(52,85,9);
    },
    // 낙하 부적
    ({path,grad,ink,gem,line})=>{
      path('M18 85L23 59L33 54L25 47Q43 14 88 8L79 40L61 45L69 51L56 69Z',grad(8,84,'#fffbc3','#80ffe5','#198d98'),ink,4);
      line('M13 91L71 28',ink,5);gem(31,68,14,'#1dcbba');
    },
    // 천체 순환
    ({cycle,star,spark})=>{
      cycle('#60f1dc');star(50,50,21);spark(11,15,7);spark(90,86,7);
    }
  ],
  knight:[
    // 방패 강타
    ({path,grad,ink,line,gem,spark})=>{
      path('M65 33L84 15L81 37L95 46L81 57L85 80L61 62Z',grad(14,82,'#fff794','#ffb128','#f16121'),ink,3);
      path('M9 29H46V44H17Z M5 53H41V67H13Z',grad(31,67,'#ffee8b','#f38e37'));
      path('M23 17L61 10L76 39Q82 62 62 91Q36 84 28 58Z',grad(9,92,'#fff7b7','#ffbf4c','#b14720'),ink,4);
      path('M33 25L56 20L68 44Q70 64 58 79Q41 71 36 51Z','#983221');
      line('M42 32L59 45L49 63','#ffca55',7);
      gem(62,44,7,'#fff9b7');spark(25,16,8);
    },
    // 성벽 돌진
    ({path,line,grad,ink,spark})=>{
      path('M5 42H53V54H17Z M12 63H41V75H23Z','#ffb432');
      path('M21 15H36V28H46V15H60V28H70V15H85V43L77 50L87 86H19L29 50L21 43Z',grad(15,86,'#fff7c5','#ffbe57','#d76526'),ink,4);
      path('M42 86V67Q53 48 64 67V86Z','#8c3733');
      line('M29 47H76M38 50V60H25M66 49V60H78','#a24520',3);
      line('M31 37H74','#fffde1',3);
      path('M71 41L95 58L71 76L77 58Z','#fff091');
      spark(53,20,9);
    },
    // 천벌의 검
    ({path,line,grad,ink,gold,gem,spark,mirror})=>{
      mirror(()=>{
        path('M32 73L8 42L13 67L28 86L10 80L20 92H42Z',grad(49,93,'#fff39c','#fd8b19','#ea4728'),ink,3);
      });
      path('M43 7H57V36H43Z',gold);
      path('M33 33H67L63 70L50 95L37 70Z',grad(30,95,'#fffbd7','#ffd362','#ef6119'),ink,4);
      path('M50 35H62L59 71L50 84Z','#d75417',null);
      path('M13 19L50 27L87 19L73 40L50 37L27 40Z',grad(19,40,'#ffffc6','#f3a01c'),ink,4);
      gem(50,31,11,'#ff553b');
      line('M40 45L42 67L49 82','#fffeeb',3);
      spark(30,12,8);
    },
    // 태양 방벽
    ({path,grad,line,pose,oval,ink,spark})=>{
      path('M50 6L88 24V62L50 94L12 62V24Z',grad(5,94,'#ffffaa','#ffa638','#f56420'),ink,4);
      path('M50 16L79 30V58L50 82L21 58V30Z',grad(14,82,'#a12e23','#e3562c','#792337'));
      for(let i=0;i<8;i++)pose(50,46,i*Math.PI/4,()=>path('M-5 -13L0 -27L5 -13Z','#ffe272',null));
      oval(50,46,14,14,grad(32,60,'#fffed1','#ffd945','#fb8b36'),ink,2.5);
      line('M40 46Q41 37 51 37M16 31V60L47 86','#fffbc9',3);
      spark(74,20,8);
    },
    // 부활 보호
    ({path,ink,grad,heart,spark})=>{
      path('M50 8L88 22Q88 71 50 93Q12 71 12 22Z',grad(7,92,'#fff4af','#ffbe34','#d15a1a'),ink,4);
      heart(50,45,27);spark(78,19,8);
    },
    // 방패 반격
    ({path,grad,ink,line})=>{
      path('M13 22L45 10L31 42L51 40L29 79Q11 58 13 22Z M57 12L87 24Q88 72 46 92L66 49L48 52Z',grad(10,90,'#fff2ae','#ffb939','#e74821'),ink,4);
      line('M52 11L38 47L58 45L39 86','#fff787',5);
    },
    // 수호 맹세
    ({path,grad,ink,gem,line})=>{
      path('M29 13H71L57 64H43Z',grad(12,65,'#ef933c','#d62525'),ink,4);
      path('M12 72V25L29 43L49 26L70 43L88 25V72L50 91Z',grad(25,92,'#fffa94','#ffbe41','#bb531c'),ink,4);
      line('M19 65H81','#af4519',5);gem(50,56,14,'#f65b32');
    },
    // 성전
    ({path,pose,grad,gold,ink,gem})=>{
      for(const a of [-.72,.72])pose(50,51,a,()=>{
        path('M-6 5H6V49H-6Z',gold);
        path('M-10 18V-32L0 -51L10 -32V18Z',grad(-49,19,'#fffbe3','#ffc052'),ink,4);
        path('M-19 14H19V23H-19Z',gold);
      });
      gem(50,48,11,'#f95a19');
    }
  ],
  ranger:[
    // 덩굴 덫
    ({path,line,ink,grad,spark,mirror,gem})=>{
      const twist='M14 77Q94 93 67 51Q36 4 20 36Q-1 79 58 54Q89 42 79 25';
      line(twist,ink,18);line(twist,'#6bc864',11);line(twist,'#c8f576',3);
      path('M75 33Q49 21 87 7Q97 32 75 33Z M23 42Q5 44 6 14Q33 21 23 42Z',grad(8,42,'#eaff9b','#36aa6a'));
      path('M12 69L7 87L27 80Z M32 85L45 93L42 84Z M71 59L89 74L75 76Z','#fff2b9',ink,2.5);
      gem(47,41,9,'#cef961');spark(48,12,7);
    },
    // 매의 눈
    ({path,grad,ink,line,oval,spark})=>{
      path('M8 21Q31 22 42 17Q73 8 86 48L92 74L73 65L68 88L43 70L18 64L30 53L12 44L24 41Z',grad(18,87,'#f1ffac','#95d35c','#328758'),ink,4);
      path('M19 31L67 46L79 34L73 55Q56 74 38 53Z','#173d35',ink,3.5);
      path('M36 39L67 46Q57 68 36 39Z','#ffdf55',null);
      oval(53,48,4,6,ink,null);
      path('M75 47Q98 46 92 75Q83 62 67 64Z',grad(47,75,'#fff690','#fc8425'));
      line('M31 26L62 35','#ffffca',4);
      spark(59,44,6);spark(80,15,8);
    },
    // 화살비
    ({path,line,ink,grad,pose,gold,spark})=>{
      for(const [x,y] of [[36,14],[63,8],[88,24]])pose(x,y,.38,()=>{
        line('M0 3V44',ink,11);line('M0 3V44',gold,5);
        path('M0 62L-13 34L0 40L13 34Z',grad(34,62,'#42aa6c','#b5fe72','#fffdc1'),ink,3.5);
        path('M0 56L-8 40L0 44Z','#fcffce',null);
      });
      path('M10 72L33 84L47 69L55 84L90 71L75 92H25Z','#dafa83',ink,3);
      spark(12,26,8);spark(83,55,6);
    },
    // 숲의 연사
    ({path,pose,line,grad,ink,gold,spark})=>{
      for(const a of [-.52,.52,0])pose(50,80,a,()=>{
        const y=a?-60:-75;
        line('M0 -4V'+(y+23),ink,11);
        line('M0 -4V'+(y+23),gold,5);
        pose(0,y,0,()=>{
          path('M0 0L-16 34L0 26L16 34Z',grad(0,34,'#fffeb9','#94ff76','#1f987d'),ink,4);
          path('M0 5L0 23L-11 28Z','#f7ffd3',null);
        });
      });
      path('M28 68L50 77L72 68L62 85L50 94L38 85Z',grad(66,94,'#e8ff87','#419c4e'),ink,4);
      line('M50 76V88',gold,4);
      spark(79,17,8);
    },
    // 속사
    ({path,grad,ink,line})=>{
      path('M9 30H42L58 16L94 48L58 80L42 66H9L28 48Z',grad(16,80,'#e6ffac','#65d271','#15715a'),ink,4);
      line('M19 34L35 48L19 63M41 34L57 48L41 63',ink,6);
      line('M60 29L81 48L60 66','#fffad0',4);
    },
    // 부채꼴 사격
    ({pose,path,ink,gold,line,gem})=>{
      for(const a of [-1,-.5,0,.5,1])pose(50,81,a,()=>{
        const n=a?Math.abs(a)===1?47:59:74;
        line('M0 0V-'+(n-12),ink,9);line('M0 0V-'+(n-12),gold,4);
        pose(0,-n,0,()=>path('M0 0L-10 22H10Z','#acff88'));
      });
      gem(50,79,10,'#58dc80');
    },
    // 바람살
    ({path,grad,ink,line})=>{
      path('M7 57Q35 26 60 34L48 13L94 25L69 68L67 46Q32 45 7 57Z',grad(10,64,'#fffdd0','#92f688','#228d71'),ink,4);
      line('M20 69Q60 45 53 72Q48 89 34 78',ink,13);
      line('M20 69Q60 45 53 72Q48 89 34 78','#a3ffd5',7);
    },
    // 맹금의 표식
    ({oval,path,grad,ink,pose,line})=>{
      oval(50,50,35,35,'#1f644c',ink,4);oval(50,50,29,29,null,'#d5fc9a',5);
      for(let i=0;i<4;i++)pose(50,50,i*Math.PI/2,()=>line('M0 -43V-27','#ffdb79',6));
      path('M29 43L48 46L65 36L56 58L44 64L39 55Z',grad(39,60,'#fff5b3','#e88e2b'));
    }
  ],
  mage:[
    // 쌍성탄
    ({path,line,grad,ink,spark,pose})=>{
      for(const [x,y] of [[31,31],[68,63]])pose(x,y,0,()=>{
        path('M-9 -5Q-28 3 -26 25Q-9 7 12 9Z',grad(-6,25,'#d4fff9','#70c1ff','#8538ec'),ink,3);
        path('M0 -24L7 -9L25 -2L8 6L0 22L-6 7L-21 0L-6 -8Z',grad(-24,22,'#c6ffff','#3ab6fd','#5b48ef'),ink,3.5);
        path('M0 -18L0 0L-14 0L-4 -5Z M0 0L17 -2L5 3L0 16Z','#f2fffe',null);
        spark(0,0,7);
      });
      line('M27 61L11 77M63 20L71 11','#86dfff',4);
      spark(82,30,9);spark(33,78,7);
    },
    // 수정 결계
    ({path,line,grad,ink,oval,spark,mirror})=>{
      oval(50,53,40,36,grad(17,90,'#484298','#2d78ce','#a3ffef'),ink,4);
      oval(50,53,34,30,'#283e78','#83efff',2);
      mirror(()=>{
        path('M10 45L29 38L42 75L26 70Z',grad(40,77,'#ddffff','#4c96fe','#6764cd'));
        line('M16 48L32 66','#c5ffff',2);
      });
      path('M50 6L71 35L62 68L50 81L38 68L29 35Z',grad(6,80,'#effbff','#6ce0ff','#6358f4'),ink,4);
      path('M50 12L50 38L34 35Z M50 38L66 35L50 75Z','#d3fffd',null);
      path('M50 39L50 75L40 66L34 36Z','#73a0fc',null);
      spark(62,34,10,'#fff');spark(14,21,8);spark(81,84,7);
    },
    // 초신성
    ({path,line,grad,ink,oval,spark,pose})=>{
      for(let i=0;i<8;i++)pose(50,50,i*Math.PI/4,()=>{
        path('M0 -44L12 -12L-12 -12Z',grad(-44,-12,'#b6f4ff','#7257fd','#db74ff'),ink,3.5);
        path('M0 -37V-19L-6 -16Z','#ebfffe',null);
      });
      oval(50,50,25,25,grad(26,74,'#f8b3fc','#9874ff','#70cfff'),ink,3);
      path('M50 18L57 43L82 50L57 57L50 82L43 57L18 50L43 43Z','#fffde4',null);
      oval(50,50,8,8,'#fff',null);
      spark(12,32,8,'#ffc4ff');spark(83,73,9,'#9cfeff');
    },
    // 서리 폭발
    ({path,pose,grad,ink,gem,spark})=>{
      for(let i=0;i<6;i++)pose(50,50,i*Math.PI/3,()=>{
        path('M0 -45L11 -25L4 -4H-4L-11 -25Z',grad(-45,-4,'#f6ffff','#79ddff','#286bde'),ink,3.5);
        path('M0 -40L-7 -25L0 -14Z','#dbffff',null);
        path('M-13 -19L-19 -31L-6 -22Z','#a2f8ff',ink,2.5);
      });
      gem(50,50,15,'#868eff','#ffffff');
      spark(50,49,9,'#fff');spark(84,12,7);spark(14,87,7);
    },
    // 시간 집중
    ({path,oval,grad,ink,spark})=>{
      path('M5 50Q50 -15 95 50Q50 115 5 50Z',grad(20,80,'#fffdcc','#77edff','#5c64dc'),ink,4);
      oval(50,50,23,23,'#465ad8',ink,4);oval(50,50,12,12,ink,null);
      spark(48,47,13,'#f6fffc');spark(80,19,8);
    },
    // 늘어난 시간
    ({path,line,grad,ink,gold,spark})=>{
      path('M14 12H75Q77 35 53 49Q77 65 75 88H14Q14 65 37 49Q14 35 14 12Z',grad(10,86,'#d3fbff','#438aef','#b6a2fa'),ink,4);
      path('M27 27H63L45 47Z M25 81L45 61L65 81Z',gold,null);
      line('M59 60H87M73 46V75',ink,15);line('M59 60H87M73 46V75','#c7ffff',8);
      spark(81,20,9);
    },
    // 혹한
    ({path,pose,grad,ink,gem})=>{
      for(const a of [-.5,.5,0])pose(50,83,a,()=>{
        path('M0 -73L15 -43L7 -1H-7L-15 -43Z',grad(-73,0,'#ebfffc','#69e0ff','#615bff'),ink,4);
        path('M0 -65L-10 -43L0 -20Z','#dbffff',null);
      });
      gem(50,76,12,'#91fffe');
    },
    // 시간의 지배자
    ({cycle,oval,grad,line,ink})=>{
      cycle('#8be7ff');oval(50,50,23,23,grad(27,74,'#d4fffe','#8d9afe'),ink,3);
      line('M50 34V51L61 56',ink,6);
    }
  ],
  rogue:[
    // 수리검
    ({path,grad,ink,gem,pose,oval})=>{
      for(let i=0;i<4;i++)pose(50,50,i*Math.PI/2,()=>{
        path('M-12 0L-21 -39Q7 -34 16 -11L10 0Z',grad(-39,0,'#ffeaff','#cb8aff','#6429bb'),ink,4);
        path('M-17 -35Q5 -27 11 -12L-1 -17Z','#faf1ff',null);
      });
      oval(50,50,18,18,'#493177',ink,4);
      gem(50,50,10,'#ff71cc','#fee4ff');
    },
    // 연막탄
    ({path,line,grad,ink,spark,oval})=>{
      path('M51 51Q27 55 17 44Q6 36 12 25Q15 15 27 18Q37 0 52 10Q70 19 59 33Z',grad(6,56,'#f5d9ff','#bd85ff','#5e40c5'),ink,4);
      line('M45 44Q36 29 25 39Q16 42 14 31','#eac7ff',4);
      line('M61 46Q64 29 74 30',ink,9);
      line('M61 46Q64 29 74 30','#ffd562',4);
      spark(81,22,15,'#ffb13d');spark(80,22,9);
      oval(53,65,28,28,grad(39,93,'#8467c5','#543687','#29194c'),ink,4);
      path('M33 51Q48 39 62 50Q48 46 33 67Z','#d2a3f6',null);
      path('M15 83Q18 60 45 70Q59 49 70 63Q91 53 92 83L73 78L57 87L42 78Z',grad(60,87,'#f2ccff','#bc7cff','#743aca'),ink,3);
      spark(18,57,7,'#f999f0');
    },
    // 칠흑난무
    ({path,grad,ink,pose,gem,spark})=>{
      for(const a of [-.78,.78])pose(50,51,a,()=>{
        path('M-6 20H6V50H-6Z','#9b54c5',ink,4);
        path('M-10 21L-8 -28L8 -51L10 21Z',grad(-51,21,'#efd8ff','#cb84fb','#6444c9'),ink,4);
        path('M6 -43L0 16H-6V-24Z','#ffe6ff',null);
        path('M-20 15L20 15L12 26H-12Z','#eb65c7',ink,3);
      });
      gem(50,50,12,'#ae5aff','#ffdd99');
      spark(50,19,12,'#eb87ff');
    },
    // 그림자 걸음
    ({path,grad,line,ink,spark})=>{
      path('M8 30L45 31L29 43L16 41Z M5 50H42L24 60L12 57Z M15 69H46L32 79L23 77Z',grad(27,84,'#e6bfff','#893cff'),ink,3);
      path('M24 47L34 11L50 24Q63 20 75 28L92 18L88 58L59 90L29 68Z',grad(10,92,'#f5beff','#9951ef','#432774'),ink,4);
      path('M28 44L53 48L86 39L84 61L55 72L31 63Z','#191730');
      path('M35 50L51 57L44 62Z M76 48L59 57L66 62Z','#fff0ab',null);
      line('M44 39L76 33M35 72L57 80L81 65','#fd8bdf',3.4);
      spark(64,18,10,'#ffa8f2');
    },
    // 빠른 대시
    ({path,grad,ink,pose,spark})=>{
      for(const x of [7,42])pose(x,0,0,()=>path('M0 14H20L50 50L20 86H0L29 50Z',grad(14,86,'#ffe1fa','#af6cf6','#7b36c8'),ink,4));
      spark(75,17,8);
    },
    // 칼바람
    ({path,grad,ink,line,spark})=>{
      path('M8 14Q64 59 93 20Q83 102 8 14Z',grad(14,61,'#fff3ff','#bc76ff'),ink,4);
      path('M9 52Q50 80 79 61Q60 124 9 52Z',grad(49,90,'#ffdbf9','#9148f7'),ink,4);
      spark(55,20,12,'#f496ff');
    },
    // 추격
    ({cycle,path,grad,ink})=>{
      cycle('#d786ff');
      path('M29 33L74 50L29 67L41 50Z',grad(33,67,'#fff8cf','#ff90e9'),ink,3);
    },
    // 잔영
    ({pose,path,grad,ink,line})=>{
      for(const [x,y,color] of [[27,60,'#6e47a5'],[48,50,'#af51ce'],[69,40,'#ec94ff']])pose(x,y,0,()=>{
        path('M-22 -27L-6 -18L5 -18L21 -31L21 10L1 30L-22 11Z',grad(-26,29,color,'#441976'),ink,4);
        line('M-13 -1L-4 3M13 -1L4 3','#fffac7',4);
      });
    }
  ],
  druid:[
    // 가시 채찍
    ({path,line,grad,ink,gem,spark})=>{
      const whip='M22 77Q83 86 82 44Q82 4 43 18Q15 30 36 47Q49 56 57 39';
      line(whip,ink,17);line(whip,'#39ce92',10);line(whip,'#cbf381',3);
      path('M51 32L70 26L61 51Z M23 27L9 39L26 41Z M52 18L64 5L70 21Z M81 33L95 43L80 50Z M78 61L84 81L66 73Z','#fb809e',ink,3);
      path('M7 78L37 58L45 83L15 93Z',grad(60,92,'#ffe4b7','#cf7740'),ink,4);
      gem(31,76,9,'#fc79aa');spark(52,54,8);
    },
    // 꽃잎 정화
    ({path,line,grad,ink,mirror,spark,oval})=>{
      oval(50,49,33,37,grad(12,86,'#fdf1fe','#fea1d5','#b63b9a'),ink,4);
      mirror(()=>{
        path('M50 94Q6 77 6 24Q37 35 50 75Z',grad(24,93,'#bdffdc','#41da9e','#15807f'),ink,4);
        line('M13 35Q22 61 42 81','#ddffbc',3);
      });
      path('M50 17L58 38L80 46L58 54L50 77L42 54L20 46L42 38Z','#fffadc','#9a3871',3);
      spark(50,46,16,'#f98bb4');spark(19,14,9);spark(86,16,7);
    },
    // 만개
    ({path,grad,ink,pose,oval,spark,gem})=>{
      for(let i=0;i<8;i++)pose(50,50,i*Math.PI/4,()=>{
        path('M0 -44Q-28 -26 0 -7Q28 -26 0 -44Z',grad(-44,-7,'#ffe3ea','#fe7faf','#d83782'),ink,3.5);
        path('M0 -38L-7 -20L0 -12Z','#fff3a7',null);
      });
      oval(50,50,18,18,grad(32,68,'#fff2be','#ffc15c','#ed7f37'),ink,3);
      gem(50,50,9,'#5ce7bf','#fff8bb');
      spark(13,25,8,'#ffe9a3');spark(86,72,7);
    },
    // 연꽃의 기도
    ({path,grad,ink,mirror,line,spark})=>{
      mirror(()=>{
        path('M54 79Q31 86 7 37Q41 38 54 79Z',grad(40,77,'#fff5bd','#fa73af','#df3179'),ink,4);
        path('M50 79Q41 64 8 70Q27 95 50 87Z',grad(72,93,'#a3ffb7','#159f88'),ink,3);
      });
      path('M50 79Q9 40 31 22Q41 15 50 24Q59 15 69 22Q91 40 50 79Z',grad(15,80,'#ffc8de','#fc5b9c','#a71b56'),ink,4);
      line('M50 32V55M39 43H61','#fffdeb',8);
      spark(50,11,7);spark(85,22,9);spark(13,22,7,'#feddf1');
    },
    // 별빛 기도
    ({cycle,star,spark})=>{
      cycle('#ff9dbd');star(50,50,20);spark(83,85,10,'#ffb3db');
    },
    // 이슬 한 모금
    ({path,grad,heart,line,ink})=>{
      path('M50 6Q119 92 50 93Q-19 92 50 6Z',grad(6,93,'#d9fffd','#61e6d9','#3d80b8'),ink,4);
      heart(50,60,21);line('M26 51L35 36','#fff',4);
    },
    // 정화의 빛
    ({path,grad,mirror,spark,ink})=>{
      mirror(()=>path('M49 93Q8 88 6 41Q34 48 49 93Z',grad(41,93,'#ffd3e9','#f970a1','#bd2f74'),ink,4));
      path('M50 6L60 33L86 38L60 48L50 78L40 48L14 38L40 33Z',grad(6,78,'#fffef5','#ffdb77','#fc705a'),ink,3);
      spark(50,38,20,'#fff');spark(18,15,7,'#c2ffed');
    },
    // 윤회
    ({cycle,heart,spark})=>{
      cycle('#75edc7');heart(50,51,21);spark(80,81,8);
    }
  ]
};
