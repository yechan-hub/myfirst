// Stages 9–24. Each pair in the ground plan is an inclusive stretch of dry land.
function expeditionLevels(makeLevel) {
  function stage(theme, name, hue, width, ground, flags, build) {
    return {
      theme, name, hue,
      data: () => makeLevel(width, l => {
        l.spawn(2, 11);
        for (const [from, to] of ground) l.ground(from, to);
        for (const x of flags) l.check(x);
        build(l);
        l.goal(width - 4);
      }),
    };
  }

  return [
    // 9–12 · 새벽의 침엽수림
    stage('pine', '솔바람 고개', 154, 112,
      [[0, 16], [31, 46], [61, 76], [92, 111]], [36, 70], l => {
        l.power(5, 11, 'glide'); l.sign(7, 8, '내려올 때 점프를 꾹 눌러 활공!');
        l.plat(11, 9, 4); l.plat(16, 6, 4); l.coin(5, 16, 17, 18);
        l.plat(20, 11, 3); l.plat(26, 10, 3); l.coin(7, 22, 24, 26); l.coin(10, 21);
        l.beast('asp',42); l.device('bridge',15,11,14); l.solid(40, 10, 1, 2); l.coin(9, 40);
        l.wind(47, 3, 3, 10); l.plat(51, 6, 4); l.power(53, 5, 'magnet');
        l.crumble(51, 11, 4); l.mover(56, 10, 3, 2, -2, 1.1); l.coin(8, 56, 58);
        l.bat(64, 6, 2); l.coin(11, 66, 67); l.spring(75);
        l.plat(78, 5, 4); l.coin(4, 79, 80); l.plat(78, 11, 3); l.crumble(84, 10, 5);
        l.coin(7, 85, 87, 89); l.spikes(97, 99); l.coin(8, 97, 98, 99); l.coin(11, 104, 105);
      }),
    stage('pine', '폭포 아래 잔도', 168, 118,
      [[0, 10], [24, 42], [56, 71], [88, 103], [109, 117]], [34, 65, 96], l => {
        l.sign(6, 8, '분홍 발판은 멈추면 무너져요'); l.coin(11, 5, 7, 9);
        l.crumble(11, 11, 4); l.crumble(17, 9, 3); l.plat(22, 7, 4);
        l.coin(10, 12, 13); l.coin(8, 18); l.coin(6, 23, 24); l.power(25, 6, 'jump3');
        l.beast('ibis',28); l.thwomp(40, 5);
        l.mover(43, 10, 3, 3, -3, 1.2); l.crumble(50, 9, 3); l.plat(54, 8, 3);
        l.coin(6, 46, 47, 48); l.coin(8, 51); l.coin(7, 55); l.spikes(58, 59);
        l.wind(72, 4, 3, 9); l.crumble(76, 7, 4); l.coin(6, 77, 78);
        l.plat(76, 11, 3); l.bat(81, 5, 2, 1.9); l.mover(82, 10, 3, 3, -1, 1.4);
        l.coin(9, 83, 85); l.coin(11, 91, 92); l.thwomp(101);
        l.crumble(104, 11, 5); l.coin(10, 105, 107);
      }),
    stage('pine', '쌍둥이 암벽', 138, 126,
      [[0, 23], [28, 45], [52, 75], [81, 100], [108, 125]], [39, 90], l => {
        l.power(5, 11, 'rebound'); l.sign(7, 7, '벽에 닿을 때 점프해 보세요');
        l.solid(12, 9, 2, 3); l.solid(18, 6, 2, 6); l.coin(8, 12); l.coin(5, 18, 19);
        l.coin(10, 15, 16); l.plat(23, 8, 4); l.beast('moth',28,6); l.coin(7, 24, 25);
        l.spikes(31, 32); l.coin(8, 31, 32); l.plat(46, 10, 3); l.mover(50, 9, 2, 0, -4, 1.2);
        l.solid(55, 9, 3, 3); l.solid(62, 6, 2, 6); l.coin(8, 56); l.coin(5, 62);
        l.plat(58, 4, 3); l.power(59, 3, 'shield'); l.breakable(66, 10, 3, 2);
        l.coin(11, 67); l.thwomp(72); l.crumble(76, 10, 5); l.coin(9, 77, 79);
        l.solid(83, 10, 2, 2); l.coin(9, 84); l.spring(97); l.plat(99, 4, 4);
        l.coin(3, 100, 101); l.plat(102, 10, 4); l.plat(106, 7, 3);
        l.solid(112, 9, 2, 3); l.solid(118, 6, 2, 6); l.coin(8, 113); l.coin(5, 118, 119);
      }),
    stage('pine', '구름 위 전망대', 176, 132,
      [[0, 10], [29, 46], [67, 87], [105, 111], [122, 131]], [38, 78, 108], l => {
        l.sign(6, 8, '바람을 타면 위쪽 길이 열려요'); l.wind(11, 3, 3, 10);
        l.plat(15, 5, 4); l.coin(4, 16, 17); l.plat(15, 11, 3);
        l.mover(20, 10, 3, 0, -4, 1); l.crumble(25, 8, 4); l.coin(7, 26, 27); l.beast('orbiter',31,6);
        l.spring(45); l.plat(48, 4, 4); l.coin(3, 49, 50); l.power(51, 3, 'dash2');
        l.plat(47, 10, 3); l.crumble(53, 9, 4); l.plat(59, 7, 3); l.coin(6, 59, 60);
        l.mover(63, 8, 3, 1, 2, 1.4); l.spikes(70, 71); l.coin(8, 70, 71);
        l.power(83, 11, 'glide'); l.wind(88, 3, 4, 10); l.mover(93, 9, 3, 3, -3, 1.3);
        l.plat(93, 4, 4); l.coin(3, 94, 95); l.crumble(93, 11, 3);
        l.crumble(100, 8, 3); l.bat(102, 5, 2, 2);
        l.coin(7, 100, 101); l.mover(112, 10, 4, 5, -1, 1.6);
        l.coin(8, 114, 116, 118); l.coin(11, 124, 125);
      }),

    // 13–16 · 사암 협곡
    stage('mesa', '붉은 모래문', 32, 116,
      [[0, 22], [27, 44], [53, 68], [75, 98], [105, 115]], [34, 86], l => {
        l.power(5, 11, 'pulse'); l.sign(7, 8, 'Shift로 대시하면 충격파가 퍼져요');
        l.solid(11, 10, 1, 2); l.spiky(15); l.beast('lotus',20); l.coin(8, 14, 16, 18);
        l.plat(23, 10, 4); l.coin(9, 24, 25); l.thwomp(40); l.coin(11, 42);
        l.crumble(45, 11, 3); l.plat(50, 9, 4); l.coin(8, 51, 52); l.power(53, 8, 'fire');
        l.solid(55, 10, 2, 2); l.beast('tortoise',61); l.solid(67, 10, 2, 2);
        l.coin(9, 56, 67); l.mover(70, 8, 3, 1, 2, 1.4); l.bat(76, 6, 2, 1.9);
        l.spikes(78, 80); l.coin(8, 78, 79, 80); l.solid(91, 9, 2, 3);
        l.breakable(95, 10, 2, 2); l.coin(11, 95, 96); l.plat(100, 10, 3);
        l.coin(9, 101); l.thwomp(108, 4);
      }),
    stage('mesa', '바람 깎은 석탑', 39, 126,
      [[0, 11], [32, 50], [60, 76], [94, 115], [120, 125]], [41, 66, 104], l => {
        l.sign(6, 8, '돌기둥 사이로 바람이 불어요'); l.coin(11, 6, 8);
        l.solid(14, 10, 3, 4); l.solid(20, 8, 3, 6); l.solid(26, 6, 3, 8);
        l.wind(23, 3, 3, 10); l.coin(9, 15); l.coin(7, 21); l.coin(5, 26, 27, 28);
        l.beast('ankh',33,6); l.thwomp(48, 4); l.solid(53, 10, 2, 4); l.solid(57, 7, 2, 7);
        l.coin(9, 53); l.coin(6, 57, 58); l.power(72, 11, 'rebound');
        l.spring(75); l.plat(79, 4, 3); l.coin(3, 79, 80); l.power(81, 3, 'speed');
        l.solid(79, 10, 3, 4); l.solid(85, 8, 2, 6); l.crumble(89, 6, 4);
        l.coin(7, 85, 86); l.coin(5, 90, 91); l.spikes(96, 98); l.coin(9, 96, 97, 98);
        l.solid(110, 9, 2, 3); l.solid(115, 6, 2, 8); l.coin(8, 110); l.coin(5, 115, 116);
      }),
    stage('mesa', '노을빛 구름다리', 22, 138,
      [[0, 14], [37, 52], [77, 95], [119, 137]], [45, 85, 125], l => {
        l.power(5, 11, 'rescue'); l.sign(7, 8, '깃발을 지날 때마다 추락 구조 한 번!');
        l.crumble(15, 11, 6); l.plat(23, 9, 3); l.crumble(28, 7, 4); l.plat(34, 9, 3);
        l.coin(10, 16, 18, 20); l.coin(8, 24, 35); l.coin(6, 29, 30); l.bat(39, 6, 2);
        l.mover(53, 10, 4, 3, -2, 1.2); l.crumble(61, 8, 4);
        l.mover(67, 9, 3, 4, 1, 1.4); l.plat(75, 10, 3); l.coin(6, 60, 62, 64);
        l.coin(8, 68, 70, 72); l.power(80, 11, 'boomerang'); l.thwomp(92, 5);
        l.crumble(96, 11, 5); l.plat(103, 9, 3); l.bat(107, 6, 2, 2.3);
        l.crumble(108, 10, 3); l.crumble(113, 8, 4); l.coin(8, 104); l.coin(9, 109);
        l.coin(7, 114, 115); l.spikes(129, 130); l.coin(8, 129, 130);
      }),
    stage('mesa', '모래시계 신전', 46, 142,
      [[0, 20], [34, 61], [73, 97], [114, 141]], [43, 82, 122], l => {
        l.sign(6, 8, '발판이 바뀌면 가운데 돌에서 쉬세요');
        l.breakable(12, 9, 2, 3); l.coin(11, 12, 13); l.coin(8, 12, 13);
        l.blink(21, 11, 4, 'a'); l.solid(26, 10, 3, 4); l.blink(30, 9, 4, 'b');
        l.coin(9, 27); l.coin(7, 31, 32); l.thwomp(37, 4);
        l.plat(48, 9, 4); l.portal(50, 8, 70, 5); l.plat(68, 6, 4); l.power(69, 5, 'mega');
        l.firebar(54, 10, 4, 2); l.firebar(60, 9, 4, -2); l.coin(7, 54, 59);
        l.mover(62, 11, 3, 3, -2, 1.3); l.plat(69, 10, 3); l.coin(9, 70);
        l.spikes(75, 76); l.coin(8, 75, 76); l.solid(88, 10, 2, 2); l.beast('oracle',95);
        l.blink(98, 11, 5, 'b'); l.solid(104, 10, 4, 4); l.blink(109, 9, 4, 'a');
        l.coin(9, 105); l.coin(7, 109, 111); l.thwomp(129, 5); l.thwomp(134, 4); l.coin(11, 131, 132);
      }),

    // 17–20 · 빙하 산맥
    stage('frost', '서리꽃 호수', 198, 118,
      [[0, 19], [29, 46], [65, 82], [94, 117]], [37, 74, 99], l => {
        l.device('pool',20,9,9);l.power(5, 11, 'focus'); l.sign(7, 8, 'E로 시간을 늦춰 타이밍을 잡아요');
        l.spikes(13, 15); l.coin(8, 13, 14, 15); l.mover(20, 10, 3, 5, -2, 1.8);
        l.coin(7, 23, 24, 25); l.bat(31, 7, 2, 2.2); l.power(42, 11, 'ice');
        l.mover(47, 10, 3, 0, -4, 1.8); l.plat(52, 7, 3); l.mover(57, 8, 3, 4, 2, 1.6);
        l.coin(6, 52, 53, 54); l.coin(7, 57, 59); l.thwomp(68, 5);
        l.sign(77, 8, '빛줄기 아래는 S로 앉아서!'); l.crumble(83, 11, 4);
        l.mover(88, 9, 3, 2, 1, 1.6); l.coin(10, 84, 85); l.coin(8, 89, 90);
        l.laser(105, 2, 1.6); l.laser(110); l.coin(11, 104, 106, 108, 110);
      }),
    stage('frost', '빙하 속 동굴', 214, 130,
      [[0, 31], [38, 54], [68, 91], [103, 129]], [46, 82, 112], l => {
        l.sign(6, 8, '떨어지는 바위가 지나간 뒤에 출발!');
        l.thwomp(12, 4); l.thwomp(17, 6); l.coin(11, 14, 15); l.laser(24, 2, 1.3);
        l.thwomp(29, 4); l.crumble(32, 11, 6); l.coin(10, 33, 35, 37);
        l.bat(40, 6, 2, 2); l.plat(50, 9, 4); l.portal(52, 8, 71, 5);
        l.plat(69, 6, 4); l.power(72, 5, 'rescue'); l.coin(5, 69, 70);
        l.solid(57, 10, 3, 4); l.mover(62, 9, 3, 2, 1, 1.5); l.coin(9, 58); l.coin(8, 63);
        l.thwomp(75, 5); l.spikes(87, 89); l.coin(8, 87, 88, 89);
        l.crumble(92, 10, 3); l.plat(97, 8, 3); l.bat(102, 6, 2, 2.1); l.coin(7, 98, 99);
        l.thwomp(106, 5); l.coin(11, 108, 109); l.laser(119); l.laser(122, 1, 1.7); l.coin(11, 120, 121);
      }),
    stage('frost', '프리즘 능선', 188, 135,
      [[0, 15], [21, 39], [50, 65], [77, 98], [110, 134]], [30, 59, 89, 117], l => {
        l.power(5, 11, 'prism'); l.sign(7, 8, 'Q로 프리즘을 골라 C로 발사!');
        l.bat(13, 9, 2, 2); l.plat(16, 10, 4); l.coin(9, 17, 18);
        l.bat(22, 7, 3, 1.7); l.bat(24, 10, 2, 2.1); l.coin(7, 20, 21, 22);
        l.thwomp(36, 5); l.mover(40, 10, 3, 3, -2, 1.6); l.crumble(47, 8, 3);
        l.coin(7, 47, 48); l.solid(51, 9, 2, 3); l.coin(8, 51); l.power(52, 8, 'blades');
        l.spring(64); l.plat(67, 4, 4); l.coin(3, 68, 69); l.bat(74, 6, 2);
        l.plat(67, 10, 3); l.crumble(72, 9, 4); l.coin(8, 73, 74); l.turret(80);
        l.solid(83, 10, 1, 2); l.coin(9, 83); l.spikes(94, 96); l.coin(8, 94, 95, 96);
        l.mover(99, 10, 3, 2, -3, 1.6); l.plat(106, 8, 3); l.bat(111, 5, 2, 2.4);
        l.coin(7, 107, 108); l.solid(122, 10, 2, 2); l.charger(127); l.solid(129, 10, 1, 2);
      }),
    stage('frost', '오로라 빙벽', 225, 143,
      [[0, 14], [31, 46], [67, 84], [108, 121], [132, 142]], [38, 76, 115], l => {
        l.sign(6, 8, '승강기 꼭대기에서 별빛을 따라가요');
        l.mover(15, 11, 3, 0, -6, 1.1); l.plat(20, 5, 4); l.coin(4, 20, 21, 22);
        l.plat(20, 10, 3); l.mover(25, 8, 3, 2, 2, 1.6); l.coin(7, 25, 26); l.thwomp(32);
        l.power(43, 11, 'focus'); l.blink(47, 11, 4, 'a'); l.solid(52, 9, 3, 5);
        l.blink(56, 7, 4, 'b'); l.solid(61, 6, 3, 8); l.coin(8, 53); l.coin(5, 61, 62, 63);
        l.bat(68, 6, 2, 2); l.wind(85, 3, 3, 10); l.plat(89, 5, 3); l.coin(4, 90, 91);
        l.crumble(89, 11, 3); l.mover(94, 10, 3, 2, -3, 1.7); l.plat(101, 8, 3);
        l.bat(105, 5, 2, 2.2); l.coin(8, 95, 96); l.coin(7, 101, 102, 103);
        l.crumble(122, 10, 3); l.crumble(127, 8, 3); l.coin(9, 123); l.coin(7, 128);
        l.spikes(133, 135); l.coin(8, 133, 134, 135);
      }),

    // 21–24 · 황혼의 화산섬
    stage('ember', '잿빛 해안', 12, 126,
      [[0, 18], [29, 49], [69, 89], [98, 125]], [37, 76, 106], l => {
        l.sign(6, 8, '불꽃이 아래로 돌 때 뛰어넘어요');
        l.firebar(13, 10, 5, 1.8); l.coin(7, 12, 13, 14); l.solid(21, 10, 2, 4);
        l.solid(25, 8, 2, 6); l.coin(9, 21); l.coin(7, 25); l.beast('orbiter',31,6);
        l.power(42, 11, 'pulse'); l.spikes(46, 48); l.coin(8, 46, 47, 48);
        l.plat(51, 10, 3); l.solid(56, 8, 3, 6); l.firebar(57, 7, 4, -2);
        l.coin(9, 52); l.coin(4, 57); l.mover(61, 9, 3, 3, 1, 1.4); l.coin(8, 62, 64);
        l.firebar(84, 10, 5, 2.4); l.coin(7, 83, 84, 85);
        l.crumble(90, 10, 3); l.crumble(95, 8, 3); l.coin(9, 91); l.coin(7, 96);
        l.thwomp(100, 5); l.solid(111, 10, 2, 2); l.spiky(115); l.turret(118);
        l.solid(120, 10, 1, 2); l.coin(8, 114, 116, 118);
      }),
    stage('ember', '숨 쉬는 분화구', 5, 136,
      [[0, 11], [27, 48], [64, 79], [98, 116], [125, 135]], [36, 71, 106], l => {
        l.sign(6, 8, '상승 기류 끝에서 오른쪽으로!');
        l.wind(12, 3, 4, 10); l.plat(17, 5, 3); l.plat(17, 10, 3); l.coin(4, 17, 18, 19);
        l.mover(22, 8, 3, 1, 2, 1.7); l.coin(7, 22, 23); l.firebar(30, 10, 4, 2.5);
        l.thwomp(42, 4); l.spring(47); l.plat(50, 4, 3); l.power(51, 3, 'glide');
        l.crumble(50, 11, 3); l.plat(55, 8, 3); l.coin(7, 55, 56, 57);
        l.wind(59, 4, 4, 9); l.coin(5, 60, 61); l.bat(65, 6, 2, 2);
        l.wind(80, 3, 3, 10); l.plat(84, 6, 3); l.plat(84, 11, 3);
        l.solid(89, 9, 2, 5); l.firebar(90, 8, 4, -2.1); l.crumble(93, 9, 3);
        l.coin(5, 84, 85, 86, 90); l.coin(8, 94); l.spikes(99, 101); l.coin(8, 99, 100, 101);
        l.spring(115); l.mover(118, 10, 3, 2, -4, 1.4); l.coin(4, 118, 120, 122);
        l.thwomp(127); l.coin(11, 129, 130);
      }),
    stage('ember', '불씨 등대', 352, 144,
      [[0, 28], [39, 61], [82, 103], [117, 143]], [46, 90, 126], l => {
        l.sign(6, 8, '빨간 빛 아래는 앉아서 통과!');
        l.laser(12, 2, 1.4); l.laser(18); l.coin(11, 13, 15, 17); l.thwomp(24, 4);
        l.mover(29, 11, 3, 0, -5, 1.5); l.plat(34, 7, 3); l.coin(6, 34, 35, 36);
        l.bat(40, 6, 2, 2.4); l.plat(51, 9, 3); l.portal(52, 8, 73, 4); l.plat(71, 5, 4);
        l.power(72, 4, 'prism'); l.coin(4, 74); l.firebar(58, 10, 5, 2.5);
        l.blink(62, 11, 5, 'a'); l.solid(68, 10, 3, 4); l.blink(72, 9, 4, 'b');
        l.solid(77, 8, 3, 6); l.coin(9, 69); l.coin(7, 77, 78, 79);
        l.laser(97, 2, 1.8); l.coin(11, 96, 98); l.crumble(104, 11, 3);
        l.mover(109, 9, 3, 2, -2, 1.8); l.plat(115, 8, 3); l.coin(7, 115, 116);
        l.thwomp(120); l.firebar(132, 10, 4, 2.4); l.firebar(137, 10, 4, -2.4);
        l.coin(7, 132, 137); l.coin(11, 134, 135);
      }),
    stage('ember', '여명의 칼데라', 18, 154,
      [[0, 14], [31, 52], [68, 89], [102, 118], [136, 153]], [40, 77, 110, 141], l => {
        l.sign(6, 8, '마지막 능선! 동틀 때까지 달려요'); l.power(8, 11, 'rescue');
        l.device('ring',23,7); l.spring(13); l.plat(16, 4, 4); l.coin(3, 16, 17, 18); l.crumble(16, 11, 4);
        l.mover(22, 9, 3, 2, -3, 1.6); l.plat(28, 8, 3); l.coin(7, 28, 29);
        l.firebar(34, 10, 4, 2); l.solid(45, 10, 1, 2); l.charger(49);
        l.solid(54, 10, 2, 4); l.solid(59, 8, 2, 6); l.solid(64, 6, 2, 8);
        l.coin(9, 54); l.coin(7, 59); l.coin(5, 64, 65); l.bat(70, 7, 2, 2.2);
        l.laser(84, 2, 1.6); l.coin(11, 83, 85); l.blink(90, 11, 4, 'b');
        l.solid(95, 10, 2, 4); l.blink(98, 9, 4, 'a'); l.coin(9, 95, 96); l.thwomp(104);
        l.wind(119, 3, 3, 10); l.plat(123, 5, 3); l.crumble(123, 11, 3);
        l.solid(128, 9, 2, 5); l.firebar(129, 8, 5, -2.2); l.mover(132, 9, 3, 1, 2, 1.5);
        l.coin(4, 123, 124, 125, 129); l.coin(7, 133); l.coin(11, 144, 145, 146, 147, 148);
      }),
  ];
}
