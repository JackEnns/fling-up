// Everyday things. name | typical grams | shape | colours. Then every object in the game is sorted into five weight classes.
Object.assign(SHAPE,{
 ball:[56,(a,b)=>{E(0,-28,29,28,a);L('M-23 -44Q0 -26 -21 -11M23 -44Q0 -26 21 -11',4,b)}],
 bat:[22,(a,b)=>{D('M-50 -13L0 -17Q44 -22 48 -10Q44 1 0 -3L-50 -7Z',a);R(-52,-16,26,12,4,b)}],
 hammer:[40,(a,b)=>{R(-48,-15,80,10,4,b);R(22,-40,18,40,4,a);R(17,-40,28,12,4,a)}],
 bulb:[60,(a,b)=>{R(-10,-20,20,20,4,b);E(0,-38,22,22,a)}],
 phone:[72,(a,b)=>{R(-19,-72,38,72,6,a);R(-15,-64,30,52,2,b)}],
 book:[30,(a,b)=>{R(-40,-26,78,20,1,'#fff6e0');R(-44,-30,88,7,3,a);R(-44,-7,88,7,3,a);R(-44,-30,9,30,3,b)}],
 cube:[56,(a,b)=>{R(-28,-56,56,56,5,INK);[a,b,'#ffd23f','#fff','#43b85a',a,b,'#ff7a3c','#fff'].forEach((c,i)=>R(-25+i%3*17,-53+(i/3|0)*17,15,15,2,c))}],
 pot:[46,(a,b)=>{R(-34,-34,68,34,8,a);R(-38,-40,76,8,4,b);E(0,-44,7,5,INK);R(30,-28,20,7,3,INK)}],
 weight:[40,(a,b)=>{R(-22,-24,44,8,3,b);R(-46,-40,18,40,4,a);R(28,-40,18,40,4,a)}],
 shoe:[42,(a,b)=>{D('M-44 -8V-38H-16Q-10 -24 16 -20Q42 -16 44 -8Z',a);R(-46,-10,92,10,5,b);L('M-10 -30L-2 -36M0 -24L8 -30',4,b)}],
 bucket:[56,(a,b)=>{D('M-32 -52H32L24 0H-24Z',a);R(-35,-56,70,9,4,b)}]
});
const THINGTXT=`Smartphone|190|phone|#2b2f45 #4ec3ee
TV remote|120|phone|#2f2f3f #ff5d8f
Paperback book|300|book|#4e8df5 #2a5ab0
Hardback novel|650|book|#c8203a #8a1428
Tennis ball|58|ball|#d3ee3f #fff
Golf ball|46|ball|#fff #dfe6f2
Baseball|145|ball|#fff #e0302e
Cricket ball|160|ball|#a8242c #fff
Football|430|ball|#fff #2b1633
Basketball|620|ball|#f0803a #3b2418
Volleyball|270|ball|#ffe25e #4e8df5
Ping pong paddle|170|lolly|#e0302e #b52020
Baseball bat|900|bat|#dcaa62 #2b1633
Hammer|700|hammer|#8a94a8 #e0a04a
Screwdriver|130|bat|#a8b2c4 #ff7a3c
Light bulb|34|bulb|#fff3b0 #9aa6bf
Bar of soap|100|loaf|#8fe6dc #fff
Toilet roll|180|can|#fff #dfe6f2
Kitchen roll|280|can|#fff #7fa8ff
Toothbrush|18|stick|#35c3ea #fff
Tube of toothpaste|130|long|#fff #e0302e
Shampoo bottle|440|bottle|#a35ad8 #fff
Deodorant|180|can|#4e8df5 #fff
Pack of cards|95|box|#fff #e0302e
Puzzle cube|90|cube|#e0302e #4e8df5
Candle|220|jar|#ffd3e0 #a8729a
Trainer|330|shoe|#ff5d8f #fff
Hiking boot|700|shoe|#8a5a35 #3b2418
Flip flop|120|shoe|#35c3ea #ffd23f
Pair of socks|60|loaf|#7a5fd0 #fff
Folded T-shirt|160|slab|#ff7a3c #ffb080
Pair of jeans|650|slab|#3f63a8 #6f93d8
Bath towel|600|slab|#5fd3b8 #a8ecd8
Umbrella|400|bat|#5b4a86 #2b1633
Dinner plate|500|disc|#fff #9fc4f0
Frying pan|950|pot|#3b3b4a #55556a
Saucepan|800|pot|#a8b2c4 #dfe6f2
Game controller|280|oval|#2f2f3f #4e8df5
Computer mouse|90|oval|#e6ecf7 #9aa6bf
Tablet|480|slab|#2b2f45 #4ec3ee
Brick|2300|slab|#c2573f #d97a60
Laptop|1800|slab|#a8b2c4 #4ec3ee
Packed school bag|2500|bag|#43b85a #fff
Bowling pin|1500|bottle|#fff #e0302e
Bag of cement|25000|bag|#b8b2a8 #4e8df5
Bag of compost|20000|bag|#6b4326 #7cc04a
Tin of paint|7000|bucket|#e6ecf7 #4e8df5
Bucket of water|10500|bucket|#e0302e #8fdcf0
Garden gnome|3000|man|#4e8df5 #e0302e
Cast iron pan|2400|pot|#2f2f3a #44444f
Toaster|1500|slab|#c9d1df #3b3145
Kettle full of water|2700|mug|#8fdcf0 #dfe6f2
Pair of 10 kg dumbbells|20000|weight|#3b3145 #a8b2c4
Kettlebell|16000|pear|#3b3b4a #ff5d8f
Desktop computer|9000|box|#4ec3ee #2f2f3f
Printer|7500|box|#e6ecf7 #9aa6bf
Fire extinguisher|9500|bottle|#e0302e #fff
Gas bottle|24000|can|#3f7fe0 #fff
Case of 24 colas|9000|slab|#e0202e #fff
Sledgehammer|5500|hammer|#6f7d96 #c98645
Dictionary|2000|book|#3f7a45 #ffd23f
Beer keg, full|62000|can|#b8c2d4 #8a94a8
Fridge|70000|phone|#e6ecf7 #c9d1df
Sofa|55000|loaf|#5b8a72 #7fb098
Dishwasher|45000|box|#dfe6f2 #a8b2c4
Double mattress|32000|slab|#fff #9fc4f0
Cooker|60000|box|#3b3145 #8a94a8
Bathtub, empty|100000|bowl|#8fdcf0 #fff
Wheelbarrow of sand|110000|bowl|#eac07a #43b85a
Snooker table|600000|slab|#7a4526 #2f9a5a`;
const WCLASS=[['Small stuff',15,1e3],['Heavy lifting',1e3,3e4],['Big and bulky',3e4,75e4],['Giants',95e4,31e6],['Ridiculous',5e7,3e9]];
const POOLS=(()=>{const conv=(o,k)=>({n:o.n,w:Math.round(o.w*k),h:o.h,f:o.f,id:o.n}),mug=T[0].items.find(o=>o.n=='Empty mug');
  const things=[...THINGTXT.split('\n').map(l=>toItem(l)),conv(mug,1),...T.slice(1).flatMap(t=>t.items.map(o=>conv(o,t.u=='kg'?1e3:1e6)))];
  return WCLASS.map(([,a,b])=>({things:things.filter(o=>o.w>=a&&o.w<=b),food:FOODS.filter(o=>o.w>=a&&o.w<=b)}))})();
