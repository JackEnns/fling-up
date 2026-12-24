// STREET STATIC: all the numbers and names live here, so balance changes are easy.
export const EL = {
  fire:  { name:'Fire',      c:'#ff5a1f', c2:'#ffd23e', dark:'#8f1d0c' },
  water: { name:'Water',     c:'#1fa2ff', c2:'#9ff0ff', dark:'#0b4a94' },
  volt:  { name:'Lightning', c:'#ffd90f', c2:'#fffbd0', dark:'#7a4c00' },
  earth: { name:'Earth',     c:'#8fc441', c2:'#e3ff9a', dark:'#4b5a1c' },
  ice:   { name:'Ice',       c:'#8fe9ff', c2:'#ffffff', dark:'#3f7fb5' },
  wind:  { name:'Wind',      c:'#3fe0b0', c2:'#dcfff2', dark:'#0f7a62' },
  moon:  { name:'Moon',      c:'#9d8cff', c2:'#fff3c9', dark:'#2a1c6b' },
  sound: { name:'Sound',     c:'#ff4fae', c2:'#ffd0ea', dark:'#7a0f4c' },
  metal: { name:'Metal',     c:'#a9b8cc', c2:'#ffffff', dark:'#3b4a60' },
  toxic: { name:'Toxic',     c:'#3ddc4a', c2:'#d9ff6a', dark:'#12501c' },
  shadow:{ name:'Shadow',    c:'#e0284f', c2:'#ffb3c0', dark:'#3a0614' },
};
// 24x24 icon paths, used by both the HUD canvas and the menus
export const ICON = {
  fire:'M12 1c1 4 6 6 6 13a6 7 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 2-3 2-6 1-10z',
  water:'M12 1c4 6 7 9 7 14a7 7 0 0 1-14 0c0-5 3-8 7-14z',
  volt:'M14 1 4 14h6l-2 9L20 9h-7z',
  earth:'M8 3h8l5 7-3 10H6L3 10z',
  ice:'M12 0l4 7 7 1-5 5 2 8-8-3-8 3 2-8-5-5 7-1z',
  wind:'M2 8h12a3 3 0 1 0-3-3h-2a5 5 0 1 1 5 6H2zm0 5h17a4 4 0 1 1-4 5h3a1 1 0 1 0 1-2H2z',
  moon:'M14 1a11 11 0 1 0 9 15.500A10.500 10.500 0 0 1 14 1zM18 4l1.200 2.800L22 8l-2.800 1.200L18 12l-1.200-2.800L14 8l2.800-1.200z',
  sound:'M1.5 9h3v6h-3zM6 5h3v14h-3zM10.5 1.5h3v21.0h-3zM15 6h3v12h-3zM19.5 9.5h3v5.0h-3z',
  metal:'M7 2h10l6 10-6 10H7L1 12zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  toxic:'M8 1h8v3h-1v5l6 10a2.500 2.500 0 0 1-2 4H5a2.500 2.500 0 0 1-2-4l6-10V4H8zM10 14a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM14.500 17a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z',
  shadow:'M3 1c4 5 5 12 1 22 7-5 9-13 7-20 5 6 5 13 1 19 8-4 11-11 9-19-1 3-3 4-5 4-1-3-3-5-5-6-3-1-6-1-8 0z',
};
// dmg = most damage the tap, charged and Surge attacks do to one rival (from tools/damage.mjs), shown in the locker
export const FIGHTERS = {
  cinder:{ name:'Cinder', el:'fire', price:0, pow:1.47, duo:1.64, hp:1000, mass:0.98, spd:5.3, big:1, style:'throw',
    tag:'Lights up the block', light:'Flame Fan', heavy:'Fireball', surge:'Heatwave',
    desc:'Burns up close. Charge a fireball that leaves the street on fire.', range:7, cd:.55, dmg:[300,554,631], bars:[3,4,3] },
  rip:{ name:'Rip', el:'water', price:0, pow:1.17, duo:1.16, hp:1050, mass:1, spd:5.2, big:1, style:'sweep',
    tag:'Too smooth to catch', light:'Splash Stream', heavy:'Wave Rider', surge:'Riptide',
    desc:'Steady stream from a distance. The big wave shoves everyone back.', range:8.5, cd:.62, dmg:[225,240,316], bars:[3,3,4] },
  jolt:{ name:'Jolt', el:'volt', price:0, pow:0.8, duo:0.65, hp:860, mass:0.8, spd:5.7, big:.96, style:'point',
    tag:'Blink and you missed it', light:'Spark Shot', heavy:'Chain Zap', surge:'Thunderstrike',
    desc:'Fast, fragile and deadly. Charged zaps jump between enemies.', range:9.2, cd:.6, dmg:[80,152,212], bars:[2,5,5] },
  slab:{ name:'Slab', el:'earth', price:1500, pow:0.96, duo:1.03, hp:1430, mass:1.5, spd:4.7, big:1.18, style:'slam',
    tag:'Moves for nobody', light:'Rock Toss', heavy:'Street Breaker', surge:'Quake Drop',
    desc:'Huge and hard to stop. The charged slam leaves a wall behind.', range:6.4, cd:.78, dmg:[165,226,293], bars:[5,4,2] },
  nix:{ name:'Nix', el:'ice', price:3500, pow:1.2, duo:1.22, hp:960, mass:0.95, spd:5.2, big:1, style:'throw',
    tag:'Coldest on the corner', light:'Shard Flick', heavy:'Ice Lance', surge:'Cold Snap',
    desc:'Slows everything down. Lances go straight through a crowd.', range:9, cd:.6, dmg:[198,258,292], bars:[3,4,4] },
  zeph:{ name:'Zeph', el:'wind', price:7000, pow:1.13, duo:1.17, hp:900, mass:0.78, spd:6.0, big:.98, style:'spin',
    tag:'Gone before you look', light:'Air Disc', heavy:'Gust Kick', surge:'Cyclone',
    desc:'Quickest feet in the city. Discs come back and hit twice.', range:7.2, cd:.66, dmg:[221,209,550], bars:[2,3,5] },
  reverb:{ name:'Reverb', el:'sound', price:0, goal:{k:'wins',of:25,t:'Win 25 matches'}, pow:1.36, duo:1.33, hp:1000, mass:1.02, spd:5.2, big:1, style:'slam',
    tag:'You feel it before you hear it', light:'Sound Wave', heavy:'Speaker Drop', surge:'Bass Drop',
    desc:'Sound goes straight through walls. The charged attack drops a speaker that keeps blasting.', range:7, cd:.62, dmg:[147,685,479], bars:[3,3,3] },
  rivet:{ name:'Rivet', el:'metal', price:0, goal:{k:'kos',of:150,t:'Get 150 KOs'}, pow:0.97, duo:0.92, hp:1280, mass:1.34, spd:4.8, big:1.1, style:'point',
    tag:'Built, not born', light:'Nail Gun', heavy:'Magnet Hook', surge:'Iron Clad',
    desc:'Hooks rivals and drags them in close. Surge turns to solid iron and bounces shots back.', range:7.8, cd:.66, dmg:[134,131,146], bars:[4,3,2] },
  ooze:{ name:'Ooze', el:'toxic', price:0, goal:{k:'rep',of:1300,t:'Reach the rank Headliner'}, pow:1.26, duo:1.5, hp:1120, mass:1.14, spd:5, big:1.04, style:'throw',
    tag:'Leaves a mark', light:'Slime Shot', heavy:'Gas Can', surge:'Toxic Trail',
    desc:'Every hit keeps hurting after it lands. Surge leaves acid everywhere you run.', range:7.6, cd:.7, dmg:[212,716,323], bars:[4,3,3] },
  murk:{ name:'Murk', el:'shadow', price:0, goal:{k:'rank',of:600,t:'Reach Steel in ranked'}, pow:0.89, duo:0.93, hp:900, mass:0.84, spd:5.8, big:.98, style:'sweep', far:8,
    tag:'Check behind you', light:'Claws', heavy:'Backdoor', surge:'Shadow Crew',
    desc:'Up close only. Sinks into the ground and comes out behind you. Surge hides you and sends shadows hunting.', range:3.3, cd:.5, dmg:[105,209,525], bars:[2,4,4] },
  // the final prize: he can't be bought, only earned (see PHASES)
  phase:{ name:'Phase', el:'moon', price:0, moon:1, pow:1.33, duo:1.4, hp:980, mass:0.98, spd:5.3, big:1.02, style:'cast',
    tag:'Only comes out at night', light:'Twin Crescents', heavy:'Moon Swap', surge:'Eclipse',
    desc:'Crescents curve around cover. The charged moon trades places with whoever it hits.', range:8.4, cd:.68, dmg:[223,313,367], bars:[3,3,3] },
};
export const ORDER = Object.keys(FIGHTERS);
export const CORE = ORDER.filter(k=>!FIGHTERS[k].moon&&!FIGHTERS[k].goal); // the first six
export const CREW = ORDER.filter(k=>!FIGHTERS[k].moon); // everyone but Phase
// The four moon phases that unlock him. Progress comes from moon() in meta.js
export const PHASES = [ { d:'Unlock the other 10 fighters' }, { d:'Discover all 15 fusions' }, { d:'Get 6 fighters to mastery 5', m:5 }, { d:'Reach Chrome in ranked', t:3 } ];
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
// the ones the newer elements bring: a bonus page, never needed for the 15
export const MORE = {
  'fire+moon':{ n:'Blood Moon', d:'Burns them and heals you' },
  'moon+water':{ n:'High Tide', d:'Pulls everyone in, then crashes out' },
  'moon+volt':{ n:'Satellite Strike', d:'One huge bolt from orbit' },
  'earth+moon':{ n:'Meteor Shower', d:'Rocks rain from the sky' },
  'ice+moon':{ n:'Moonfrost', d:'Freezes, then shatters' },
  'moon+wind':{ n:'Zero Gravity', d:'Everyone floats, nobody fights back' },
  'fire+sound':{ n:'Fire Track', d:'Three burning beats' },
  'sound+water':{ n:'Sonar', d:'Waves that keep pushing' },
  'sound+volt':{ n:'Amp Blowout', d:'Three shocking beats' },
  'earth+sound':{ n:'Subwoofer', d:'The street jumps three times' },
  'ice+sound':{ n:'Cold Cut', d:'Freezing beats' },
  'sound+wind':{ n:'Shockwave', d:'Blows everyone back, three times' },
  'moon+sound':{ n:'Moonbeat', d:'Beats that lift them up' },
  'fire+shadow':{ n:'Black Flame', d:'Burning slashes from nowhere' },
  'shadow+water':{ n:'Ink Splash', d:'Slashes that soak' },
  'shadow+volt':{ n:'Blackout Strike', d:'Stunning slashes' },
  'earth+shadow':{ n:'Sinkhole', d:'Heavy hits from below' },
  'ice+shadow':{ n:'Black Frost', d:'Freezing slashes' },
  'shadow+wind':{ n:'Ghost Wind', d:'Slashes that throw them' },
  'moon+shadow':{ n:'New Moon', d:'Slashed, then lifted' },
  'fire+metal':{ n:'Molten Shrapnel', d:'Burning metal everywhere' },
  'metal+water':{ n:'Rust Rain', d:'Soaked in scrap' },
  'metal+volt':{ n:'Live Wire', d:'Electric nails' },
  'earth+metal':{ n:'Scrap Quake', d:'Rocks and bolts' },
  'ice+metal':{ n:'Frozen Nails', d:'Freezing shrapnel' },
  'metal+wind':{ n:'Razor Wind', d:'Blades that blow them back' },
  'metal+moon':{ n:'Falling Satellite', d:'Scrap from orbit' },
  'fire+toxic':{ n:'Gas Leak', d:'Boom, then acid' },
  'toxic+water':{ n:'Acid Rain', d:'A flood of acid' },
  'toxic+volt':{ n:'Battery Acid', d:'Stuns, then melts' },
  'earth+toxic':{ n:'Sludge Pit', d:'Heavy, sticky, awful' },
  'ice+toxic':{ n:'Toxic Slush', d:'Frozen in acid' },
  'toxic+wind':{ n:'Smog', d:'Thrown out of the cloud' },
  'moon+toxic':{ n:'Alien Goo', d:'Floating over acid' },
  'shadow+sound':{ n:'Dead Air', d:'Three silent hits' },
  'metal+sound':{ n:'Heavy Metal', d:'Three crushing beats' },
  'sound+toxic':{ n:'Noise Pollution', d:'Poisonous beats' },
  'metal+shadow':{ n:'Dark Blades', d:'Metal from the shadows' },
  'shadow+toxic':{ n:'Nightshade', d:'Poisoned slashes' },
  'metal+toxic':{ n:'Corrosion', d:'Shrapnel that melts' },
};
export const ALLF = {...FUSE,...MORE};
export const fuseKey = (a,b)=>[a,b].sort().join('+');
export const fuseName = (a,b)=> a===b ? 'Double '+EL[a].name : ALLF[fuseKey(a,b)].n;
// Outfits only change looks, never stats. p = price in coins, m = mastery level, f = feat, r = rank.
// x = extras (horns, wings...), line = outline colour, aura = trailing particles.
const CHAMP={n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#8a5a00',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',steel:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}};
export const DRIPS = {
  reverb:[{n:'Home Block',p:0},{n:'Lo-Fi',p:350,c:{coat:'#7d5fb8',coat2:'#5a4290',trim:'#ffd9a0',pants:'#3d2f63',hat:'#ffd9a0',glow:'#ffd9a0',hair1:'#3d2f63'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',sole:'#fff3d6',shirt:'#5a2c00',hat:'#e8a800',steel:'#ffd23e'}},{n:'Neon Beat',m:3,line:'#ff3fa4',c:{coat:'#14121c',coat2:'#201c2c',trim:'#ff3fa4',pants:'#14121c',shoe:'#201c2c',sole:'#ff3fa4',shirt:'#0d0b14',hat:'#201c2c',glow:'#ff3fa4',steel:'#2c2839'}},{n:'Party Bunny',m:6,x:['ears','brush'],c:{coat:'#ffb7d9',coat2:'#ffffff',trim:'#ff5f9c',pants:'#ff8fc0',shoe:'#ffffff',hat:'#ff5f9c',glow:'#fff',hair1:'#ffe3f0'}},{n:'Rave Angel',m:10,x:['wings','halo'],line:'#ff9ed6',aura:1,c:{coat:'#3a0f3f',coat2:'#5a1a5e',trim:'#ff9ed6',pants:'#2a0a2e',shoe:'#ff9ed6',sole:'#fff',shirt:'#22082a',hat:'#ff9ed6',glow:'#fff',wing:'#ff3fa4',wing2:'#ffd0ea'}},{n:'Main Stage',f:'amps',x:['core'],c:{coat:'#1d1426',coat2:'#ff3fa4',trim:'#5ff4ff',pants:'#1d1426',shoe:'#5ff4ff',hat:'#5ff4ff',glow:'#5ff4ff',shirt:'#3a1d4a'}},CHAMP],
  rivet:[{n:'Home Block',p:0},{n:'Blue Steel',p:350,c:{coat:'#1f3f7a',coat2:'#16305e',trim:'#9fd0ff',pants:'#14233f',steel:'#6f9fd8',glow:'#9fd0ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',sole:'#fff3d6',shirt:'#5a2c00',hat:'#e8a800',steel:'#ffd23e'}},{n:'Neon Weld',m:3,line:'#ff8a3d',c:{coat:'#14121c',coat2:'#201c2c',trim:'#ff8a3d',pants:'#14121c',shoe:'#201c2c',sole:'#ff8a3d',shirt:'#0d0b14',hat:'#201c2c',glow:'#ff8a3d',steel:'#2c2839'}},{n:'Samurai',m:6,x:['horns','blades'],c:{coat:'#9c1f2e',coat2:'#5f0f1c',trim:'#ffc53d',pants:'#2a1016',steel:'#3a3344',shoe:'#2a1016',sole:'#ffc53d',glow:'#ffc53d'}},{n:'Silver Saint',m:10,x:['wings','halo'],line:'#dfe9ff',aura:1,c:{coat:'#e9eefb',coat2:'#c2cde4',trim:'#ffd66b',pants:'#8fa0c0',steel:'#ffffff',shoe:'#ffd66b',sole:'#fff',glow:'#7fe0ff',wing:'#c7d6f0',wing2:'#ffffff'}},{n:'Scrapyard',f:'hooks',x:['pipes'],c:{coat:'#8a4a22',coat2:'#5f3216',trim:'#ffb347',pants:'#3b2a20',steel:'#b07a4a',glow:'#ffb347',hat:'#8a4a22'}},CHAMP],
  ooze:[{n:'Home Block',p:0},{n:'Grape Goo',p:350,c:{coat:'#4a2a7a',coat2:'#36205c',trim:'#d18aff',skin:'#b06bff',glow:'#e6b8ff',pants:'#2a1846',sole:'#d18aff',hair1:'#b06bff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',sole:'#fff3d6',shirt:'#5a2c00',hat:'#e8a800',steel:'#ffd23e'}},{n:'Neon Slime',m:3,line:'#5bff4a',c:{coat:'#14121c',coat2:'#201c2c',trim:'#5bff4a',pants:'#14121c',shoe:'#201c2c',sole:'#5bff4a',shirt:'#0d0b14',hat:'#201c2c',glow:'#5bff4a',steel:'#2c2839'}},{n:'Swamp Thing',m:6,x:['horns','tail'],c:{coat:'#3f4a26',coat2:'#2c3519',trim:'#a8c23a',skin:'#6f8f3a',pants:'#2a2f18',shoe:'#5a4a2a',sole:'#a8c23a',glow:'#e3ff6a',hair1:'#4a6a22'}},{n:'Radioactive',m:10,x:['wings','halo'],line:'#d9ff6a',aura:1,c:{coat:'#10261a',coat2:'#1a3a26',trim:'#d9ff6a',skin:'#7dff6a',pants:'#0c1c12',shoe:'#1a3a26',sole:'#d9ff6a',shirt:'#08140c',glow:'#f4ffc0',hair1:'#d9ff6a',wing:'#3ddc4a',wing2:'#e9ffb0'}},{n:'Biohazard',f:'slimed',x:['tank'],c:{coat:'#ffd23e',coat2:'#e0a800',trim:'#1d1426',pants:'#3a3344',shirt:'#1d1426',shoe:'#1d1426',sole:'#ffd23e',tank:'#3ddc4a',hat:'#1d1426'}},CHAMP],
  murk:[{n:'Home Block',p:0},{n:'Ghosted',p:350,c:{coat:'#e6e3f0',coat2:'#bdb8d1',trim:'#6a5f8c',pants:'#8a83a6',shoe:'#e6e3f0',sole:'#6a5f8c',scarf:'#6a5f8c',scarf2:'#a79dc7',glow:'#7fe9ff',shirt:'#2a2538'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',sole:'#fff3d6',shirt:'#5a2c00',hat:'#e8a800',steel:'#ffd23e'}},{n:'Neon Shade',m:3,line:'#ff2f5f',c:{coat:'#14121c',coat2:'#201c2c',trim:'#ff2f5f',pants:'#14121c',shoe:'#201c2c',sole:'#ff2f5f',shirt:'#0d0b14',hat:'#201c2c',glow:'#ff2f5f',steel:'#2c2839'}},{n:'Oni',m:6,x:['horns','blades'],c:{coat:'#1c1622',coat2:'#33263a',trim:'#ff7a2f',pants:'#241a2c',shoe:'#1c1622',sole:'#ff7a2f',scarf:'#ff7a2f',scarf2:'#ffc23e',glow:'#ffc23e',skin:'#8f1d2c'}},{n:'Fallen Knight',m:10,x:['wings','halo'],line:'#ff5f7d',aura:1,c:{coat:'#120a14',coat2:'#2a1220',trim:'#ff5f7d',pants:'#0e0810',shoe:'#2a1220',sole:'#ff5f7d',scarf:'#8f1230',scarf2:'#ff5f7d',glow:'#ffffff',shirt:'#0a0508',wing:'#5a0a20',wing2:'#ff5f7d'}},{n:'Cat Burglar',f:'sneaks',x:['ears'],c:{coat:'#2b2f3a',coat2:'#444a59',trim:'#ffd23e',pants:'#1c1f27',shoe:'#444a59',sole:'#ffd23e',scarf:'#ffd23e',scarf2:'#fff0a8',glow:'#ffd23e'}},CHAMP],
  cinder:[{n:'Home Block',p:0},{n:'Blue Flame',p:350,c:{hair1:'#1c3dff',hair2:'#23b4ff',hair3:'#d8fbff',coat:'#20264d',trim:'#29c5ff',pants:'#3b4a9c',glow:'#5fe3ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',shirt:'#5a2c00',hat:'#ffd23e'}},{n:'Neon Ember',m:3,line:'#ff5a1f',c:{coat:'#17121f',pants:'#17121f',shirt:'#2b2036',trim:'#ff7a2f',shoe:'#2b2036',sole:'#ff5a1f',hat:'#ff7a2f'}},{n:'Street Demon',m:6,x:['horns','tail'],c:{skin:'#c8382e',coat:'#3a0f1c',trim:'#ffc23e',pants:'#1f1520',hair1:'#5a0d5e',hair2:'#c81f6a',hair3:'#ff8a5a',iris:'#ffe04a',shirt:'#14101a',sole:'#ffc23e',shoe:'#1f1520'}},{n:'Fallen Star',m:10,x:['wings','halo'],line:'#ffb02e',aura:1,c:{coat:'#1a1030',trim:'#ffd23e',pants:'#241643',shirt:'#ffd23e',shoe:'#1a1030',sole:'#ffd23e',hair1:'#ff7a12',hair2:'#ffd23e',hair3:'#ffffff',wing:'#ff8a1f',wing2:'#ffe9a0'}},{n:'Hot Rod',f:'streak5',x:['shades','pipes'],c:{coat:'#c4281c',trim:'#e9e4f2',shirt:'#1d1426',pants:'#26202f',shoe:'#c4281c',sole:'#e9e4f2',hat:'#e9e4f2'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  rip:[{n:'Home Block',p:0},{n:'Deep Sea',p:350,c:{coat:'#1b2559',trim:'#19e0c0',hat:'#19e0c0',pants:'#10183d',hair1:'#c04bff',hair2:'#ff9df2'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',hat:'#e8a800',pants:'#c98a00',shoe:'#ffd23e'}},{n:'Neon Tide',m:3,line:'#22c8ff',c:{coat:'#10182b',trim:'#22c8ff',shirt:'#22c8ff',pants:'#10182b',shoe:'#1c2744',sole:'#22c8ff',hat:'#16203a',hair1:'#22c8ff',hair2:'#d8fbff'}},{n:'Shark Attack',m:6,x:['fin','teeth'],c:{coat:'#5f7488',trim:'#eef4f8',shirt:'#eef4f8',hat:'#5f7488',pants:'#33424f',shoe:'#eef4f8',sole:'#ff5f6d',hair1:'#7f95a8',hair2:'#dfe9f0'}},{n:'Deep King',m:10,x:['wings','halo'],line:'#6ff2ff',aura:1,c:{coat:'#071b3f',trim:'#6ff2ff',shirt:'#6ff2ff',hat:'#0c2a5e',pants:'#071b3f',shoe:'#0c2a5e',sole:'#6ff2ff',hair1:'#6ff2ff',hair2:'#ffffff',wing:'#1fa2ff',wing2:'#c9fbff'}},{n:'Fire Marshal',f:'hydrants',x:['tank'],c:{coat:'#e8392b',trim:'#ffe14a',shirt:'#ffe14a',hat:'#e8392b',pants:'#2a2330',shoe:'#2a2330',sole:'#ffe14a',hair1:'#ff9d5c',hair2:'#ffe2b8',tank:'#ffe14a'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  jolt:[{n:'Home Block',p:0},{n:'Pink Static',p:350,c:{hair1:'#ff3f9c',hair2:'#ffc1e3',coat:'#2a2140',trim:'#ff3f9c',glow:'#ff8ad0',shirt:'#f4e9ff'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',trim:'#e8a800',pants:'#c98a00',shoe:'#ffd23e',shirt:'#e8a800'}},{n:'Neon Grid',m:3,line:'#ffe14a',c:{coat:'#15121f',trim:'#ffe14a',shirt:'#231d33',pants:'#15121f',shoe:'#231d33',sole:'#ffe14a',hair1:'#ffe14a',hair2:'#ffffff',glow:'#ffe14a'}},{n:'Robo Volt',m:6,x:['antenna','core'],c:{skin:'#b9c4d6',coat:'#7d8aa3',trim:'#ff7a2f',shirt:'#3b4358',pants:'#4d5870',shoe:'#ff7a2f',sole:'#dfe6f2',hair1:'#5c6880',hair2:'#dfe6f2',glow:'#5ff4ff'}},{n:'Thunder God',m:10,x:['wings','halo'],line:'#fff27a',aura:1,c:{coat:'#2a1458',trim:'#fff27a',shirt:'#120a2b',pants:'#1d0f40',shoe:'#fff27a',sole:'#ffffff',hair1:'#fff27a',hair2:'#ffffff',glow:'#ffffff',wing:'#ffd90f',wing2:'#fffbd0'}},{n:'Overclock',f:'wins10',x:['cans','core'],c:{coat:'#19c37d',trim:'#0e1a16',shirt:'#0e1a16',pants:'#11241d',shoe:'#19c37d',sole:'#c9ffe6',hair1:'#0fae6c',hair2:'#a8ffd6',glow:'#7dffb8'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  slab:[{n:'Home Block',p:0},{n:'Obsidian',p:350,c:{rock:'#3a3348',glow:'#c05cff',coat:'#6b2ba8',trim:'#f0dcff',hat:'#f0dcff',pants:'#2b2438'}},{n:'Gold Rush',p:1200,c:{rock:'#e8b020',glow:'#fff6c0',coat:'#fff3d6',trim:'#e8a800',hat:'#e8a800',pants:'#8a5a00'}},{n:'Neon Rubble',m:3,line:'#b6ff3d',c:{coat:'#15171a',trim:'#b6ff3d',pants:'#15171a',shoe:'#23272c',sole:'#b6ff3d',rock:'#23272c',glow:'#b6ff3d',hat:'#23272c',shirt:'#23272c'}},{n:'Magma Golem',m:6,x:['spikes'],c:{skin:'#f0702a',coat:'#3a2022',trim:'#ff6a1f',pants:'#241518',shoe:'#3a2022',sole:'#ff6a1f',rock:'#3a2a2e',glow:'#ff7a1f',hat:'#3a2022',hair1:'#2a171b',iris:'#ffd23e',spike:'#ff6a1f'}},{n:'Mountain King',m:10,x:['wings','halo'],line:'#d6ff6a',aura:1,c:{coat:'#16351f',trim:'#ffd66b',pants:'#12261a',shoe:'#ffd66b',sole:'#16351f',rock:'#3f7a4f',glow:'#e3ff9a',hat:'#ffd66b',hair1:'#f3ead2',wing:'#8fc441',wing2:'#f0ffc4'}},{n:'Wrecking Crew',f:'crates',x:['cone'],c:{coat:'#ff7a1f',trim:'#eaff4a',pants:'#33415c',shoe:'#c98a3c',sole:'#2a1f18',rock:'#9a9aa5',glow:'#eaff4a',hat:'#ff7a1f'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  nix:[{n:'Home Block',p:0},{n:'Berry Frost',p:350,c:{coat:'#ff5f8f',coat2:'#ff8fb3',trim:'#ffe3ec',hat:'#a3204f',pants:'#4d1430',hair1:'#ffd9ec'}},{n:'Gold Rush',p:1200,c:{coat:'#ffd23e',coat2:'#ffe58a',trim:'#fff3d6',hat:'#fff3d6',pants:'#8a5a00',shoe:'#fff3d6'}},{n:'Neon Frost',m:3,line:'#8ff4ff',c:{coat:'#151a2c',coat2:'#1e2540',trim:'#8ff4ff',shirt:'#151a2c',pants:'#151a2c',shoe:'#1e2540',sole:'#8ff4ff',hat:'#1e2540',hair1:'#8ff4ff'}},{n:'Ice Royal',m:6,x:['crown','cape'],c:{coat:'#5a3fc0',coat2:'#7a5fe0',trim:'#ffe08a',shirt:'#3a2690',pants:'#3a2690',shoe:'#ffe08a',sole:'#fff',hat:'#5a3fc0',cape:'#4a2fb0',cape2:'#dff6ff',hair1:'#ffffff'}},{n:'Aurora',m:10,x:['wings','halo'],line:'#b8fff0',aura:1,c:{coat:'#0f2a45',coat2:'#1b4a63',trim:'#7dffd0',shirt:'#0f2a45',pants:'#0f2a45',shoe:'#c7a2ff',sole:'#ffffff',hat:'#1b4a63',hair1:'#c7a2ff',glow:'#7dffd0',wing:'#7dffd0',wing2:'#d9c2ff'}},{n:'Snow Day',f:'frozen',x:['scarf','muffs'],c:{coat:'#e8443a',coat2:'#c9302a',trim:'#2f8f5b',shirt:'#2f4a3a',pants:'#2f4a3a',shoe:'#f4efe6',sole:'#c98a3c',hat:'#2f8f5b',hair1:'#ffe9b8',scarf:'#ffffff',scarf2:'#2f8f5b'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  zeph:[{n:'Home Block',p:0},{n:'Night Wind',p:350,c:{coat:'#2c2752',coat2:'#3d3673',trim:'#b28bff',scarf:'#b28bff',scarf2:'#e4d6ff',glow:'#d9c2ff',pants:'#1f1b3d'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',scarf:'#e8a800',scarf2:'#ffd23e',pants:'#c98a00'}},{n:'Neon Gust',m:3,line:'#5affc8',c:{coat:'#131d1c',coat2:'#1d2c2a',trim:'#5affc8',shirt:'#0b1211',pants:'#131d1c',shoe:'#1d2c2a',sole:'#5affc8',scarf:'#5affc8',scarf2:'#d8fff2',glow:'#5affc8'}},{n:'Night Fox',m:6,x:['ears','brush'],c:{coat:'#e8712a',coat2:'#fff3e2',trim:'#3a2016',shirt:'#2a1810',pants:'#3a2016',shoe:'#3a2016',sole:'#ffd23e',scarf:'#fff3e2',scarf2:'#e8712a',glow:'#ffd23e'}},{n:'Sky Spirit',m:10,x:['wings','halo'],line:'#c9fff0',aura:1,c:{coat:'#e9fff8',coat2:'#b8f5e2',trim:'#ffd66b',shirt:'#12473c',pants:'#7fd9c0',shoe:'#e9fff8',sole:'#ffd66b',scarf:'#3fe0b0',scarf2:'#ffffff',glow:'#ffffff',wing:'#3fe0b0',wing2:'#eafff8'}},{n:'Rooftop Ronin',f:'dodges',x:['blades'],c:{coat:'#3a2230',coat2:'#54304a',trim:'#ff4d6d',shirt:'#180d14',pants:'#241420',shoe:'#3a2230',sole:'#ff4d6d',scarf:'#ff4d6d',scarf2:'#ff9fb0',glow:'#ff8a9c'}},{n:'Champion',r:6,x:['crown','cape'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#ffc53d',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',hat:'#ffc53d',rock:'#ffd66b',scarf:'#ffc53d',scarf2:'#fff3c4',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8'}}],
  phase:[{n:'Night Shift',p:0},{n:'Harvest',p:350,c:{coat:'#4a1f1a',coat2:'#6b2d22',trim:'#ffa03a',cape:'#3a1614',cape2:'#ff8a2a',moon:'#ffb347',glow:'#ffd08a',pants:'#2a1512',sole:'#ff8a2a',shirt:'#24100e',iris:'#ff7a1f'}},{n:'Gold Rush',p:1200,c:{coat:'#fff3d6',coat2:'#ffe9b0',trim:'#e8a800',cape:'#c98a00',cape2:'#fff3d6',moon:'#ffd23e',pants:'#8a5a00',shoe:'#ffd23e',sole:'#fff3d6',shirt:'#5a2c00'}},{n:'Neon Orbit',m:3,line:'#a58bff',c:{coat:'#14111f',coat2:'#1e1930',trim:'#a58bff',cape:'#14111f',cape2:'#a58bff',moon:'#c9b8ff',glow:'#a58bff',pants:'#14111f',shoe:'#1e1930',sole:'#a58bff',shirt:'#0c0a14'}},{n:'Night Owl',m:6,x:['ears','shades'],c:{coat:'#5a4636',coat2:'#c9b08a',trim:'#ffc23e',cape:'#3f3026',cape2:'#c9b08a',moon:'#ffe9a0',glow:'#ffc23e',pants:'#33261e',shoe:'#c9b08a',sole:'#ffc23e',shirt:'#241a14'}},{n:'Blood Moon',m:10,x:['wings','halo'],line:'#ff4d6d',aura:1,c:{coat:'#1c0710',coat2:'#3a0d1c',trim:'#ff4d6d',cape:'#1c0710',cape2:'#d11f45',moon:'#ff4d6d',glow:'#ff9fb0',pants:'#16060c',shoe:'#3a0d1c',sole:'#ff4d6d',shirt:'#0f0408',iris:'#ff4d6d',wing:'#d11f45',wing2:'#ffb3c2'}},{n:'Astronaut',f:'swaps',x:['tank','core'],c:{coat:'#f2f4fa',coat2:'#cfd6e6',trim:'#ff7a2f',cape:'#cfd6e6',cape2:'#31c6ff',moon:'#dfe6f2',glow:'#5ff4ff',pants:'#dfe4ef',shoe:'#f2f4fa',sole:'#ff7a2f',shirt:'#3b4358',tank:'#aeb8cc'}},{n:'Champion',r:6,x:['crown'],line:'#8a5a00',aura:2,c:{coat:'#fffaf0',coat2:'#ffeec4',trim:'#ffc53d',shirt:'#8a5a00',pants:'#f1e3c4',shoe:'#ffc53d',sole:'#fffaf0',cape:'#c4281c',cape2:'#ffc53d',glow:'#fff3a8',moon:'#ffd23e',skin:'#3a2208'}}],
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
export const BOTN = ['Tagz','Mookie','Skrim','Juno','Dex','Bodega','Pogo','Lil Volt','Kicks','Marz','Ollie','Waffles','Smudge','Nova','Tofu','Rook','Bizzy','Pixel','Dunks','Turbo'];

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
  { n:'Prism',  c:'#b06bff', sk:1,   edge:.8,  pay:1000, win:[16,-2,-14,-22,-28,-34,-40,-44] },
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
  swaps:{ n:'One Small Step', d:'Trade places with 60 rivals as Phase', k:'swaps', to:60, id:'phase' },
  amps:{ n:'Sold Out Show', d:'Drop 60 speakers as Reverb', k:'amps', to:60, id:'reverb' },
  hooks:{ n:'Caught One', d:'Hook 60 rivals as Rivet', k:'hooks', to:60, id:'rivet' },
  slimed:{ n:'Slime Time', d:'Poison 150 rivals as Ooze', k:'slimed', to:150, id:'ooze' },
  sneaks:{ n:'Never Saw It', d:'Land 60 Backdoors as Murk', k:'sneaks', to:60, id:'murk' },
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
