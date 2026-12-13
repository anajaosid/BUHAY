"""End-to-end browser test with normal game buttons. Supply a running static site.
Usage: python tests/browser.py http://localhost:8000/ [screenshot-folder]
Requires Playwright for Python, Chromium. Does not read real user data."""
import sys,time,os,traceback
from playwright.sync_api import sync_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8000/'
folder=sys.argv[2] if len(sys.argv)>2 else None
if folder:os.makedirs(folder,exist_ok=True)
errors=[];bad=[]
def snap(q):
 if folder:p.screenshot(path=os.path.join(folder,q+'.png'))
def state(k='slotauto'):return p.evaluate('k=>JSON.parse(localStorage.getItem("buhay.v2."+k))?.data',k)
def click(cmd):p.locator('button[data-do="'+cmd+'"]').last.click(timeout=3600)
def close():click('close')
def fast(cmd):p.evaluate('q=>{let el=document.querySelector(`button[data-do="${q}"]:not(:disabled)`);if(!el)throw Error("Missing input: "+q);el.click()}',cmd)
def playthrough():
 p.goto(URL);p.wait_for_selector('.menuList');p.evaluate('navigator.serviceWorker.ready.then(()=>true)');p.wait_for_timeout(300);snap('00menu')
 click('open:gallery');assert not p.locator('[data-do^="replay:"]').count();close()
 click('open:settings');p.evaluate('''()=>{let el=document.querySelector('[data-setting="speed"]');el.value=100;el.dispatchEvent(new Event('input',{bubbles:true}))}''');close();click('new');assert state()['cash']==8500;snap('01payday')
 # Manual slots, reload and recovery.
 for n in range(1,4):
  for k in ['open:pause','open:save','saveslot:'+str(n),'confirmed']:fast(k)
  assert state('slot'+str(n))['active']['id']=='1a'
 fast('next');fast('open:pause');fast('open:save');fast('saveslot:1');fast('confirmed');p.evaluate('localStorage.setItem("buhay.v2.slot1","{")');fast('open:pause');fast('open:load');assert 'Backup found' in p.locator('.content').inner_text();fast('loadslot:1');fast('confirmed');assert state()['cash']==8500
 p.reload();p.wait_for_selector('.menuList');click('continue');p.wait_for_timeout(400)
 if p.locator('.panel.recap').count():click('close')
 assert p.locator('.talkbox').count()
 # Drive all days via the objective, foot travel or jeepney and sleep buttons.
 visited=set();start=time.time();reported=[];dialogs=0;calls=0
 while time.time()-start<330:
  if errors:raise AssertionError(errors[:2]);
  kind=p.evaluate('''()=>{if(document.querySelector('.decision'))return 'final';if(document.querySelector('.incoming'))return 'call';if(document.querySelector('.dialogue'))return 'talk';if(document.querySelector('.panel.travel'))return 'move';if(document.querySelector('.panel.sleep'))return 'sleep';if(document.querySelector('[data-do=guide]'))return 'guide';return '?'}''')
  if kind=='final':break
  if kind=='call':calls+=1;fast('accept' if calls%2 else 'decline');continue
  if kind=='talk':
   id=p.evaluate('JSON.parse(localStorage.getItem("buhay.v2.slotauto")).data.active?.id');visited.add(id);s=state();day=s['day'];
   if day not in reported:
    reported.append(day);print('Day',day,'PHP',s['cash'],'scene',id,flush=True)
    if day in [5,12,19,26,31]:p.wait_for_timeout(300);snap('ch'+str(day))
   dialogs+=p.evaluate('''()=>{let i=0;while(document.querySelector('.dialogue')&&i<45){let el=document.querySelector('.option:not(:disabled)')||document.querySelector('[data-do=next]');el.click();i++;}return i;}''');continue
  if kind=='guide':
   if p.locator('[data-do=guide]').count():
    if state()['day']==1 and state()['step']==1:
     p.wait_for_timeout(440);snap('02home');p.keyboard.down('d');p.wait_for_timeout(300);p.keyboard.up('d');fast('open:phone');snap('phone');fast('open:messages');fast('open:thread:l');fast('message:l');close()
    fast('guide')
  elif kind=='move':p.evaluate('''()=>{let buttons=[...document.querySelectorAll('button[data-do^="travel:"]:not(:disabled)')];if(!buttons.length)throw Error('travel locked');(buttons.find(x=>x.dataset.do.endsWith('jeep'))||buttons[0]).click()}''')
  elif kind=='sleep':fast('sleep');continue
  else:raise Exception('Unknown screen')
  p.wait_for_function('''()=>document.querySelector('.panel.travel,.panel.sleep,.dialogue,.decision,.incoming')''',timeout=8000)
 else:raise Exception('Campaign timeout')
 assert len(reported)==31 and calls==7
 saved=state();assert saved['choice'];final=saved['cash'];print('31 days:',len(visited),'scenes,',dialogs,'dialogue clicks,',calls,'incoming calls,',round(time.time()-start,1),'sec. Last cash',final,flush=True)
 # Keep an independent save just before the choice.
 fast('open:pause');fast('open:save');fast('saveslot:3');fast('confirmed');snap('final')
 for k in ['loss','keep']:
  if k=='keep':
   fast('menu');fast('open:load');fast('loadslot:3');fast('confirmed');assert state()['choice']
  fast('final:'+k);fast('confirmed');s=state();assert s['ending']==k and s['cash']==(0 if k=='loss' else final);p.wait_for_timeout(460);snap(k+'1')
  if k=='loss':p.wait_for_selector('.filmBalance',timeout=5000);snap(k+'2')
  while p.locator('.dialogue').count():fast('next')
  assert p.locator('.endcard h1').inner_text().upper()==('HULING TAYA' if k=='loss' else 'MAY BUKAS PA');snap(k+'3')
 fast('menu');fast('open:gallery');assert p.locator('[data-do^="replay:"]').count()==2
 for k in ['loss','keep']:
  original=p.evaluate('localStorage.getItem("buhay.v2.slotauto")');fast('endinfo:'+k+':people');fast('open:relation:a');fast('back');fast('back');fast('endinfo:'+k+':transcript');fast('back');fast('endinfo:'+k+':decisions');fast('back');fast('replay:'+k)
  if k=='loss':fast('beginEnd')
  fast('finish');fast('toGallery');assert original==p.evaluate('localStorage.getItem("buhay.v2.slotauto")')
 print('Both outcomes and read-only gallery replay passed.',flush=True)
 # Full service worker reload while the network is disabled.
 p.context.set_offline(True);p.reload();p.wait_for_selector('.menuList',timeout=12000);fast('continue');p.wait_for_timeout(400)
 if p.locator('.panel.recap').count():fast('close')
 assert p.locator('.endcard').count();fast('menu');fast('open:chapters');fast('chapter:4');fast('confirmed');p.wait_for_selector('.objective');assert state()['day']==14;fast('open:pause');fast('open:save');fast('saveslot:2');fast('confirmed');assert state('slot2')['day']==14;print('Offline reload, chapter checkpoint and save passed. JS heap MiB:',p.evaluate('Math.round(performance.memory.usedJSHeapSize/1048576)'))
 assert not errors,errors[:3];assert not bad,bad[:3];print('PASS: no browser exceptions or failed HTTP responses.')
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox']);p=b.new_page(viewport={'width':1280,'height':720});p.set_default_timeout(8500);p.on('pageerror',lambda err:errors.append(err.stack));p.on('response',lambda r:bad.append((r.status,r.url)) if r.status>399 else None)
 try:playthrough()
 except Exception as ex:
  print('ERRORS',errors[:4],bad[:3]);print(p.locator('body').inner_text()[:550]);snap('failure');raise
 finally:b.close()
