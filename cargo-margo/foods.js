// Foods players can type in. name | typical grams for one | shape | colours | other spellings
const FOODTXT=`Apple|154|@Apple||
Green apple|154|round|#8fcf3f #4d8f2f|granny smith
Banana|180|@Banana||
Orange|150|round|#ff9a2e #4caf4a|navel orange
Mandarin|90|round|#ff8a1e #4caf4a|clementine,tangerine,satsuma
Lemon|100|oval|#ffe13a #d9b514|
Lime|67|oval|#86c93b #5a9a26|
Grapefruit|300|round|#ffb067 #4caf4a|
Pear|178|pear|#b9d44a #7a5230|
Peach|150|round|#ffab7a #56b948|
Nectarine|142|round|#f0663e #56b948|
Plum|66|round|#7a3f9e #56b948|
Apricot|37|round|#ffb347 #56b948|
Mango|330|oval|#ffb02e #e8604a|
Kiwi|75|oval|#9a7a45 #7a5c30|kiwi fruit,kiwifruit
Strawberry|18|@Strawberry||
Blueberry|1.4|round|#4a5fc4 #35459a|
Raspberry|4|round|#e0436a #56b948|raspberries
Blackberry|5|round|#4a2f66 #56b948|blackberries
Cherry|8|round|#c8203a #56b948|cherries
Grape|5|round|#8a4fd0 #56b948|
Bunch of grapes|500|@Bunch of grapes||grapes
Watermelon|9000|melon|#3f9a4a #2a6b35|water melon
Slice of watermelon|280|wedge|#f0485a #3f9a4a|watermelon slice
Cantaloupe|1400|melon|#e0b878 #b98a4a|rockmelon,melon
Honeydew melon|1600|melon|#d3e59a #a5c062|honeydew
Pineapple|1600|@Whole pineapple||whole pineapple
Coconut|700|round|#8a5a35 #6b4326|
Papaya|500|oval|#ffa13a #d97a1e|pawpaw
Pomegranate|280|round|#d8344a #a02033|
Dragon fruit|400|oval|#f0508f #56b948|pitaya,dragonfruit
Passion fruit|35|round|#6b3f7a #56b948|passionfruit
Lychee|20|round|#e06a75 #a8505a|litchi
Fig|50|pear|#6d4a80 #56b948|
Date|24|oval|#7a4526 #5a3018|medjool date
Prune|10|oval|#4a2f45 #35203a|
Raisin|0.5|oval|#5a3a4a #40283a|raisins
Avocado|200|@Avocado||
Tomato|123|round|#f0402e #4caf4a|
Cherry tomato|17|round|#f0402e #4caf4a|
Potato|213|oval|#c9a066 #9a7440|spud
Sweet potato|200|oval|#d9753f #a8522a|yam
Onion|160|round|#d9a05a #a8743a|
Red onion|160|round|#a83f75 #7a2a55|
Spring onion|15|stick|#7cc04a #fff|scallion,green onion
Clove of garlic|5|pear|#f7efe0 #cdbfa5|garlic clove
Bulb of garlic|50|pear|#f7efe0 #cdbfa5|garlic,garlic bulb
Carrot|61|@Carrot||
Cucumber|250|long|#4c9a45 #2f6b30|
Courgette|200|long|#5fa04a #3a6e30|zucchini
Aubergine|450|pear|#5b2f7a #56b948|eggplant
Bell pepper|170|round|#e8382e #4caf4a|pepper,red pepper,capsicum,green pepper,yellow pepper
Chilli pepper|15|long|#e0302e #4caf4a|chili,chilli,jalapeno
Broccoli|225|floret|#4a9a45 #9cc96a|head of broccoli
Cauliflower|500|floret|#fff4dc #9cc96a|
Cabbage|900|round|#a5d06a #6f9c3a|
Lettuce|360|round|#8fcf5a #5fa03a|iceberg lettuce
Kale leaf|20|floret|#3f7a45 #7cb05a|kale
Spinach leaf|1|floret|#4a8f3f #7cb05a|spinach
Celery stick|40|stick|#a5d56a #7cb04a|celery
Asparagus spear|16|stick|#7cb04a #5a8a35|asparagus
Corn on the cob|250|long|#ffd23f #6fae4a|corn,sweetcorn,cob of corn
Mushroom|18|mush|#f0e0c8 #b98a5a|button mushroom
Beetroot|100|round|#8f2350 #56b948|beet
Radish|5|round|#e0436a #56b948|
Turnip|120|round|#efe2f0 #56b948|
Parsnip|130|long|#f3e3b8 #c9b070|
Leek|90|stick|#cfe59a #7cb04a|
Pumpkin|4500|melon|#ff8a2e #c9600f|
Butternut squash|1000|pear|#eab46a #a8743a|squash
Brussels sprout|19|round|#8fc04a #5f8a30|sprout,brussel sprout
Pea|0.4|round|#7cc83f #56a02f|peas
Olive|4|oval|#6f7a35 #4a5222|
Pickle|65|long|#7a9a3a #55702a|gherkin
Ginger root|100|oval|#d3ad72 #a07a45|ginger
Egg|57|@Egg||hen egg,boiled egg
Ostrich egg|1400|round|#f7ecd4 #d3c3a0|
Quail egg|9|oval|#e8dcc0 #7a5a3a|
Fried egg|46|disc|#fff #ffc42e|
Slice of bread|30|slab|#e8b872 #ffdf9a|bread,toast,slice of toast
Loaf of bread|800|loaf|#c98242 #e8b06a|bread loaf
Baguette|250|long|#dc9a4e #a8641f|french bread
Bagel|100|ring|#d98f45 #f0c078|
Croissant|57|@Croissant||
Bread roll|50|bun|#e0a05a #f0c078|roll,dinner roll
Hot dog bun|45|loaf|#e0a05a #f0c078|
Pitta bread|60|disc|#efd3a0 #c99a5a|pita,pitta
Naan|130|disc|#efd3a0 #b97a3a|naan bread
Tortilla|45|disc|#f3e0b8 #d3aa6a|wrap
English muffin|57|bun|#e8bd80 #f7dcae|
Crumpet|55|bun|#e0a85e #f0cc90|
Pretzel|115|ring|#a85a24 #fff|soft pretzel
Pancake|40|disc|#e0a050 #ffe25e|
Waffle|75|@Waffle||
Donut|60|@Donut||doughnut
Muffin|113|cup|#b0713a #5a3018|blueberry muffin,chocolate muffin
Cupcake|70|@Cupcake||
Scone|75|bun|#e8bd80 #d39a50|
Cinnamon roll|100|ring|#c9833f #fff|cinnamon bun
Slice of cake|110|wedge|#ffb3d1 #8a4a2a|cake,chocolate cake,birthday cake
Slice of cheesecake|125|wedge|#fff0c8 #c98242|cheesecake
Slice of apple pie|125|wedge|#e0a050 #b0702a|apple pie,pie
Brownie|56|slab|#5a3018 #7a4526|
Cookie|30|disc|#d39a50 #5a3018|biscuit,chocolate chip cookie
Oreo|11|bun|#2f2430 #fff|
Digestive biscuit|15|disc|#d3a05a #a8743a|digestive,graham cracker
Cracker|4|slab|#e8c078 #c99a4a|
Rice cake|9|disc|#f3e8d0 #d3c0a0|
Marshmallow|7|can|#fff #ffd3e0|
Bar of chocolate|100|slab|#6b3a1e #8a4f2a|chocolate,chocolate bar
Snickers|50|loaf|#7a4526 #c98242|snickers bar
Mars bar|51|loaf|#5a3018 #8a4a2a|
KitKat|42|slab|#e0302e #8a4a2a|kit kat
Gummy bear|2.5|pear|#f0485a #c22a3a|gummy,gummy bears
Jelly bean|1.1|oval|#e83f8f #b52a6a|jellybean
M&M|0.9|round|#3f7fe0 #2a5ab0|m and m,smartie
Lollipop|12|lolly|#f0485a #fff|sucker
Candy cane|15|stick|#f04050 #fff|
Ice cream cone|110|cone|#ffd3e0 #e0a05a|ice cream,icecream
Ice lolly|65|lolly|#ff7a3c #ffd23f|popsicle
Tub of ice cream|480|cup|#fff0d8 #ff9fc8|pint of ice cream
Pudding cup|100|cup|#7a4526 #fff|pudding
Pot of yogurt|125|cup|#fff #7fa8ff|yogurt,yoghurt
Block of butter|250|@Block of butter||butter
Block of cheese|400|slab|#ffc93f #e0a02a|cheese,cheddar
Slice of cheese|20|slab|#ffd23f #ffe48a|
Ball of mozzarella|125|round|#fffaf0 #ddd3c0|mozzarella
Wheel of brie|250|can|#fff6e0 #e0cda0|brie,camembert
Cheeseburger|220|@Cheeseburger||burger,hamburger
Big Mac|215|@Cheeseburger||bigmac
Hot dog|100|loaf|#e0a05a #c9502e|hotdog
Slice of pizza|110|@Slice of pizza||pizza slice
Whole pizza|850|disc|#ffc93f #e0453a|pizza,large pizza
Portion of chips|117|box|#e0302e #ffd23f|fries,french fries,chips
Chicken nugget|16|oval|#e0a050 #b9772a|nugget,chicken nuggets
Taco|100|taco|#ffc93f #5fae4a|
Burrito|450|loaf|#efd3a0 #c99a5a|
Quesadilla|180|wedge|#f0c078 #ffc93f|
Nacho|2.5|wedge|#ffc93f #e09a2a|nachos,tortilla chip
Sandwich|200|wedge|#f0d3a0 #5fae4a|ham sandwich,cheese sandwich,blt
Sub sandwich|250|loaf|#dca05a #5fae4a|sub,subway,hoagie
Kebab|350|loaf|#efd3a0 #a85a2a|doner,shawarma,gyro
Falafel|17|round|#a8702f #7a4a1e|
Samosa|60|wedge|#e0a050 #b0702a|
Spring roll|60|loaf|#d9983f #a86a1f|egg roll
Sausage|75|loaf|#b0603a #8a4426|
Sausage roll|100|loaf|#dca050 #a85a3a|
Rasher of bacon|8|slab|#d9604a #f7d0b8|bacon,bacon strip
Slice of ham|28|disc|#ffb3b8 #e08a94|ham
Steak|225|steak|#b8443a #fff0e0|beef,ribeye
Pork chop|200|steak|#e09a80 #fff0e0|pork
Meatball|28|round|#8a4a2a #6b3418|
Chicken breast|174|steak|#f3c9a8 #fff0e0|chicken
Chicken drumstick|110|drum|#d98a3a #fff|drumstick,chicken leg
Chicken wing|85|drum|#d9742a #fff|wing,wings
Whole chicken|1600|bird|#e0a058 #fff|roast chicken
Whole turkey|6500|bird|#c97a35 #fff|turkey
Rotisserie duck|1800|bird|#a85a24 #fff|duck
Fish finger|28|loaf|#e0a040 #c07a20|fish stick
Salmon fillet|170|steak|#ff8a65 #ffd3c0|salmon
Battered cod|225|fish|#e8a94c #c07a20|fish,fried fish,cod
Tin of tuna|185|can|#4e8df5 #dfe6f2|tuna,can of tuna
Sardine|12|fish|#9ab0c8 #6f86a0|
Prawn|12|shrimp|#ff9a7a #e06a4a|shrimp
Lobster|600|shrimp|#e03a2e #a8241c|
Crab|900|round|#e8582e #b03a1a|
Oyster|50|oval|#a5a0a8 #77727c|
Crab stick|15|loaf|#ff8a7a #fff|
Salmon sushi|35|sushi|#ff8a5a #fff|sushi,nigiri
Sushi roll piece|20|can|#2f3a35 #fff|maki
Dumpling|25|bun|#f7ead3 #d3bd95|gyoza,potsticker
Bowl of rice|200|bowl|#fff #35b0c0|rice
Bowl of pasta|250|bowl|#ffd76b #e8503a|pasta,macaroni
Plate of spaghetti|400|bowl|#f0b84a #d8402e|spaghetti,spaghetti bolognese
Bowl of ramen|600|bowl|#f0c070 #c9302e|ramen,noodles
Lasagne|300|slab|#e8803a #ffd76b|lasagna
Mac and cheese|250|bowl|#ffc02e #4e8df5|mac n cheese,macaroni cheese
Bowl of soup|300|bowl|#f08a3a #5b66d6|soup,tomato soup
Bowl of salad|150|bowl|#7cc04a #e8c078|salad
Bowl of cereal|250|bowl|#e8b04a #4e8df5|cereal
Bowl of porridge|250|bowl|#efe0c0 #a85a7a|porridge,oatmeal
Scoop of mashed potato|210|bowl|#fff0b8 #77a0d0|mashed potato,mash
Curry|350|bowl|#d98a2a #5a3018|chicken curry
Chilli con carne|300|bowl|#9a3420 #3f5a8a|chili con carne
Baked potato|300|oval|#b98a50 #8a6230|jacket potato
Hash brown|55|slab|#d9983f #a86a1f|
Onion ring|15|ring|#e0a040 #fff0d0|onion rings
Tin of beans|465|@Tin of beans||beans,baked beans
Tin of soup|450|can|#e0302e #fff|can of soup
Jar of peanut butter|500|jar|#b9773a #e0302e|peanut butter
Jar of jam|600|jar|#c8203a #fff|jam,jelly
Jar of honey|540|@Jar of honey||honey
Jar of Nutella|600|jar|#5a3018 #fff|nutella
Bottle of ketchup|500|bottle|#e0302e #fff|ketchup
Bottle of mayo|430|bottle|#fff6d8 #4e8df5|mayo,mayonnaise
Bag of crisps|30|bag|#ffc42e #e0302e|crisps,potato chips,bag of chips
Bag of popcorn|90|bag|#e0302e #fff|popcorn
Bag of sugar|1000|bag|#fff #4e8df5|sugar
Bag of flour|1500|bag|#f3ead8 #c98242|flour
Bag of rice|1000|bag|#fff #43a84a|
Box of cereal|500|box|#4e8df5 #ffd23f|cereal box,cornflakes
Peanut|1|oval|#d3a05a #a8743a|peanuts
Almond|1.2|oval|#b0713a #8a5426|almonds
Walnut|5|round|#b98a50 #8a6230|walnuts
Cashew|1.5|oval|#efd8a8 #c9aa70|cashews
Brazil nut|5|oval|#8a5a35 #6b4326|
Tofu block|350|slab|#fffaf0 #ddd3c0|tofu
Can of cola|350|can|#e0202e #fff|coke,cola,coca cola,soda,can of coke,pepsi
Energy drink|265|can|#3fd05a #2f2430|red bull,monster
Bottle of water|520|bottle|#9fe0fb #2f8fe0|water,water bottle
Carton of milk|1060|@Carton of milk||milk
Glass of orange juice|450|cup|#ff9a2e #dff6ff|orange juice,juice
Mug of coffee|590|mug|#5a3018 #e8503a|coffee,latte,cappuccino
Mug of tea|590|mug|#b0703a #18b8a9|tea,cup of tea
Hot chocolate|600|mug|#7a4526 #ff8a3c|cocoa
Milkshake|400|cup|#ffb3d1 #fff|shake
Bubble tea|550|cup|#d3a878 #ff8fc0|boba
Bottle of wine|1200|bottle|#4a1f35 #f0e0c0|wine
Sugar cube|4|slab|#fff #e6ecf7|
Tea bag|3|slab|#e8d3a8 #a87a45|teabag
Stick of gum|3|slab|#a8ecd8 #fff|gum,chewing gum
Fortune cookie|8|taco|#e8b060 #fff|
Christmas pudding|450|round|#4a2618 #56b948|
Gingerbread man|40|man|#b0662a #fff|gingerbread
Mince pie|60|cup|#e0a858 #c98242|
Boiled sweet|5|oval|#ff5d8f #c22a62|sweet,candy,hard candy
Haggis|450|oval|#8a6248 #64432f|
Macaron|15|bun|#ffb3d1 #fff|macaroon
Eclair|80|loaf|#d9983f #5a3018|chocolate eclair
Churro|40|stick|#c9833f #a8641f|churros
Tiramisu|140|slab|#5a3018 #fff0d0|
Granola bar|35|slab|#c99a4a #7a4526|cereal bar,protein bar`;
const SHAPE={
 round:[50,(a,b)=>{E(0,-25,27,25,a);L('M0 -48Q1 -55 5 -59',4,'#7a5230');D('M5 -56Q17 -66 25 -58Q18 -49 5 -56Z',b);e(-10,-34,5,6,'#ffffff66')}],
 oval:[36,(a,b)=>{E(0,-18,36,18,a);e(-13,-25,8,4,'#ffffff66');e(14,-15,3,2,b);e(2,-10,2.6,1.8,b)}],
 pear:[62,(a,b)=>{D('M0 -62Q13 -62 15 -42Q32 -28 27 -10Q18 2 0 1Q-18 2 -27 -10Q-32 -28 -15 -42Q-13 -62 0 -62Z',a);L('M0 -60L4 -70',5,b)}],
 melon:[60,(a,b)=>{E(0,-30,42,30,a);L('M-22 -53Q-38 -30 -22 -7M0 -59V-1M22 -53Q38 -30 22 -7',5,b)}],
 wedge:[46,(a,b)=>{D('M-44 0L38 -46L44 0Z',a);D('M-44 0L-40 -8L44 -10V0Z',b)}],
 long:[26,(a,b)=>{R(-48,-24,96,24,12,a);L('M-28 -17H-10M4 -9H22M20 -18H32',3,b)}],
 stick:[16,(a,b)=>{R(-48,-14,96,14,6,a);R(24,-14,24,14,6,b)}],
 floret:[56,(a,b)=>{R(-10,-26,20,26,5,b);E(-20,-34,16,14,a);E(20,-34,16,14,a);E(0,-44,20,16,a)}],
 mush:[46,(a,b)=>{R(-10,-24,20,24,7,a);D('M-32 -22Q-30 -48 0 -48Q30 -48 32 -22Z',b)}],
 disc:[16,(a,b)=>{R(-44,-14,88,14,7,a);E(-16,-14,8,3,b);E(14,-14,9,3,b);E(0,-15,5,2.4,b)}],
 slab:[26,(a,b)=>{R(-40,-24,80,24,4,a);R(-40,-24,80,9,4,b)}],
 loaf:[34,(a,b)=>{R(-46,-28,92,28,13,a);R(-38,-34,76,14,7,b)}],
 bun:[36,(a,b)=>{R(-32,-15,64,15,7,a);R(-30,-19,60,6,3,b);D('M-32 -18Q-30 -38 0 -38Q30 -38 32 -18Z',a)}],
 ring:[28,(a,b)=>{E(0,-15,40,15,a);E(0,-20,14,5,INK);[[-26,-20],[-10,-26],[14,-26],[28,-18]].forEach(q=>e(q[0],q[1],3,1.8,b))}],
 cup:[54,(a,b)=>{D('M-24 -46H24L18 0H-18Z',b);D('M-28 -44Q-28 -56 0 -56Q28 -56 28 -44Z',a)}],
 can:[52,(a,b)=>{R(-23,-52,46,52,7,a);R(-23,-36,46,16,1,b)}],
 lolly:[64,(a,b)=>{R(-4,-26,8,26,3,'#f3e3c8');E(0,-42,24,22,a);E(0,-42,11,10,b)}],
 cone:[74,(a,b)=>{D('M-18 -40H18L4 0H-4Z',b);E(0,-50,23,19,a);E(0,-68,6,6,'#e0302e')}],
 box:[60,(a,b)=>{R(-28,-60,56,60,4,b);R(-28,-42,56,42,3,a)}],
 taco:[42,(a,b)=>{D('M-40 -28Q-20 -46 0 -40Q22 -46 40 -28L34 -14H-34Z',b);D('M-46 0Q-46 -36 0 -36Q46 -36 46 0Z',a)}],
 steak:[30,(a,b)=>{D('M-44 -10Q-46 -32 -16 -30Q10 -36 36 -28Q50 -16 38 -2Q0 4 -34 0Q-42 -2 -44 -10Z',a);L('M-28 -20Q-6 -26 26 -18',5,b)}],
 drum:[42,(a,b)=>{R(8,-20,42,10,5,b);E(-16,-21,29,21,a)}],
 bird:[56,(a,b)=>{E(0,-28,42,27,a);E(-24,-10,18,10,a);E(26,-12,18,11,a);R(36,-14,16,8,4,b)}],
 fish:[36,(a,b)=>{D('M20 -18L46 -36V0Z',b);E(-8,-18,36,17,a);e(-28,-22,3,3.4,INK)}],
 shrimp:[44,(a,b)=>{D('M-34 -10Q-40 -44 0 -44Q36 -42 36 -14L46 0H22Q18 -22 0 -22Q-16 -22 -20 -6Z',a);L('M-14 -42L-12 -24M4 -43L4 -24M22 -36L16 -20',4,b);e(-28,-22,3,3.4,INK)}],
 sushi:[34,(a,b)=>{R(-34,-20,68,20,9,b);D('M-40 -18Q-36 -36 0 -36Q36 -36 40 -18Z',a);L('M-18 -31L-10 -20M2 -34L10 -20',3.4,'#ffffffaa'.slice(0,7))}],
 bowl:[44,(a,b)=>{D('M-40 -30Q-32 -48 0 -48Q32 -48 40 -30Z',a);D('M-46 -32H46Q40 -4 14 0H-14Q-40 -4 -46 -32Z',b)}],
 jar:[58,(a,b)=>{R(-26,-50,52,50,10,a);R(-28,-62,56,14,4,b);R(-18,-34,36,18,3,'#fff')}],
 bottle:[80,(a,b)=>{D('M-20 0V-46Q-20 -56 -8 -62V-74H8V-62Q20 -56 20 -46V0Z',a);R(-20,-38,40,20,1,b);R(-9,-82,18,11,3,b)}],
 bag:[62,(a,b)=>{D('M-32 0L-28 -30L-34 -62H34L28 -30L32 0Z',a);R(-22,-44,44,24,6,b)}],
 mug:[56,(a,b)=>{R(24,-42,18,26,8,b);R(-30,-54,58,54,9,b);E(-1,-53,27,6,a)}],
 man:[64,(a,b)=>{D('M-10 -44L-34 -42V-28H-14L-24 0H-6L0 -14L6 0H24L14 -28H34V-42L10 -44Z',a);E(0,-52,15,14,a);eyes(0,-54,6,2);e(0,-34,3,3,b);e(0,-24,3,3,b)}]
};
const fkey=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(/\b(a|an|the|one|some|of|my)\b/g,' ').trim().split(/\s+/).map(w=>w.length>3?w.replace(/ies$/,'y').replace(/(ch|sh|x|o)es$/,'$1').replace(/([^s])s$/,'$1'):w).join(' ');
const mkFood=(n,w,sh,cols,al)=>{const o={n,w,food:1};if(sh[0]=='@'){const q=T[0].items.find(i=>i.n==sh.slice(1));o.h=q.h;o.f=q.f}else{const c=cols.split(' ');o.h=SHAPE[sh][0];o.f=()=>SHAPE[sh][1](c[0],c[1]||'#fff');o.id=n+'~food'}o.k=[n,...(al?al.split(','):[])].map(fkey);return o};
const FOODS=FOODTXT.split('\n').map(l=>{const [n,w,s,c,a]=l.split('|');return mkFood(n,+w,s,c,a)});
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[b.length]};
// best matches first; score 0 = exact
function findFood(txt,list=FOODS){const q=fkey(txt);if(!q)return[];return list.map(o=>{let s=99;for(const k of o.k){const c=k==q?0:k.startsWith(q)?1+(k.length-q.length)*.02:(' '+k).includes(' '+q)?2+(k.length-q.length)*.02:q.length>3&&(' '+q+' ').includes(' '+k+' ')?3-k.length*.02:q.length>3&&lev(k,q)<=(q.length>6?2:1)?2.5+lev(k,q)*.3:99;s=Math.min(s,c)}return{o,s}}).filter(a=>a.s<99).sort((a,b)=>a.s-b.s)}
