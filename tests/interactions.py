"""Additional Playwright interactions, drawing, layout and audio checks. Run against a fresh local server."""
import sys,os
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8000/'
folder=sys.argv[2] if len(sys.argv)>2 else None
if folder:os.makedirs(folder,exist_ok=True)
err=[]
def snap(tag):
 if folder:p.wait_for_timeout(280);p.screenshot(path=folder+'/'+tag+'.png')
def button(cmd):
 return p.evaluate('''cmd=>{const root=document.querySelector('#overlay').childElementCount?document.querySelector('#overlay'):document.querySelector('#ui');const el=[...root.querySelectorAll('button')].find(x=>x.dataset.do==cmd&&!x.disabled);if(!el)throw Error('Missing '+cmd+' in '+root.innerText.slice(0,300));el.click();return el.innerText;}''',cmd)
def path(*list):
 for cmd in list:button(cmd)
 if err:raise Exception(err[:3])
def skip():
 return p.evaluate('''()=>{let i=0;while(document.querySelector('.dialogue')&&i++<48){const el=document.querySelector('.option:not(:disabled)')||document.querySelector('[data-do=next]');el.click();}return i;}''')
def state(q):return p.evaluate('JSON.parse(localStorage.getItem("buhay.v2.slotauto")).data.'+q)
def go(k):
 path('open:map','go:'+k)
 if p.locator('.panel.travel').count():p.evaluate('document.querySelector(\'.panel.travel button[data-do^="travel:"]:enabled\').click()')
 assert state('loc')==k

def point(name):
 # Markers in the room are the honest way in: a player taps them.
 if p.locator('.panel').count():path('close')
 while p.locator('.dialogue').count():skip()
 p.wait_for_timeout(320)
 hit=p.evaluate('''t=>{const el=[...document.querySelectorAll('#markers .marker')].find(x=>(x.title||'')===t||(x.title||'').includes(t)||x.innerText.includes(t));if(!el)return false;el.click();return true}''',name)
 if not hit:
  p.keyboard.press('e')
  p.wait_for_selector('.panel.nearby',timeout=4000)
  cmd=p.evaluate('''t=>[...document.querySelectorAll('.nearby button[data-do^="hit:"]')].find(el=>el.innerText.includes(t)||(el.title||'').includes(t))?.dataset.do''',name);assert cmd,name;button(cmd)
 p.wait_for_function('''()=>document.querySelector('.panel,.dialogue')''',timeout=8000)

def layout(tag):
 overflow=p.evaluate('''()=>[...document.querySelectorAll('.menuList,.hud,.dialogue,.option,.panel,.content,.phonebody,.appicon,.slot,.smartphone,.phead,.words,.bottom,.title,.worktable')].filter(x=>x.offsetWidth&&((!['title','menuList'].includes(x.className)&&x.scrollWidth>x.offsetWidth+3)||x.getBoundingClientRect().left<-5||x.getBoundingClientRect().right>innerWidth+6||(x.className!=='worktable'&&x.getBoundingClientRect().bottom>innerHeight+5))).map(x=>[x.className,x.offsetWidth,x.scrollWidth,Math.round(x.getBoundingClientRect().bottom)])''')
 assert not overflow,(tag,overflow)

def inspect_ui():
 p.goto(url);p.wait_for_selector('.menuList');p.wait_for_timeout(300);snap('title');layout('title')
 p.locator('button[data-do="open:about"]').click();path('open:controls','back','open:credits','close');path('open:awards','close','open:chapters','close','open:gallery','close')
 path('open:settings');assert not p.locator('[data-do="open:voices"]').count()
 p.evaluate('''()=>{let el=document.querySelector('[data-setting="speed"]');el.value=100;el.dispatchEvent(new Event('input',{bubbles:true}));}''');path('close','new');p.wait_for_timeout(450);snap('first');layout('first')
 for k in range(9):button('next')
 p.wait_for_timeout(330);snap('pick');layout('pick');assert p.locator('.option').count()==3;button('pick:0');skip();p.wait_for_timeout(450);snap('walk');layout('walk');
 path('open:pause','open:stats','open:people','open:relation:l','close');path('open:bills','open:part:power');p.locator('#partial').fill('250');path('pay:power:part','open:ledger','back','open:plan','close');assert state('paid.power')==250
 for app in ['messages','contacts','calls','calendar','reminders','notifications','bills','journal','album','settings']:
  path('open:phone','open:'+app);layout(app)
  if app=='messages':path('open:thread:l','message:l');assert p.locator('.bubble').count()==3
  if app=='reminders':button('alarm:30')
  if app=='calendar':button('date:26')
  button('close')
 path('open:phone','open:contacts','open:contact:a','call:a');skip();assert state('calls[0].status')=='Outgoing'
 path('open:journal','open:silong')
 for num in [0,1]:
  button('survey:'+str(num));snap('plan'+str(num));layout('plan')
  for i in range(64):
   if not p.locator('[data-do="sv:hint"]').count():break
   button('sv:hint')
  assert state('plans['+str(num)+'].done');button('back')
 button('quest:1p');p.wait_for_selector('.dialogue',timeout=15000);skip();assert state('done["1p"].title')
 for app in ['prints','tiles','routes']:
  path('open:journal','open:studio','open:'+app,'puzzle:'+app+':1');layout(app);snap(app)
  if app=='tiles':path('puz:turn','puz:piece:0')
  else:path('puz:cell:0','puz:undo')
  for i in range(36):
   if not p.locator('[data-do="puz:hint"]').count():break
   button('puz:hint')
  assert state('solved.'+app+'[1].day')==1
  button('close')
 path('open:phone');snap('smartphone');path('close','open:map');layout('map');snap('map');button('close')
 point('Family photos');skip();path('open:journal','open:album','open:memory:photo','close');assert state('found.photo.d')
 go('market');point('Rice stall');path('vendor:coop','qty:rice:1','qty:eggs:1','qty:rice.1:1');snap('shop');layout('shop');button('buy:coop');assert state('stock.rice')==8;assert state('bags')==3;button('close');go('kitchen');assert state('bags')==0;point('Cook a meal');path('cook:eggs');skip();assert state('daily.meal')=='eggs'
 go('work');point('Shift desk');button('act:shift');skip();assert state('daily.shift')==1
 go('court');point('Shoot hoops');p.wait_for_timeout(220);snap('hoops');button('shoot');p.wait_for_function('!document.querySelector("#shootbtn").disabled');button('close');
 for k in ['terminal','jeep','school','store','street','diner','hall','clinic','mart','roof','room','home','bath']:
  go(k);p.wait_for_timeout(112);layout(k)
 assert state('stock.rice')==7;path('open:pause','open:save','saveslot:1','confirmed');p.reload();p.wait_for_selector('.menuList');button('continue');p.wait_for_timeout(400)
 if p.locator('.panel.recap').count():path('close')
 assert state('loc')=='bath';assert state('found.photo.d')==1
 assert not err,err[:2];print('PASS: all locations; phone, ledger, pantry, fieldwork, three puzzle UIs, shift, court, memory, refresh')

def responsive():
 for w,h in [(1440,900),(1024,640),(390,844),(360,740),(320,568),(844,390),(667,375)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(70);layout('roam'+str(w));
  for group in [['open:map'],['open:phone'],['open:pause','open:settings'],['open:journal','open:silong','survey:0'],['open:inventory'],['open:bills']]:
   path(*group);layout(str(w)+group[-1]);button('close')
  if w==390:snap('washed')
 def stacking():
  # Playwright's own hit test: every visible Close button must be the topmost
  # element at its centre, including dialogs stacked over other dialogs.
  def top(cmd='close'):
   return p.evaluate('''()=>{const bs=[...document.querySelectorAll('button[data-do="'''+cmd+'''"]')].filter(b=>b.offsetParent);
    return bs.map(b=>{const r=b.getBoundingClientRect();const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return b===el||b.contains(el)})}''')
  p.goto(url);p.wait_for_selector('.menuList');p.wait_for_timeout(300)
  p.locator('button[data-do="open:gallery"]').click();p.wait_for_timeout(350)
  assert all(top()),('gallery close not topmost',top())
  p.locator('button[data-do="close"]').last.click(timeout=3000);p.wait_for_timeout(250)
  assert p.locator('.panel').count()==0,'gallery should close'
  p.locator('button[data-do="open:settings"]').click();p.wait_for_timeout(250);path('close')
  p.locator('button[data-do="new"]').click();p.wait_for_timeout(500)
  if p.locator('.confirm').count():button('confirmed');p.wait_for_timeout(300)
  for seq in (['open:pause','open:save'],['open:pause','open:settings'],['open:phone']):
   path(*seq);p.wait_for_timeout(320)
   assert all(top()),('stacked close not topmost',seq,top())
   assert all(top('back')),('stacked back not topmost',seq,top('back'))
   path('close');p.wait_for_timeout(200)
  # closing the top layer must never leave the overlay holding an invisible one
  while p.locator('.panel,.smartphone').count():path('close');p.wait_for_timeout(150)
  assert p.locator('.panel,.smartphone').count()==0,'overlay left a hidden dialog'
  print('PASS: dialog stacking · newest panel on top, backdrop never steals the click')
 stacking()
 print('PASS: panels opened at 7 viewport sizes')

def audio_and_text():
 # Real AudioContext; the music engine is counted, no speech is expected at all.
 p.add_init_script('''(()=>{
 const AC=window.AudioContext;window.AudioContext=class extends AC{constructor(){super();window.audio=this;window.count=0;let f=this.createOscillator.bind(this);this.createOscillator=()=>{window.count++;return f()}}};})();''')
 p.goto(url);p.wait_for_selector('.menuList');assert not p.evaluate('!!window.audio')
 p.locator('button[data-do="open:settings"]').click();p.wait_for_timeout(250)
 assert p.locator('[data-do="open:voices"]').count()==0,'voice settings should be gone'
 assert p.locator('[data-setting="voiceVolume"]').count()==0,'speech slider should be gone'
 assert p.evaluate('!!window.speechSynthesis') and p.locator('[data-do="read"],[data-do="voicepause"],[data-do="open:voices"]').count()==0
 p.evaluate('''()=>{let el=document.querySelector('[data-setting="speed"]');el.value=100;el.dispatchEvent(new Event('input',{bubbles:true}))}''')
 path('close','new')
 if p.locator('.confirm').count():button('confirmed')
 p.wait_for_selector('#words');p.wait_for_timeout(400)
 assert p.locator('.talktools button').count()==1,'only history remains in the dialogue bar'
 assert p.evaluate("()=>!!window.speechSynthesis") and p.evaluate("()=>document.querySelectorAll('.speechbar,.read-aloud').length")==0,'no speech-ui leftovers'
 assert p.locator('[data-do="read"]').count()==0 and p.locator('[data-do="voicepause"]').count()==0
 path('next','next','next');path('open:history','close');p.wait_for_timeout(1200)
 assert p.evaluate('audio.state')=='running';assert p.evaluate('count')>15
 print('PASS: Web Audio oscillator scheduling: '+str(p.evaluate('count'))+' nodes; text-only dialogue with history; no speech controls anywhere')

def performance():
 p.goto(url);p.wait_for_selector('.menuList');button('continue');p.wait_for_timeout(400)
 if p.locator('.panel.recap').count():path('close')
 skip();p.wait_for_timeout(600);
 stats=p.evaluate('''async()=>{let n=0,orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...args){if(args[0].width===640&&args[1]===0&&args.length===3)n++;return orig.apply(this,args)};let a=performance.now();await new Promise(r=>setTimeout(r,2000));let b=performance.now();return {fps:Math.round(n*1000/(b-a)),heap:Math.round(performance.memory.usedJSHeapSize/1048576)}}''');print('Sampled exploration stage:',stats)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox']);p=b.new_page(viewport={'width':1366,'height':768},service_workers='block');p.set_default_timeout(4000);p.on('pageerror',lambda e:err.append(e.stack))
 try:inspect_ui();responsive();p.set_viewport_size({'width':1366,'height':768});audio_and_text();performance();assert not err,err[:3]
 except Exception as e:
  print('ERROR',err[:2],p.locator('body').inner_text()[-450:]);snap('oops');raise
 finally:b.close()
