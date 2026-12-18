from pathlib import Path
import re
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'apps/web/src'
src=(root/'app.html').read_text(); start=src.index('<ng-container *ngIf="tab===\'Détections & essais\'">'); end=src.index('\n</ng-container>',src.index('<dialog #recruitContractDialog',start))+len('\n</ng-container>'); template=src[start:end]
class Check(HTMLParser):
 def __init__(self):super().__init__();self.stack=[]
 def handle_starttag(self,t,a):
  if t not in {'input','img','br','hr','meta','link','source','wbr','col','area','base','embed','param','track'}:self.stack.append(t)
 def handle_endtag(self,t):
  assert self.stack and self.stack[-1]==t,(t,self.stack[-5:]);self.stack.pop()
c=Check();c.feed(template);assert not c.stack,c.stack
assert template.count('class="recruit-workspace-tabs"')==1
for view in ['detection','tryouts','interviews']:assert f'*ngIf="recruitView===\'{view}\'"' in template
assert template.index('<dialog #recruitContractDialog')>template.index('Historique des réunions')
entry=(root/'styles.scss').read_text();css=''
for name in re.findall(r'@use "([^"]+)";',entry):
 f=root/Path(name).parent/('_'+Path(name).name+'.scss');s=f.read_text()
 if name.endswith('tokens'):
  variables=dict(re.findall(r'^\$([\w-]+):\s*([^;]+);',s,re.M));s=re.sub(r'^\$[\w-]+:\s*[^;]+;\s*','',s,flags=re.M);s=re.sub(r'#\{\$([\w-]+)\}',lambda m:variables[m.group(1)],s)
 css+=re.sub(r'^//[^\n]*','',s,flags=re.M)+'\n'
css+=re.sub(r'@use "[^"]+";|^//[^\n]*','',entry,flags=re.M)
# Representative HTML of the actual class structure, not an Angular end-to-end run.
nav=re.search(r'<div class="recruit-workspace-tabs".*?</div>',template,re.S).group(0)
nav=re.sub(r'\{\{[^}]+\}\}','3',nav);nav=re.sub(r' \[(?:[^\]]+)\]="[^"]*"| \*ngIf="[^"]*"| \(click\)="[^"]*"','',nav)
card='<article class="recruit-candidate-card"><div><button class="text-link">Fableet</button> <span class="tag">Candidature spontanée</span><p>Jungle · 18 ans · France</p><small>Challenger · 1 200 · 500 € / mois</small></div><div class="action-row"><button class="ghost">Inviter individuellement</button><button class="ghost">Retenir pour le collectif</button></div></article>'
html=f'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>{css}</style><div class="app-shell" style="--accent:#a5a8ff;--panel:#151e2d"><main style="padding:16px;max-width:100%"><section class="recruit-workspace-header"><h2>Centre de recrutement</h2><label>Équipe concernée<select><option>NOVA Esports · League of Legends</option></select></label></section>{nav}<section><h2>Invitations à tryout</h2><div class="recruit-candidate-grid">{card*5}</div></section></main></div>'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w in [390,768,1440]:
  page=b.new_page(viewport={'width':w,'height':900});page.set_content(html);page.locator('.recruit-workspace-tabs button').nth(1).evaluate("e=>e.classList.add('chosen')")
  assert page.locator('.recruit-workspace-tabs button').count()==3
  for e in page.locator('.recruit-workspace-tabs button,.recruit-candidate-card').all():
   r=e.bounding_box();assert r['x']>=-1 and r['x']+r['width']<=w+1,(w,r)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  print(f'{w}px: trois onglets, cartes candidats et absence de débordement : OK');page.close()
 b.close()
print('Structure du template recrutement : OK')
