"""Paint the second set of location backdrops, using small tiles from the first set.
Optional, no Python needed at runtime. Pillow 11+; run from project root."""
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageColor, ImageOps
import math,random,os
random.seed(365)
ri=random.randint
pick=random.choice
base='assets/art/'
def src(n):return Image.open(base+n+'.png').convert('RGB')
def init(n=None):
 global im,dr
 im=src(n) if n else Image.new('RGB',(640,360),'#171a30');dr=ImageDraw.Draw(im)
def save(n):im.save(base+n+'.png',optimize=True)
def r(x,y,w,h,c,o=None):dr.rectangle((x,y,x+w-1,y+h-1),c,outline=o)
def line(x,y,xx,yy,c,w=1):dr.line((x,y,xx,yy),c,width=w)
def oval(x,y,w,h,c,o=None,t=1):dr.ellipse((x,y,x+w-1,y+h-1),c,outline=o,width=t)
def p(a,c,o=None):dr.polygon(a,c,o)
def tile(n,b,x,y,w=None,h=None,d=1,s=1,flip=False):
 obj=src(n).crop(b) if n else im.crop(b)
 if flip:obj=ImageOps.mirror(obj)
 if d!=1:obj=ImageEnhance.Brightness(obj).enhance(d)
 if s!=1:obj=ImageEnhance.Color(obj).enhance(s)
 if w:obj=obj.resize((w,h),Image.Resampling.NEAREST)
 im.paste(obj,(x,y))
def label(x,y,t,c,size=16):
 font=ImageFont.truetype('assets/fonts/pixel.ttf',size);a=Image.new('1',(640,360));ImageDraw.Draw(a).text((x,y),t,font=font,fill=1,anchor='mm');im.paste(c,(0,0,640,360),a)
def alpha(poly,c):ImageDraw.Draw(im,'RGBA').polygon(poly,c)
def beam(x,y,a,b,sl=230,c=(255,221,151,45)):alpha([(x,y),(x+a,y),(x+a+sl,b),(x+sl,b)],c)
def glow(x,y,d,col=(255,189,69),a=80):
 g=Image.radial_gradient('L').resize((d*2,d*2)).point(lambda k:int((max(0,1-k/226)**2)*a)); im.paste(Image.new('RGB',g.size,col),(x-d,y-d),g)
ink='#191930';nav='#2c3451';mist='#8198a4';sky='#c3d7d4';cream='#ffefbc';gold='#ffb54d';yellow='#ffdc80';red='#d74c3b';white='#fffbde';peach='#e39c64';bur='#71393a';teal='#276564';aqua='#65aba1';brown='#7f4732';sand='#e7bd8c';vio='#493650'
def frame(x,y,w,h,c,l=sky,d=nav):
 r(x,y,w,h,c,ink);r(x+1,y+1,w-2,2,l);r(x+1,y+2,2,h-3,l);r(x+w-3,y+1,2,h-2,d);r(x+3,y+h-3,w-4,2,d)
def floor(y=282,c='#b8a489',gr='#69555b',l='#d3bb9d'):
 r(0,y,640,360-y,c)
 for i in range(-10,11):
  x=320+60*i;line(x,y,x+12*i,360,gr);line(x+1,y,x+12*i+1,360,l)
 for j in (y+18,y+48,y+83):line(0,j,640,j,gr);line(0,j+1,640,j+1,l)
 for i in range(150):r(ri(0,639),ri(y,360),ri(1,3),1,pick([l,gr]))
 alpha([(0,y),(639,y),(639,y+14),(0,y+10)],(39,30,59,75))
def cable(x,y,xx,yy,arc,t=ink,w=1):
 for i in range(x,xx):
  u=(i-x)/(xx-x);r(i,round(y+(yy-y)*u+math.sin(u*math.pi)*arc),1,w,t)
def lamp(x,y=116):
 r(x-1,0,3,y,ink);r(x-3,y,7,7,ink);r(x-3,y+2,7,2,brown);oval(x-5,y+5,11,14,gold,bur);oval(x-3,y+6,7,11,white);glow(x,y+11,52,a=172);oval(x-2,y+7,5,8,white)
def banner(x,y,xx,yy,a):
 cable(x,y,xx,yy,a)
 for i in range(x+7,xx-12,19):
  u=(i-x)/(xx-x);j=round(y+(yy-y)*u+math.sin(u*math.pi)*a);k=pick([red,teal,gold,aqua,peach,cream]);p([(i-6,j+1),(i+6,j+1),(i+ri(-3,3),j+ri(13,20))],k,bur);r(i-5,j+2,10,1,yellow)
def chair(x,y=233,c='#3286ab',l='#61c4c9',d='#243765'):
 for u in (x+4,x+36):frame(u,y+18,5,34,'#6e7478',sky,nav)
 r(x+2,y-18,40,36,ink);frame(x+1,y-17,42,32,c,l,d);r(x+3,y-18,38,2,l);r(x+4,y+9,36,5,d);r(x+15,y-12,13,2,d);frame(x,y+13,44,9,c,l,d);r(x+3,y+16,38,2,c);r(x+4,y+22,36,3,ink)
def poster(x,y,t='LABAN',bg=white,c=teal):
 r(x+2,y+2,41,56,nav);r(x,y,41,56,bg);r(x,y,41,13,c);label(x+20,y+7,t,bg,10);oval(x+12,y+18,17,17,aqua);r(x+18,y+21,5,11,bg);r(x+15,y+24,11,5,bg)
 for j in range(4):r(x+4,y+38+j*4,ri(21,33),2,c)
def pot(x,y=280):
 for i in range(-5,6):
  u=x+i*5;v=y-ri(28,76);q=pick(['#256754','#31714d','#748939']);p([(x,y-11),(u-6,v+14),(u,v),(u+5,v+13)],q,ink);line(u,v+2,x,y-14,'#b0b34a');line(u+2,v+7,x+2,y-14,teal)
 p([(x-15,y-22),(x+15,y-22),(x+11,y),(x-11,y)],brown,ink);frame(x-16,y-25,33,6,peach,sand,bur);r(x-9,y-19,13,18,'#c06a43');r(x-9,y-18,3,16,peach)
def shutter(x,y,w=98,h=84):
 frame(x,y,w,h,teal,cream,nav);r(x+3,y+3,w-6,h-6,nav,ink)
 for v in range(y+5,y+h-6,7):r(x+4,v,w-8,5,mist);r(x+4,v,w-8,1,sky);r(x+4,v+4,w-8,1,teal)
 r(x+w//2-2,y,5,h,nav);r(x+w//2-2,y,1,h,sky)
def office():
 r(0,0,640,290,'#d5ddbb');r(0,162,640,136,'#6ba59a');r(0,160,640,5,teal);r(0,158,640,2,cream);r(0,274,640,12,teal,nav);frame(0,12,640,29,nav);r(0,0,640,22,ink);r(0,39,640,4,mist)
 for x in (136,420):frame(x,21,112,9,'#ffffff',sky,teal);glow(x+55,25,72, (182,239,255),75)
 for i in range(90):
  x=ri(0,636);y=ri(46,269);r(x,y,ri(1,4),ri(1,2),aqua if y>160 else sky)
 floor(285,'#afc2b6','#657976','#c5d6c6')
# Public health center
init();office();tile('work',(20,29,173,332),0,42,114,255,1.04,.67);r(0,42,114,241,None,ink);frame(108,40,11,247,teal);r(0,240,105,44,'#619892',ink)
for x in range(0,98,31):r(x,240,6,46,teal,ink)
poster(144,102,'LINIS');poster(196,102,'ALAGA',cream,red);tile('work',(352,37,405,106),135,46,44,52)
shutter(271,99,200,107);frame(267,93,211,123,teal,sky,ink);tile('work',(418,86,535,188),274,99,106,108,.72,.48);r(379,99,90,108,'#65827f');tile('work',(169,147,244,203),329,141,71,62,.79,.4);poster(413,115,'ORAS');r(271,185,204,20,teal);r(271,189,204,16,sky);r(271,191,204,13,aqua)
for i in (273,377,468):r(i,98,4,105,teal,ink)
for x in [278,296,416]:beam(x,100,9,196,35,(194,237,229,55))
frame(269,51,208,39,teal,aqua,ink);label(388,71,'HEALTH CENTER',white,20);oval(281,58,24,24,white);r(290,62,6,16,teal);r(285,67,16,6,teal)
frame(258,207,226,78,'#87b5a5',sky,teal);r(260,215,222,8,'#547d79');r(260,267,222,15,teal);frame(253,201,238,11,teal,cream,nav);r(286,194,31,7,cream,ink);frame(395,185,53,17,white,sky,mist);label(421,193,'PILA',teal,12);label(371,242,'RECEPTION',teal,17);tile('work',(294,42,339,93),217,49,39,43);frame(512,66,102,220,teal,sky,nav);frame(516,70,94,212,aqua,sky,teal);shutter(526,83,74,67);r(526,157,75,18,teal);label(565,166,'KONSULTA',white,13);oval(524,189,9,9,cream,nav);r(510,286,99,7,nav)
for x in [65,114,163,212]:chair(x,239)
pot(18,296);pot(619,299);beam(0,80,39,350,197);beam(48,80,7,350,197);glow(96,122,180,(255,255,196),92);save('clinic')
# Meeting hall
init();office();r(0,40,640,239,sand);r(0,209,640,75,brown)
for x in range(0,650,12):r(x,209,2,73,bur);r(x+1,210,1,73,peach)
frame(0,202,640,9,brown,peach,bur);tile('school',(15,21,140,299),0,40,139,255);frame(126,28,17,266,teal,aqua,nav);shutter(505,87,132,115);tile('work',(536,89,640,187),212,82,230,129);frame(208,41,240,39,teal,aqua,ink);label(328,61,'BARANGAY HALL',cream,24)
p([(257,131),(279,130),(296,133),(317,130),(341,132),(341,191),(257,190)],cream,bur)
for x in range(259,341,9):line(x,132,x-1,188,sky);line(x-1,132,x+13,188,sand)
for y in [143,157,175]:line(259,y,340,y-5,mist,2)
line(269,184,311,140,red,2);r(309,139,17,2,red);r(164,69,4,216,mist,ink);oval(162,63,8,8,gold,ink);r(168,80,35,101,red,ink);r(168,80,17,100,'#2855a2');p([(168,80),(202,80),(185,110)],cream);oval(181,86,9,9,gold);tile('work',(532,209,640,304),192,206,178,96,1.23);tile('work',(153,190,198,213),202,191);tile('kitchen',(234,128,279,283),451,142,47,149);pot(101,293);pot(608,288)
for j in range(5):chair(504+j*3,242-j*12,red,peach,bur)
for x in [17,57,397]:chair(x,249,red,peach,bur)
banner(0,-13,214,2,62);banner(214,2,523,-4,43);banner(523,-4,708,-15,67);lamp(476,54);beam(0,57,34,359,201);beam(50,57,13,359,201);glow(110,64,145);save('hall')
# Corner store
init();office();tile('work',(0,24,180,356),0,34,152,304,1.13,.7);r(146,40,494,239,'#417680');r(147,42,493,59,cream);r(147,76,493,17,'#199b86');r(147,82,493,4,yellow);frame(166,40,199,53,'#f9eee1',sky,nav);label(266,64,'BENTE MART',teal,27);r(184,80,164,2,'#ec7337')
for i,x in enumerate([421,493,565]):
 frame(x,96,74,191,mist,cream,nav);r(x+4,101,66,177,ink);r(x+5,103,64,18,[aqua,red,gold][i]);label(x+37,112,['COLD','ICE','MILK'][i],cream,14)
 for j in range(5):
  y=123+j*29;c=pick([gold,red,teal,aqua,mist]);frame(x+5,y+25,64,5,mist,cream,teal)
  for z in range(6):
   u=x+7+10*z;h=ri(0,5);r(u+3,y+h+1,4,5,c);r(u+1,y+h+5,8,19-h,c);r(u+2,y+h+6,1,15-h,cream);r(u+1,y+12,8,7,white);r(u+2,y+14,6,2,red)
 r(x+64,158,5,61,sky,ink);beam(x+22,124,16,268,-17,(192,232,255,47));beam(x+47,124,4,268,-17,(224,250,255,80));glow(x+36,81,70,(182,237,245),140)
for x in [149,252,332]:
 tile('market',(490,147,639,268),x,102,85,90,1.33);tile('store',(426,114,550,220),x,190,85,89);frame(x,268,85,16,teal,aqua)
for j in range(5):frame(145,125+j*36,268,6,teal,cream,nav)
frame(86,213,194,86,sky,cream,teal);r(89,225,188,9,teal);r(89,235,188,12,gold);label(184,263,'BENTE',teal,25);frame(83,211,201,9,'#79acac');tile('work',(179,148,266,212),106,155,80,58);frame(211,168,53,45,bur,red,nav);tile('market',(358,246,394,266),218,175,39,26);label(237,206,'HOT',cream,10);beam(0,74,12,353,175);glow(126,77,122);save('mart')
# Open air eatery
init();tile('street',(162,66,380,303),0,50,237,251,1.26);tile('market',(239,122,447,286),235,94,278,144,.67,.54);tile('market',(486,123,640,266),504,110,138,119,.76);tile('market',(0,48,640,149),0,0,640,113);tile('market',(0,0,640,57),0,0,640,50);frame(211,82,24,208,brown,peach,ink);r(510,110,10,163,brown,ink);frame(266,36,200,55,bur,peach,ink);label(365,62,'KAINAN',yellow,36);r(275,82,180,2,peach);floor(277,'#9a8064',vio,'#b89270');tile('school',(0,162,134,311),0,117,128,162,.86)
for x in [41,152]:chair(x,231,red,peach,bur)
frame(57,210,117,12,brown,peach,ink);frame(65,222,9,71,brown,peach,ink);frame(155,222,9,71,brown,peach,ink);tile('kitchen',(386,159,426,212),170,161,37,55);tile('market',(577,191,625,237),103,178,34,33);frame(235,219,369,72,'#9f5435',yellow,bur)
for i in range(241,595,22):frame(i,230,21,54,'#94442a',peach,bur)
frame(228,213,383,12,'#928680',cream,nav);frame(235,109,293,106,nav,cream,ink)
for x in [240,333,428]:
 tile('market',(249,225,324,267),x,120,92,84,.60,.65);r(x,120,92,39,'#402e36');r(x,155,92,6,mist);r(x,157,92,4,nav)
 for k in range(2):
  u=x+1+k*45;p([(u,180),(u+43,180),(u+39,210),(u+6,210)],mist,ink);r(u+6,181,7,27,sky);r(u+9,181,2,27,white);r(u+33,181,5,27,nav);oval(u,173,44,16,sky,nav);oval(u+2,175,40,11,pick([red,bur,gold]),ink)
  for m in range(22):r(u+ri(6,37),ri(177,182),3,2,pick([brown,peach,yellow,teal]))
  frame(u+8,128,27,22,mist,cream,nav);oval(u+7,125,29,7,sky,ink);r(u+18,122,6,4,ink);r(u+13,132,5,14,sky)
 r(x+89,112,5,102,mist,ink);beam(x+12,116,16,208,44,(157,218,253,60));beam(x+36,116,5,208,44,(209,240,255,69))
frame(539,109,87,98,'#243435',sand,bur);label(582,124,'ULAM',cream,19)
for j,t in enumerate(['Adobo   55','Pancit    25','Gulay    30','Kanin    12']):label(582,146+j*14,t,white,12)
tile('store',(103,237,171,324),570,224,73,78);pot(10,300);lamp(70,108);lamp(206,89);lamp(543,76);glow(112,121,135);beam(0,97,22,350,163);save('diner')
# Outdoor court
init();tile('title',(144,12,465,251),0,0,640,238);tile('street',(0,0,289,152),0,37,206,151,.81,.86);tile('terminal',(365,60,640,165),421,68,221,99,.90,.92);tile('school',(0,0,157,106),0,0,151,112,.73);r(0,166,640,84,'#c2896c',ink);r(0,239,640,12,bur);r(0,164,640,5,'#ffd793',ink)
for j in range(0,641,9):
 line(j,120,j-42,164,nav);line(j,120,j+42,164,nav)
for i in range(0,641,96):r(i,110,6,55,nav,ink);r(i,111,2,53,sand)
r(0,118,640,5,nav,ink);r(0,118,640,1,peach)
for j in range(180):r(ri(0,640),ri(170,244),ri(1,10),ri(2,3),pick(['#b07364','#cc9771','#da986b']))
for i in range(512,660,18):p([(i,242),(i+5,204),(i+11,234),(i+19,185),(i+22,242)],teal,ink)
r(0,251,640,110,'#b8654c');oval(245,251,559,108,'#2e7574',cream,3);r(388,276,252,61,'#c67950',cream);oval(318,276,134,61,'#c67950',cream,2);r(0,344,640,3,cream);r(0,352,640,12,nav);r(0,257,640,2,sand)
for j in range(2):
 x=207+j*8;y=211+j*24;frame(x,y,221,11,teal,aqua,nav);frame(x+5,y+11,9,18,nav);frame(x+198,y+11,9,18,nav)
frame(542,58,10,213,nav,mist,ink);frame(532,251,35,20,nav);frame(453,36,105,76,cream,yellow,brown);r(458,41,94,66,None,red);r(482,73,47,32,ink);r(485,76,41,27,cream)
for i in range(6):
 line(479+8*i,110,492+5*i,137,cream);line(479+8*i,110,483+6*i,137,cream)
for i in range(1,5):line(477+2*i,110+i*6,521-2*i,110+i*6,cream)
oval(475,100,50,11,None,bur,3);oval(475,99,50,11,None,red,2);oval(403,251,25,25,'#b8512d',ink);line(414,251,414,275,ink);line(404,263,427,263,ink);oval(409,251,14,25,None,ink)
for x in (53,152):oval(x,244,41,41,nav,ink);oval(x+5,249,31,31,sand,ink);oval(x+17,261,7,7,brown,ink)
frame(51,181,141,70,red,gold,bur);r(55,212,133,6,yellow);label(121,227,'TUSOK',white,23);r(65,130,4,75,bur,ink);r(172,130,4,75,bur,ink);frame(45,196,154,9,mist,cream);tile('market',(496,147,543,178),137,168,31,28);tile('kitchen',(507,160,547,206),76,149);p([(15,142),(40,113),(123,89),(198,118),(223,142)],gold,ink)
for x in [16,77,137,198]:p([(123,89),(x,142),(x+24,142)],red,bur)
cable(0,75,492,2,44,ink,2);banner(0,16,257,10,63);banner(257,10,638,-9,66);banner(234,-33,580,-44,64);pot(14,280);glow(372,121,165,(255,143,77),138);alpha([(0,249),(640,249),(640,266),(0,292)],(46,27,55,80));save('court')
# Inside of a jeepney. Windows are used to mask moving city layer in game.
init();r(0,0,640,360,nav);floor(289,nav,ink,'#37445b');p([(0,285),(640,285),(576,360),(32,360)],ink);r(0,0,640,47,'#33627b')
for y in (9,18,26,35,43):r(0,y,640,4,teal,ink);r(0,y,640,1,mist)
frame(0,45,640,46,'#26637e',sky,ink);frame(0,68,640,8,brown,sand,bur)
for x in range(0,640,155):
 frame(x-8,80,170,141,mist,cream,nav);r(x,93,154,121,nav,ink);tile('terminal',(x,66,x+145,181),x+1,95,144,112,1.21);r(x,86,148,4,nav,ink);beam(x+38,95,32,207,-27,(252,241,167,60))
frame(0,211,640,56,'#aa3b32',peach,bur);frame(0,230,640,64,'#26637e',aqua,ink);frame(0,271,640,12,mist,cream);frame(0,246,640,24,bur,red,ink)
for x in range(0,640,40):r(x,215,3,21,bur);r(x+1,215,1,21,red);r(x,249,38,2,peach)
for x in range(0,640,50):r(x,61,4,43,'#592f2c',ink);oval(x-6,97,17,25,None,ink,4);oval(x-6,97,17,25,None,peach,2)
for x in [52,513]:frame(x,0,10,320,mist,cream,nav);frame(x-4,316,20,8,nav,sky,ink)
frame(232,31,174,38,'#ffbf47',cream,brown);label(318,50,'BAYAD PO',nav,26);beam(96,95,33,322,81);beam(165,95,12,322,81);glow(169,141,136);save('jeep')
# Night variants with pools of light rather than a blue wash
for n,lit in {'street':[(569,112,81),(426,202,120),(97,28,77)],'home':[(476,183,158),(267,229,61)],'room':[(459,199,86),(384,237,65)],'kitchen':[(362,208,192),(74,171,90)]}.items():
 init(n);i=im.copy();v=ImageOps.colorize(ImageOps.grayscale(im),'#090f25','#4c6783');im=Image.blend(v,ImageEnhance.Brightness(i).enhance(.42),.26);dr=ImageDraw.Draw(im)
 for x,y,d in lit:
  g=Image.radial_gradient('L').resize((d*2,d*2)).point(lambda k:int(max(0,1-k/238)**1.4*231));mask=Image.new('L',(640,360),0);mask.paste(g,(x-d,y-d));im.paste(i,(0,0),mask);glow(x,y,d,(255,177,74),124)
 if n=='street':
  oval(565,108,10,16,cream);glow(569,115,49,a=189)
  for x in [425,569]:
   for j in range(61):r(x+ri(-23,24),ri(318,357),ri(2,21),1,pick([sand,nav,mist,'#aa7277']))
  for j in range(280):r(ri(0,632),ri(320,358),ri(2,12),1,pick([sky,nav,mist]))
 save(n+'-night')
# Epilogue panorama across roofs at dawn
init();tile('title',(148,0,476,300),0,0,640,360);im=Image.blend(im,ImageOps.colorize(ImageOps.grayscale(im),'#213858','#ffebc3'),.37);dr=ImageDraw.Draw(im);r(0,326,640,34,ink);frame(0,318,640,12,teal,peach,nav)
for i in range(8):pot(i*32-14 if i<5 else 399+i*28,342)
cable(0,54,640,8,66);glow(484,192,166,(255,218,119),167);save('roof')
# House washroom
init();office();floor(286,'#99b5ae','#406373','#cfdfcb');r(0,0,640,24,ink)
for i in range(0,640,32):
 for j in range(25,274,32):
  top=j<145;c=pick(['#f7dcb2','#f2d9b5','#f8dfba']) if top else pick(['#699995','#78a9a0','#84b0a1']);r(i,j,32,32,c,sand if top else teal);r(i+2,j+1,28,1,cream if top else sky)
frame(0,272,640,14,teal,sky,nav);tile('kitchen',(565,13,640,325),0,23,102,271,1.1);tile('kitchen',(271,41,436,200),235,53,111,127,1.1,.63);frame(228,47,126,133,nav,cream,brown);r(233,52,116,123,'#9ab7ba',cream);tile('kitchen',(286,51,444,188),235,54,112,119,.89,.71,True);beam(275,54,12,173,-26,(238,249,236,129));beam(292,54,4,173,-26,(238,249,236,110));shutter(454,53,135,91);r(441,47,6,235,mist,nav);frame(408,51,41,6,mist,cream,nav);oval(396,48,27,13,mist,nav);oval(398,54,23,8,sky,nav);oval(434,194,19,19,sky,ink);r(434,195,19,6,mist,ink);r(449,188,22,4,sky,nav);r(464,189,9,16,mist,ink);r(461,191,12,3,white)
for x in [246,328]:frame(x,209,8,73,teal,aqua,nav)
frame(257,224,61,59,aqua,sky,teal);frame(224,201,134,25,white,cream,mist);r(286,182,11,19,sky,ink);frame(286,181,31,7,sky,white,mist);r(301,184,10,2,teal);r(231,192,25,9,aqua,teal);r(240,191,11,5,cream);r(337,178,11,23,'#527784',nav);r(339,180,3,15,sky)
frame(522,166,109,8,mist,cream,teal)
for x,c,l,d in [(526,red,peach,bur),(572,cream,sand,brown)]:
 frame(x,164,40,78,c,l,d);r(x+5,166,3,72,l);r(x+3,225,34,3,d);r(x+3,232,34,2,d);r(x+29,166,3,55,d)
for x,y,k,c in [(422,224,69,'#275288'),(129,232,53,'#18737b'),(497,255,41,'#b24535')]:
 p([(x,y),(x+k,y),(x+k-7,y+61),(x+7,y+61)],c,ink);r(x+9,y+2,6,58,mist);r(x+k-17,y+3,6,57,nav);oval(x-3,y-11,k+6,19,mist,ink);oval(x+1,y-8,k-2,13,nav,ink);oval(x+6,y-5,k-13,8,aqua);r(x+12,y-3,14,1,white)
frame(150,133,59,6,teal,sky,nav);r(161,109,21,24,peach,bur);r(165,111,5,18,cream);r(165,104,12,5,bur);r(191,112,12,20,sky,teal);pot(606,309);beam(496,54,16,359,-169);beam(531,54,35,359,-169);glow(534,92,190,(255,226,151),155);save('bath')
