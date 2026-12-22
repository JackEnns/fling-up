// STREET SURGE: all the numbers and names live here, so balance changes are easy.
export const EL = {
  fire:  { name:'Fire',      c:'#ff5a1f', c2:'#ffd23e', dark:'#8f1d0c' },
  water: { name:'Water',     c:'#1fa2ff', c2:'#9ff0ff', dark:'#0b4a94' },
  volt:  { name:'Lightning', c:'#ffd90f', c2:'#fffbd0', dark:'#7a4c00' },
  earth: { name:'Earth',     c:'#8fc441', c2:'#e3ff9a', dark:'#4b5a1c' },
  ice:   { name:'Ice',       c:'#8fe9ff', c2:'#ffffff', dark:'#3f7fb5' },
  wind:  { name:'Wind',      c:'#3fe0b0', c2:'#dcfff2', dark:'#0f7a62' },
};
// 24x24 icon paths, used by both the HUD canvas and the menus
export const ICON = {
  fire:'M12 1c1 4 6 6 6 13a6 7 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 2-3 2-6 1-10z',
  water:'M12 1c4 6 7 9 7 14a7 7 0 0 1-14 0c0-5 3-8 7-14z',
  volt:'M14 1 4 14h6l-2 9L20 9h-7z',
  earth:'M8 3h8l5 7-3 10H6L3 10z',
  ice:'M12 0l4 7 7 1-5 5 2 8-8-3-8 3 2-8-5-5 7-1z',
  wind:'M2 8h12a3 3 0 1 0-3-3h-2a5 5 0 1 1 5 6H2zm0 5h17a4 4 0 1 1-4 5h3a1 1 0 1 0 1-2H2z',
};
// dmg = most damage the tap, charged and Surge attacks do to one rival (from tools/damage.mjs), shown in the locker
export const FIGHTERS = {
  cinder:{ name:'Cinder', el:'fire', price:0, pow:1.42, duo:1.64, hp:1000, spd:5.3, big:1, style:'throw',
    tag:'Lights up the block', light:'Flame Fan', heavy:'Fireball', surge:'Heatwave',
    desc:'Burns up close. Charge a fireball that leaves the street on fire.', range:7, cd:.55, dmg:[290,535,610], bars:[3,4,3] },
  rip:{ name:'Rip', el:'water', price:0, pow:1.13, duo:1.07, hp:1050, spd:5.2, big:1, style:'sweep',
    tag:'Too smooth to catch', light:'Splash Stream', heavy:'Wave Rider', surge:'Riptide',
    desc:'Steady stream from a distance. The big wave shoves everyone back.', range:8.5, cd:.62, dmg:[217,232,305], bars:[3,3,4] },
  jolt:{ name:'Jolt', el:'volt', price:0, pow:0.8, duo:0.67, hp:860, spd:5.7, big:.96, style:'point',
    tag:'Blink and you missed it', light:'Spark Shot', heavy:'Chain Zap', surge:'Thunderstrike',
    desc:'Fast, fragile and deadly. Charged zaps jump between enemies.', range:9.2, cd:.6, dmg:[80,152,212], bars:[2,5,5] },
  slab:{ name:'Slab', el:'earth', price:500, pow:0.96, duo:1.03, hp:1430, spd:4.7, big:1.18, style:'slam',
    tag:'Moves for nobody', light:'Rock Toss', heavy:'Street Breaker', surge:'Quake Drop',
    desc:'Huge and hard to stop. The charged slam leaves a wall behind.', range:6.4, cd:.78, dmg:[165,226,293], bars:[5,4,2] },
  nix:{ name:'Nix', el:'ice', price:800, pow:1.22, duo:1.26, hp:960, spd:5.2, big:1, style:'throw',
    tag:'Coldest on the corner', light:'Shard Flick', heavy:'Ice Lance', surge:'Cold Snap',
    desc:'Slows everything down. Lances go straight through a crowd.', range:9, cd:.6, dmg:[201,262,296], bars:[3,4,4] },
  zeph:{ name:'Zeph', el:'wind', price:1200, pow:1.09, duo:1.14, hp:900, spd:6.0, big:.98, style:'spin',
    tag:'Gone before you look', light:'Air Disc', heavy:'Gust Kick', surge:'Cyclone',
    desc:'Quickest feet in the city. Discs come back and hit twice.', range:7.2, cd:.66, dmg:[214,202,531], bars:[2,3,5] },
};
export const ORDER = Object.keys(FIGHTERS);
// Fusions: what a charged attack does once you have stolen a second element
export const FUSE = {
  'fire+water':{ n:'Steam Burst', d:'Blast that blows everyone away' },
  'fire+volt':{ n:'Overload', d:'One massive explosion' },
  'earth+fire':{ n:'Lava Pit', d:'Melts the ground for 5 seconds' },
  'fire+ice':{ n:'Meltdown', d:'Small area, huge damage' },
  'fire+wind':{ n:'Fire Tornado', d:'A burning twister that hunts' },
  'volt+water':{ n:'Shock Puddle', d:'Electric water that stuns' },
  'earth+water':{ n:'Mudslide', d:'Sticky mud, nobody escapes' },
  'ice+water':{ n:'Black Ice', d:'Freezes, then makes it slippery' },
  'water+wind':{ n:'Typhoon', d:'Pulls everyone in' },
  'earth+volt':{ n:'Magnet Bomb', d:'Drags them close, then boom' },
  'ice+volt':{ n:'Chain Shatter', d:'Jumps between four enemies' },
  'volt+wind':{ n:'Thunderhead', d:'Lightning rains down' },
  'earth+ice':{ n:'Crystal Spikes', d:'Spikes burst from the street' },
  'earth+wind':{ n:'Sandstorm', d:'Huge storm that slows' },
  'ice+wind':{ n:'Whiteout', d:'Freezes a whole crowd' },
};
export const fuseKey = (a,b)=>[a,b].sort().join('+');
export const fuseName = (a,b)=> a===b ? 'Double '+EL[a].name : FUSE[fuseKey(a,b)].n;
// Outfits only change looks, never stats. p = price in coins, m = mastery level, f = feat, r = rank.
// x = extras (horns, wings...), line = outline colour, aura = trailing particles.
export const DRIPS = {
  cinder:[{n:'Home Block',p:0},{n:'Blue Flame',p:350,c:{hair1:'#1c3dff',hair2:'#23b4ff',hair3:'#d8fbff',coat:'#20264d',trim:'#29c5ff',pants:'#3b4a9c',glow:'#5fe3ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',shirt:'#5a2c00',hat:'#ffd23e'}},{n:'Neon Ember',m:3,line:'#ff5a1f',c:{coat:'#17121f',pants:'#17121f',shirt:'#2b2036',trim:'#ff7a2f',shoe:'#2b2036',sole:'#ff5a1f',hat:'#ff7a2f'}},{n:'Street Demon',m:6,x:['horns','tail'],c:{skin:'#c8382e',coat:'#3a0f1c',trim:'#ffc23e',pants:'#1f1520',hair1:'#5a0d5e',hair2:'#c81f6a',hair3:'#ff8a5a',iris:'#ffe04a',shirt:'#14101a',sole:'#ffc23e',shoe:'#1f1520'}},{n:'Fallen Star',m:10,x:['wings','halo'],line:'#ffb02e',aura:1,c:{coat:'#1a1030',trim:'#ffd23e',pants:'#241643',shirt:'#ffd23e',shoe:'#1a1030',sole:'#ffd23e',hair1:'#ff7a12',hair2:'#ffd23e',hair3:'#ffffff',wing:'#ff8a1f',wing2:'#ffe9a0'}},{n:'Hot Rod',f:'streak5',x:['shades','pipes'],c:{coat:'#c4281c',trim:'#e9e4f2',shirt:'#1d1426',pants:'#26202f',shoe:'#c4281c',sole:'#e9e4f2',hat:'#e9e4f2'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  rip:[{n:'Home Block',p:0},{n:'Deep Sea',p:350,c:{coat:'#1b2559',trim:'#19e0c0',hat:'#19e0c0',pants:'#10183d',hair1:'#c04bff',hair2:'#ff9df2'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',hat:'#e8a800',pants:'#c98a00',shoe:'#ffd23e'}},{n:'Neon Tide',m:3,line:'#22c8ff',c:{coat:'#10182b',trim:'#22c8ff',shirt:'#22c8ff',pants:'#10182b',shoe:'#1c2744',sole:'#22c8ff',hat:'#16203a',hair1:'#22c8ff',hair2:'#d8fbff'}},{n:'Shark Attack',m:6,x:['fin','teeth'],c:{coat:'#5f7488',trim:'#eef4f8',shirt:'#eef4f8',hat:'#5f7488',pants:'#33424f',shoe:'#eef4f8',sole:'#ff5f6d',hair1:'#7f95a8',hair2:'#dfe9f0'}},{n:'Deep King',m:10,x:['wings','halo'],line:'#6ff2ff',aura:1,c:{coat:'#071b3f',trim:'#6ff2ff',shirt:'#6ff2ff',hat:'#0c2a5e',pants:'#071b3f',shoe:'#0c2a5e',sole:'#6ff2ff',hair1:'#6ff2ff',hair2:'#ffffff',wing:'#1fa2ff',wing2:'#c9fbff'}},{n:'Fire Marshal',f:'hydrants',x:['tank'],c:{coat:'#e8392b',trim:'#ffe14a',shirt:'#ffe14a',hat:'#e8392b',pants:'#2a2330',shoe:'#2a2330',sole:'#ffe14a',hair1:'#ff9d5c',hair2:'#ffe2b8',tank:'#ffe14a'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  jolt:[{n:'Home Block',p:0},{n:'Pink Static',p:350,c:{hair1:'#ff3f9c',hair2:'#ffc1e3',coat:'#2a2140',trim:'#ff3f9c',glow:'#ff8ad0',shirt:'#f4e9ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',shirt:'#e8a800'}},{n:'Neon Grid',m:3,line:'#ffe14a',c:{coat:'#15121f',trim:'#ffe14a',shirt:'#231d33',pants:'#15121f',shoe:'#231d33',sole:'#ffe14a',hair1:'#ffe14a',hair2:'#ffffff',glow:'#ffe14a'}},{n:'Robo Volt',m:6,x:['antenna','core'],c:{skin:'#b9c4d6',coat:'#7d8aa3',trim:'#ff7a2f',shirt:'#3b4358',pants:'#4d5870',shoe:'#ff7a2f',sole:'#dfe6f2',hair1:'#5c6880',hair2:'#dfe6f2',glow:'#5ff4ff'}},{n:'Thunder God',m:10,x:['wings','halo'],line:'#fff27a',aura:1,c:{coat:'#2a1458',trim:'#fff27a',shirt:'#120a2b',pants:'#1d0f40',shoe:'#fff27a',sole:'#ffffff',hair1:'#fff27a',hair2:'#ffffff',glow:'#ffffff',wing:'#ffd90f',wing2:'#fffbd0'}},{n:'Overclock',f:'wins10',x:['cans','core'],c:{coat:'#19c37d',trim:'#0e1a16',shirt:'#0e1a16',pants:'#11241d',shoe:'#19c37d',sole:'#c9ffe6',hair1:'#0fae6c',hair2:'#a8ffd6',glow:'#7dffb8'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  slab:[{n:'Home Block',p:0},{n:'Obsidian',p:350,c:{rock:'#3a3348',glow:'#c05cff',coat:'#6b2ba8',trim:'#f0dcff',hat:'#f0dcff',pants:'#2b2438'}},{n:'Gold Rush',p:1200,c:{rock:'#e8b020',glow:'#fff6c0',coat:'#fff3d6',trim:'#e8a800',hat:'#e8a800',pants:'#8a5a00'}},{n:'Neon Rubble',m:3,line:'#b6ff3d',c:{coat:'#15171a',trim:'#b6ff3d',pants:'#15171a',shoe:'#23272c',sole:'#b6ff3d',rock:'#23272c',glow:'#b6ff3d',hat:'#23272c',shirt:'#23272c'}},{n:'Magma Golem',m:6,x:['spikes'],c:{skin:'#f0702a',coat:'#3a2022',trim:'#ff6a1f',pants:'#241518',shoe:'#3a2022',sole:'#ff6a1f',rock:'#3a2a2e',glow:'#ff7a1f',hat:'#3a2022',hair1:'#2a171b',iris:'#ffd23e',spike:'#ff6a1f'}},{n:'Mountain King',m:10,x:['wings','halo'],line:'#d6ff6a',aura:1,c:{coat:'#16351f',trim:'#ffd66b',pants:'#12261a',shoe:'#ffd66b',sole:'#16351f',rock:'#3f7a4f',glow:'#e3ff9a',hat:'#ffd66b',hair1:'#f3ead2',wing:'#8fc441',wing2:'#f0ffc4'}},{n:'Wrecking Crew',f:'crates',x:['cone'],c:{coat:'#ff7a1f',trim:'#eaff4a',pants:'#33415c',shoe:'#c98a3c',sole:'#2a1f18',rock:'#9a9aa5',glow:'#eaff4a',hat:'#ff7a1f'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  nix:[{n:'Home Block',p:0},{n:'Berry Frost',p:350,c:{coat:'#ff5f8f',coat2:'#ff8fb3',trim:'#ffe3ec',hat:'#a3204f',pants:'#4d1430',hair1:'#ffd9ec'}},{n:'Gold Rush',p:1200,c:{coat:'#ffd23e',coat2:'#ffe58a',trim:'#fff3d6',hat:'#fff3d6',pants:'#8a5a00',shoe:'#fff3d6'}},{n:'Neon Frost',m:3,line:'#8ff4ff',c:{coat:'#151a2c',coat2:'#1e2540',trim:'#8ff4ff',shirt:'#151a2c',pants:'#151a2c',shoe:'#1e2540',sole:'#8ff4ff',hat:'#1e2540',hair1:'#8ff4ff'}},{n:'Ice Royal',m:6,x:['crown','cape'],c:{coat:'#5a3fc0',coat2:'#7a5fe0',trim:'#ffe08a',shirt:'#3a2690',pants:'#3a2690',shoe:'#ffe08a',sole:'#fff',hat:'#5a3fc0',cape:'#4a2fb0',cape2:'#dff6ff',hair1:'#ffffff'}},{n:'Aurora',m:10,x:['wings','halo'],line:'#b8fff0',aura:1,c:{coat:'#0f2a45',coat2:'#1b4a63',trim:'#7dffd0',shirt:'#0f2a45',pants:'#0f2a45',shoe:'#c7a2ff',sole:'#ffffff',hat:'#1b4a63',hair1:'#c7a2ff',glow:'#7dffd0',wing:'#7dffd0',wing2:'#d9c2ff'}},{n:'Snow Day',f:'frozen',x:['scarf','muffs'],c:{coat:'#e8443a',coat2:'#c9302a',trim:'#2f8f5b',shirt:'#2f4a3a',pants:'#2f4a3a',shoe:'#f4efe6',sole:'#c98a3c',hat:'#2f8f5b',hair1:'#ffe9b8',scarf:'#ffffff',scarf2:'#2f8f5b'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  zeph:[{n:'Home Block',p:0},{n:'Night Wind',p:350,c:{coat:'#2c2752',coat2:'#3d3673',trim:'#b28bff',scarf:'#b28bff',scarf2:'#e4d6ff',glow:'#d9c2ff',pants:'#1f1b3d'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',scarf:'#e8a800',scarf2:'#ffd23e',pants:'#c98a00'}},{n:'Neon Gust',m:3,line:'#5affc8',c:{coat:'#131d1c',coat2:'#1d2c2a',trim:'#5affc8',shirt:'#0b1211',pants:'#131d1c',shoe:'#1d2c2a',sole:'#5affc8',scarf:'#5affc8',scarf2:'#d8fff2',glow:'#5affc8'}},{n:'Night Fox',m:6,x:['ears','brush'],c:{coat:'#e8712a',coat2:'#fff3e2',trim:'#3a2016',shirt:'#2a1810',pants:'#3a2016',shoe:'#3a2016',sole:'#ffd23e',scarf:'#fff3e2',scarf2:'#e8712a',glow:'#ffd23e'}},{n:'Sky Spirit',m:10,x:['wings','halo'],line:'#c9fff0',aura:1,c:{coat:'#e9fff8',coat2:'#b8f5e2',trim:'#ffd66b',shirt:'#12473c',pants:'#7fd9c0',shoe:'#e9fff8',sole:'#ffd66b',scarf:'#3fe0b0',scarf2:'#ffffff',glow:'#ffffff',wing:'#3fe0b0',wing2:'#eafff8'}},{n:'Rooftop Ronin',f:'dodges',x:['blades'],c:{coat:'#3a2230',coat2:'#54304a',trim:'#ff4d6d',shirt:'#180d14',pants:'#241420',shoe:'#3a2230',sole:'#ff4d6d',scarf:'#ff4d6d',scarf2:'#ff9fb0',glow:'#ff8a9c'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
};
// Gear gives small edges only. Everything here is earnable by playing.
export const GEAR = {
  runners:{ slot:'kicks', n:'Block Runners', p:300, d:'Move 4% faster', e:{spd:.04}, c:'#ff4d6d' },
  slides:{ slot:'kicks', n:'Slide Kings', p:550, d:'Dash recharges 12% faster', e:{dash:.12}, c:'#31c6ff' },
  moons:{ slot:'kicks', n:'Moon Soles', p:800, d:'Blackout hurts 20% less', e:{ring:.2}, c:'#c9a2ff' },
  iron:{ slot:'chain', n:'Iron Link', p:400, d:'5% more health', e:{hp:.05}, c:'#c7d0dc' },
  hot:{ slot:'chain', n:'Hot Link', p:650, d:'4% more damage', e:{dmg:.04}, c:'#ff7a2f' },
  surge:{ slot:'chain', n:'Surge Pendant', p:650, d:'Surge fills 8% faster', e:{surge:.08}, c:'#ffe14a' },
};
export const LVCOST = [150,300,500,800]; // level 1 to 5
export const LVSTEP = .025;              // +2.5% health and damage per level, 10% at most
export const PAY = [120,80,55,40,30,25,20,15]; // coins by finishing place
export const BOTN = ['Tagz','Mookie','Skrim','Juno','Dex','Bodega','Pogo','Lil Volt','Kicks','Marz','Ollie','Waffles','Smudge','Nova','Tofu','Rook','Bizzy','Pixel','Dunks','Echo'];

// ---------- things to grind ----------
export const MAST = [0,120,300,600,1000,1600,2400,3400,4600,6000]; // mastery points needed for levels 1 to 10, per fighter
export const RANKS = [ // street rep never goes down
  { n:'Rookie', at:0, c:'#cbb9ae' }, { n:'Local', at:100, c:'#8fc441', pay:100 }, { n:'Hustler', at:300, c:'#1fa2ff', pay:200 }, { n:'Block Star', at:700, c:'#b06bff', pay:300 },
  { n:'Headliner', at:1300, c:'#ff5f8f', pay:450 }, { n:'City Boss', at:2200, c:'#ff7a1f', pay:600 }, { n:'Legend', at:3500, c:'#ffd90f', pay:1000 } ];
// Ranked. Every tier has three divisions of 100 points, and Crown sits on top with no divisions.
// win = points by finishing place, sk = how good the bots are, edge = sharper bot reactions (never extra health or damage)
export const TIERS = [
  { n:'Chalk',  c:'#cbb9ae', sk:.15, edge:0,   pay:0,    win:[34,25,18,12,6,2,0,0] },
  { n:'Brick',  c:'#e2674a', sk:.35, edge:0,   pay:100,  win:[32,22,14,8,0,-6,-10,-14] },
  { n:'Steel',  c:'#8fa6c4', sk:.55, edge:0,   pay:200,  win:[30,20,12,3,-6,-12,-16,-20] },
  { n:'Chrome', c:'#5ff4ff', sk:.75, edge:.2,  pay:350,  win:[28,16,7,-2,-10,-16,-21,-25] },
  { n:'Neon',   c:'#ff5f8f', sk:.9,  edge:.5,  pay:600,  win:[22,8,-2,-12,-18,-24,-30,-35] },
  { n:'Prism',  c:'#b06bff', sk:1,   edge:.8,  pay:1000, win:[18,0,-12,-20,-26,-32,-38,-42] },
  { n:'Crown',  c:'#ffd90f', sk:1.1, edge:1,   pay:2500, win:[16,-4,-16,-24,-30,-36,-42,-46] } ];
export const TOP = 1800;                       // points where Crown starts
export const TRIAL = { games:5, wins:4, back:1720 }; // win 4 of 5 to earn Crown, or fall back to here
export const RKOPEN = 5;                       // matches to play before ranked opens
export const REP = [32,22,16,12,8,5,3,2];      // rep by finishing place, plus 2 for each KO
export const XP = [70,50,40,32,26,22,18,15];   // mastery points by finishing place, plus 10 for each KO
export const FEATS = {
  streak5:{ n:'On Fire', d:'Get 5 KOs in one match', k:'maxKos', to:5, id:'cinder' },
  hydrants:{ n:'Flood Warning', d:'Smash 25 hydrants', k:'hyd', to:25, id:'rip' },
  wins10:{ n:'Winner Winner', d:'Win 10 matches', k:'wins', to:10, id:'jolt' },
  crates:{ n:'Demolition', d:'Smash 100 speakers', k:'crates', to:100, id:'slab' },
  frozen:{ n:'Brain Freeze', d:'Freeze 75 rivals', k:'frozen', to:75, id:'nix' },
  dodges:{ n:'Untouchable', d:'Dodge 40 attacks with your dash', k:'dodges', to:40, id:'zeph' },
};
export const FUSEPAY = 500; // for discovering all 15 fusions
export const JOBS = [ // one from each group every day, the same for everyone
  [ { k:'games', to:3, d:'Play 3 matches', c:40 }, { k:'crates', to:4, d:'Smash 4 speakers', c:40 }, { k:'surge', to:3, d:'Use your surge 3 times', c:40 }, { k:'hyd', to:2, d:'Smash 2 hydrants', c:40 } ],
  [ { k:'kos', to:6, d:'Get 6 KOs', c:70 }, { k:'fus', to:6, d:'Set off 6 fusions', c:70 }, { k:'steals', to:5, d:'Steal 5 elements', c:70 }, { k:'dodges', to:3, d:'Dodge 3 attacks', c:70 } ],
  [ { k:'top3', to:3, d:'Finish in the top 3 three times', c:110 }, { k:'wins', to:1, d:'Win a match', c:110 }, { k:'dealt', to:9000, d:'Deal 9,000 damage', c:110 } ],
];
export const JOBALL = 80; // bonus for finishing all three

// one special rule a day, by day of the week (Sunday first), the same for everyone
export const TWISTS = [
  { k:'surge', n:'Surge Party', d:'Your surge fills five times faster' }, { k:'flood', n:'Flooded', d:'Puddles everywhere. Zap them, freeze them' }, { k:'quick', n:'Quick Charge', d:'Charged attacks power up twice as fast' },
  { k:'ice', n:'Black Ice', d:'The whole street is slippery' }, { k:'crates', n:'Block Party', d:'Smashed speakers and hydrants come back' }, { k:'fuse', n:'Fusion Fever', d:'Everyone starts with a stolen element' }, { k:'tiny', n:'Small Fry', d:'Everyone is tiny and very fast' } ];
export const TWISTPAY = 100; // first twist win each day
