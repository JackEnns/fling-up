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
export const FIGHTERS = {
  cinder:{ name:'Cinder', el:'fire', price:0, pow:1.42, hp:1000, spd:5.3, big:1, style:'throw',
    tag:'Lights up the block', light:'Flame Fan', heavy:'Fireball', surge:'Heatwave',
    desc:'Burns up close. Charge a fireball that leaves the street on fire.', range:7, cd:.55, bars:[3,4,3] },
  rip:{ name:'Rip', el:'water', price:0, pow:1.13, hp:1050, spd:5.2, big:1, style:'sweep',
    tag:'Too smooth to catch', light:'Splash Stream', heavy:'Wave Rider', surge:'Riptide',
    desc:'Steady stream from a distance. The big wave shoves everyone back.', range:8.5, cd:.62, bars:[3,3,4] },
  jolt:{ name:'Jolt', el:'volt', price:0, pow:0.8, hp:860, spd:5.7, big:.96, style:'point',
    tag:'Blink and you missed it', light:'Spark Shot', heavy:'Chain Zap', surge:'Thunderstrike',
    desc:'Fast, fragile and deadly. Charged zaps jump between enemies.', range:9.2, cd:.6, bars:[2,5,5] },
  slab:{ name:'Slab', el:'earth', price:500, pow:0.96, hp:1430, spd:4.7, big:1.18, style:'slam',
    tag:'Moves for nobody', light:'Rock Toss', heavy:'Street Breaker', surge:'Quake Drop',
    desc:'Huge and hard to stop. The charged slam leaves a wall behind.', range:6.4, cd:.78, bars:[5,4,2] },
  nix:{ name:'Nix', el:'ice', price:800, pow:1.22, hp:960, spd:5.2, big:1, style:'throw',
    tag:'Coldest on the corner', light:'Shard Flick', heavy:'Ice Lance', surge:'Cold Snap',
    desc:'Slows everything down. Lances go straight through a crowd.', range:9, cd:.6, bars:[3,4,4] },
  zeph:{ name:'Zeph', el:'wind', price:1200, pow:1.09, hp:900, spd:6.0, big:.98, style:'spin',
    tag:'Gone before you look', light:'Air Disc', heavy:'Gust Kick', surge:'Cyclone',
    desc:'Quickest feet in the city. Discs come back and hit twice.', range:7.2, cd:.66, bars:[2,3,5] },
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
// Outfits only change colours. They never change stats.
export const DRIPS = {
  cinder:[{n:'Home Block',p:0},{n:'Blue Flame',p:350,c:{hair1:'#1c3dff',hair2:'#23b4ff',hair3:'#d8fbff',coat:'#20264d',trim:'#29c5ff',pants:'#3b4a9c',glow:'#5fe3ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',shirt:'#5a2c00',hat:'#ffd23e'}}],
  rip:[{n:'Home Block',p:0},{n:'Deep Sea',p:350,c:{coat:'#1b2559',trim:'#19e0c0',hat:'#19e0c0',pants:'#10183d',hair1:'#c04bff',hair2:'#ff9df2'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',hat:'#e8a800',pants:'#c98a00',shoe:'#ffd23e'}}],
  jolt:[{n:'Home Block',p:0},{n:'Pink Static',p:350,c:{hair1:'#ff3f9c',hair2:'#ffc1e3',coat:'#2a2140',trim:'#ff3f9c',glow:'#ff8ad0',shirt:'#f4e9ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',shirt:'#e8a800'}}],
  slab:[{n:'Home Block',p:0},{n:'Obsidian',p:350,c:{rock:'#3a3348',glow:'#c05cff',coat:'#6b2ba8',trim:'#f0dcff',hat:'#f0dcff',pants:'#2b2438'}},{n:'Gold Rush',p:1200,c:{rock:'#e8b020',glow:'#fff6c0',coat:'#fff3d6',trim:'#e8a800',hat:'#e8a800',pants:'#8a5a00'}}],
  nix:[{n:'Home Block',p:0},{n:'Berry Frost',p:350,c:{coat:'#ff5f8f',coat2:'#ff8fb3',trim:'#ffe3ec',hat:'#a3204f',pants:'#4d1430',hair1:'#ffd9ec'}},{n:'Gold Rush',p:1200,c:{coat:'#ffd23e',coat2:'#ffe58a',trim:'#fff3d6',hat:'#fff3d6',pants:'#8a5a00',shoe:'#fff3d6'}}],
  zeph:[{n:'Home Block',p:0},{n:'Night Wind',p:350,c:{coat:'#2c2752',coat2:'#3d3673',trim:'#b28bff',scarf:'#b28bff',scarf2:'#e4d6ff',glow:'#d9c2ff',pants:'#1f1b3d'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',scarf:'#e8a800',scarf2:'#ffd23e',pants:'#c98a00'}}],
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
