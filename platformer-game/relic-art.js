// Enamel relics. The unframed silhouettes also serve as in-world pickups.
registerAbilityArt({
  magnet({path, grad, ink, gold, line, spark, pose, gem}) {
    // The split enamel identifies the two poles even without the sparks.
    pose(50,50,.25,()=>{
      path('M-36 -30H-13V4A13 13 0 0 0 13 4V-30H36V4A36 36 0 0 1-36 4Z', grad(-22,41,'#ffbe74','#f34d42','#991c4b'),ink,4);
      path('M0 17A13 13 0 0 0 13 4V-30H36V4A36 36 0 0 1 0 40Z',grad(-22,40,'#7ffffd','#26aee0','#2456b1'),ink,2);
      line('M-31 -6V6Q-30 21-16 30M18 -5V4Q18 14 10 19','#fffada',3);
      for(const x of [-25,25]) pose(x,0,0,()=>{
        path('M-12 -32L-8 -36H8L12 -32V-13H-12Z',grad(-36,-13,'#f9ffff','#a4c7da','#6088ad'));
        path('M-10 -30H7L-10 -17Z','#efffff',null);
        path('M-13 -18H13V-10H-13Z',gold,ink,2);
        line('M-9 -16H6','#fffaac',2);
      });
      gem(0,28,8,'#fff6a6');
    });
    spark(46,25,9); spark(61,12,5);
  },

  shield({path, line, grad, ink, gold, gem, spark}) {
    path('M50 7Q66 21 87 21L84 52Q82 73 50 93Q18 73 16 52L13 21Q34 21 50 7Z',grad(9,90,'#fff9bb','#f4af51','#8f5527','#f8c462'),ink,4);
    path('M50 17Q64 27 79 28L76 50Q74 67 50 83Q26 67 24 50L21 28Q36 27 50 17Z',grad(17,84,'#65ffe8','#0d999d','#19548f'));
    path('M50 19L50 81Q75 62 75 48L77 30Q62 28 50 19Z','#073e65a6',null);
    path('M24 32L40 37L50 25L60 37L76 32L62 48L50 72L38 48Z',grad(25,72,'#fff5ae','#efa543','#fcdb80'),ink,2);
    line('M20 28L23 51Q25 64 38 74','#fff9c9',2);
    gem(50,46,12,'#53ffdb','#104361');
    spark(73,24,7);
  },

  rescue({path, line, grad, gold, spark, ink, oval}) {
    path('M15 87L30 68Q19 53 27 35L31 44L34 29Q45 12 87 8L82 38L70 45L79 46L66 61L51 63L58 67Q45 76 35 72L21 91Z',grad(9,89,'#ffffe1','#8df4fc','#479cdf','#7362cc'),ink,4);
    path('M29 59Q26 50 28 43L32 50L37 31Q49 17 81 12L50 32L42 51Z','#edffff',null);
    path('M36 68L76 24L63 43L71 40L55 54L65 52L47 63Z','#dcffff',null);
    line('M19 87Q38 53 75 21',ink,6);
    line('M19 87Q38 53 75 21',gold,3);
    oval(34,67,11,10,'#ffbc5e',ink,2);
    path('M34 73C14 59 33 58 34 64C36 58 54 60 34 73Z','#f45268','#7f304d',1.6);
    spark(19,26,8);spark(79,68,6,'#99ffef');
  },

  amber({path, grad, ink, gold, oval, line, pose, spark}) {
    oval(50,18,9,11,gold);oval(50,17,4,5,'#382a35',ink,2);
    for(const sign of [1,-1]) pose(50,0,0,()=>{
      path('M-8 33L-40 24L-38 38L-33 42L-36 44L-30 54L-24 56L-28 59L-16 71L-6 58Z',grad(25,68,'#ffdc7f','#a26a39','#ffe58c'));
      path('M-35 31L-15 39L-15 46L-33 38ZM-30 44L-17 49L-16 56L-26 50Z','#178e99',ink,1.7);
    },sign,1);
    path('M50 20L69 33L74 57L63 76L50 92L37 76L26 57L31 33Z',grad(20,92,'#ffed93','#99512b','#ffde7a'),ink,4);
    path('M50 28L65 39L67 55L59 71L50 78L41 71L33 55L35 39Z',grad(26,78,'#fff489','#ff9c25','#d83f1b','#701d3a'));
    path('M50 30L43 45L45 63L36 55L37 40ZM64 47L65 55L58 69L49 75L57 63Z','#fff19baf',null);
    line('M55 37L60 40L61 45','#fffbc7',2.7);
    spark(49,54,10,'#fff7b1'); spark(32,35,6);
  },

  lotusHeart({path, grad, ink, gold, line, pose, spark}) {
    path('M50 12Q70 30 62 56H38Q30 30 50 12Z',grad(12,56,'#ffefd8','#fa6d98','#a5336c'));
    for(const sign of [1,-1]) pose(50,0,0,()=>{
      path('M0 77Q-23 91-42 69L-19 61L0 69Z',grad(61,87,'#74f6c2','#137077'));
      path('M-4 68Q-32 62-29 24Q-7 28 0 56Z',grad(24,66,'#ffdddf','#ff70ae','#b13675'));
      path('M0 78Q-36 79-43 44Q-6 47 0 78Z',grad(45,78,'#ffc7ea','#ef639c','#982761'));
      line('M-37 50Q-28 53-23 58M-24 31L-18 35','#fff2ec',2.5);
    },sign,1);
    path('M50 73C32 61 25 50 33 41Q41 33 50 43Q59 33 67 41C75 50 68 61 50 73Z',grad(37,73,'#ff8277','#ed174d','#ad244b'),ink,5);
    line('M50 71C31 57 28 48 35 42Q43 37 50 46Q58 37 65 42C72 49 68 57 50 71Z','#ffe8a5',2.7);
    path('M36 76L50 64L64 76L50 88Z',gold,ink,2.5);
    spark(40,47,5);spark(76,18,6);
  },

  veil({path, line, grad, gold, ink, gem, spark}) {
    path('M19 45Q25 15 56 8L76 19L66 22Q84 34 77 54L91 81L75 77L71 89L48 80L24 90L27 73L8 79Z',grad(8,90,'#bb86ff','#5e42b4','#29255d'),ink,4);
    path('M24 51Q30 19 57 17Q41 26 37 50L68 40L77 71L58 62L70 82L47 74L28 85L37 59L16 72Z','#a96ffe75',null);
    path('M28 47Q33 33 51 25Q66 30 72 47L51 62Z',grad(24,62,'#090e23','#211b42','#392266'));
    line('M26 46Q34 31 51 24Q67 29 74 46M15 74L33 65L30 82L45 74M60 78L69 83L68 68L84 77',gold,2.3);
    path('M37 39L48 43Q43 53 37 39ZM63 39L52 43Q57 53 63 39Z','#a8fff7',null);
    gem(50,60,9,'#ce7cff');spark(53,15,5);spark(80,53,5,'#d9c6ff');
  },

  lodestar({path, oval, grad, gold, ink, gem, pose, line, spark}) {
    oval(50,50,34,34,grad(14,85,'#ffdd7d','#a66939','#ffda82'));
    oval(50,50,28,28,grad(22,78,'#194e78','#172853'));
    for(let i=0;i<4;i++)pose(50,50,i*Math.PI/2,()=>{
      path('M-7 -7L-30 -30L1 -15Z','#e18d3d',ink,2.8);
      line('M-21 -23L-4 -14','#ffef95',2);
      line('M9 -23L8 -21M22 -10L20 -9','#79e4f7',2);
    });
    path('M50 5L62 38L94 50L62 62L50 94L38 62L6 50L38 38Z',grad(6,93,'#fff9ca','#ffdb65','#ed9b23'),ink,4);
    for(let i=0;i<4;i++)pose(50,50,i*Math.PI/2,()=>{
      path('M0 -40L10 -10L0 0Z','#bd6828',null);
    });
    gem(50,50,12,'#57ebff','#152448');spark(47,46,4);
  },

  hourglass({path, grad, ink, gold, pose, line, spark, gem}) {
    pose(50,50,.18,()=>{
      for(const x of [-27,27])pose(x,0,0,()=>{
        path('M-4 -33H4L2 -5L6 0L2 5L4 33H-4L-2 5L-6 0L-2 -5Z',grad(-33,33,'#f7b456','#ffea95','#b76b31'),ink,2);
      });
      path('M-20 -32H20Q20 -10 5 0Q20 10 20 32H-20Q-20 10-5 0Q-20-10-20-32Z',grad(-32,32,'#81dfec','#393898','#61acda'),ink,3.5);
      path('M-15 -21Q-8 -16 15 -21Q10 -7 1 -1V17L15 27H-15L-1 17V-1Q-11 -8-15 -21Z',grad(-21,28,'#fffdb2','#ffaf38','#ffd963'),'#ef8d26',1);
      for(const sign of [1,-1])pose(0,0,0,()=>{
        path('M-31 -41H31L35 -35L30 -29H-30L-35-35Z',grad(-41,-29,'#ffffbc','#e09243','#9b552e'));
        line('M-23 -37H22M-16 -25Q-16 -15 -10 -10','#ffffee',2.3);
        gem(0,-35,5,'#45ccd6',ink);
      },1,sign);
      spark(10,13,6);
    });
  },

  mirror({path, grad, ink, gold, line, oval, gem, spark}) {
    path('M50 6L63 14H74L86 27V39L94 50L86 63V74L73 86H61L50 94L39 86H27L14 74V63L6 50L14 39V27L26 14H37Z',grad(7,93,'#fffcd2','#8ca7bf','#f4dc9d','#857694'),ink,3.5);
    oval(50,50,36,36,grad(14,86,'#fafffe','#94b0cd','#446087','#e9f0ff'));
    oval(50,50,29,29,grad(21,79,'#4d659d','#a4e7fb','#ebfaff','#7d8fbf'),'#293957',2.7);
    path('M23 49Q24 28 45 23ZM24 57L54 23L67 29L31 68ZM35 72L71 32L75 39L41 76Z','#fbffffca',null);
    path('M44 77L76 45Q81 77 44 77Z','#416bac96',null);
    line('M24 55Q27 78 52 78','#f6ffff',2.8);
    for(const [x,y] of [[50,15],[15,50],[50,85],[85,50]])gem(x,y,6,'#9281ff',ink);
    spark(62,38,12);spark(54,50,5);
  },

  lion({path, line, grad, ink, gold, pose, gem, spark}) {
    path('M13 53L23 17L38 23L50 9L62 23L77 17L87 53L69 62L50 71L31 62Z',grad(12,70,'#ffcc64','#dc5c29','#671d37'),ink,4);
    path('M22 28L40 32L50 22L60 32L78 28L70 47L50 59L30 47Z','#ffb145',ink,2);
    path('M30 32L44 37L41 42L34 40ZM70 32L56 37L59 42L66 40Z',ink,null);
    for(const [x,y,a] of [[25,50,.28],[75,50,-.28],[50,58,0]])pose(x,y,a,()=>{
      path('M-10 0Q-14 19 0 34Q-1 19 10 3L0-4Z',grad(0,34,'#f5d484','#ffffd6','#ffae56'),ink,3.6);
      path('M-8 5L-2 6L-3 24Q-9 14-8 5Z','#bb692b',null);
      path('M-13 -1L-8 -9H8L13 -1L8 7L0 11L-8 7Z',grad(-9,11,'#ffea91','#c56324','#83312a'),ink,2.7);
      line('M-6 -5H6','#fff883',2);
    });
    gem(50,48,9,'#fc623a','#663236');spark(72,59,6);
  },

  oasis({path, grad, ink, gold, line, oval, pose, spark}) {
    oval(50,75,36,14,grad(61,90,'#4dffe9','#1685b5','#123c69'));
    oval(50,73,24,8,'#2bd8cf','#aeffea',2);
    for(const sign of [-1,1])pose(50,0,0,()=>{
      path('M-13 71Q-38 69-42 42Q-27 45-21 58Q-23 49-17 42Q-4 53-13 71Z',grad(43,71,'#f0ff8c','#5fd26f','#17807e'));
      line('M-36 49L-16 68','#cbf27f',2);
    },sign,1);
    path('M50 7Q55 18 67 34C83 55 63 71 50 71C37 71 17 55 33 34Q44 21 50 7Z',grad(7,71,'#e2fff4','#35f5ce','#0e9bc4','#0a6585'),ink,4);
    path('M49 20L45 34Q35 45 37 54Q26 44 49 20Z','#dcfff3',null);
    path('M50 60C30 47 42 38 50 45C58 38 70 47 50 60Z','#bcff9e','#166878',2);
    line('M33 78Q40 81 49 80M58 78L63 77','#fffed6',2);
    spark(70,24,7,gold);spark(24,32,5);
  },

  lastlight({path, grad, ink, gold, line, spark, gem}) {
    path('M47 56Q28 50 35 28L41 34Q48 26 45 7Q62 17 65 32L69 24Q81 46 57 56Z',grad(7,57,'#ff9c3d','#ff4b30','#fc3270'),ink,3.8);
    path('M48 54Q39 48 45 40L48 43L54 25Q66 43 54 54Z','#ffeb72',null);
    path('M50 53L53 38L57 53Z','#ffffdf',null);
    line('M67 57C88 38 98 65 74 66',ink,10);
    line('M67 57C88 38 98 65 74 66',gold,4);
    path('M12 47L36 55H76Q75 70 59 76L69 82L66 89H34L31 82L41 76Q24 72 12 47Z',grad(47,89,'#ffe59b','#ec9733','#9e4250','#ec9948'),ink,4);
    path('M19 55L36 60H71L66 67H32Z','#763440',ink,2);
    line('M35 83H65M30 58L36 60H66','#fff1a7',2.6);
    gem(50,64,10,'#64f6df','#73353a');
    spark(25,25,8);spark(77,17,5);
  },

  nova({path, grad, ink, gold, line, spark, gem}) {
    path('M12 37H31V31H74V40H91Q87 58 66 59Q60 70 75 77L79 88H23L26 78Q42 72 37 59Q17 57 9 43Z',grad(32,88,'#a1bedc','#4d536e','#482946','#856492'),ink,4);
    path('M12 38H29V51L19 47ZM72 43H88L73 53Z','#ded7d8',null);
    path('M31 32H74V47H31ZM27 78H74L76 83H25Z',grad(31,82,'#fff196','#ff6c28','#ffbe4c'),ink,2);
    line('M35 40H70M40 52H62','#fffbb4',2.8);
    path('M50 7L57 19L73 21L62 32L65 46L50 40L35 46L38 32L26 21L43 19Z',grad(8,45,'#fff786','#ff9f19','#ff5a34'),ink,3);
    spark(50,27,10,'#fffade');
    gem(51,63,10,'#ff672d',gold);
    spark(20,15,6);spark(84,27,7,'#ffb845');
  },
});
