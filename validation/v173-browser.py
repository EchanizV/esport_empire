from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1] / 'apps/web/src'
entry=(root/'styles.scss').read_text();css=''
for name in re.findall(r'@use "([^"]+)";',entry):
 f=root/Path(name).parent/('_'+Path(name).name+'.scss');s=f.read_text()
 if name.endswith('tokens'):
  variables=dict(re.findall(r'^\$([\w-]+):\s*([^;]+);',s,re.M));s=re.sub(r'^\$[\w-]+:\s*[^;]+;\s*','',s,flags=re.M);s=re.sub(r'#\{\$([\w-]+)\}',lambda m:variables[m.group(1)],s)
 css+=re.sub(r'^//[^\n]*','',s,flags=re.M)+'\n'
css+=re.sub(r'@use "[^"]+";|^//[^\n]*','',entry,flags=re.M)
# Use complete cascade and same modal markup/classes with Angular expressions replaced by representative values.
src=(root/'app.html').read_text();dlg=re.search(r'<dialog #recruitContractDialog.*?</dialog>',src,re.S).group(0)
assert '(change)="setProjectTerm(x.key,$event)"' in dlg
terms=[('Ouverture aux offres de ligue supérieure',0),('Cours d’anglais (forfait de formation)',300),('Aide à l’installation',400),('Matériel et équipement',250),('Programme de mentorat avec le coach',150)]
rows=''.join(f'<label class="inline-check"><input type="checkbox" id="choice-{i}" data-cost="{cost}"><span class="project-term-copy"><strong>{label}</strong><small>{cost} €</small></span></label>' for i,(label,cost) in enumerate(terms))
dlg=re.sub(r'<label class="inline-check" \*ngFor="let x of projectOptions".*?</label>',rows,dlg)
dlg=re.sub(r'\{\{[^}]+\}\}', 'Exemple',dlg)
dlg=dlg.replace('#recruitContractDialog','id="dialog"');dlg=dlg.replace('aria-label="Fermer la négociation"','aria-label="Fermer la négociation" id="close" onclick="this.closest(\'dialog\').close()"')
dlg=dlg.replace('Budget complémentaire à la signature : <b>Exemple</b>','Budget complémentaire à la signature : <b id="cost">0 €</b>')
dlg=dlg.replace('(click)="submitRecruit()"','id="send"')
html=f'''<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width, initial-scale=1"><style>{css}</style><body><div class="app-shell" style="--accent:#a5a8ff;--glow:#25264b;--panel:#151e2d"><header>Esport Empire</header><div class="layout"><aside>Navigation</aside><main style="min-height:1800px"><button id="open" onclick="document.querySelector('dialog').showModal()">Négocier</button><section><label class="inline-check"><input id="outside" type="checkbox">Autre case</label></section>{dlg}</main></div></div><script>document.querySelectorAll('.project-terms input').forEach(e=>e.addEventListener('change',()=>{{document.querySelector('#cost').textContent=[...document.querySelectorAll('.project-terms input:checked')].reduce((n,x)=>n+Number(x.dataset.cost),0)+' €';}}));</script></body></html>'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(390,844),(768,768),(1158,954),(1440,900),(1920,1080)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_content(html);page.locator('#open').click()
  box=page.locator('#dialog').bounding_box();assert abs(box['x']+box['width']/2-w/2)<2,(w,box);assert abs(box['y']+box['height']/2-h/2)<2,(h,box)
  assert box['x']>=0 and box['y']>=0
  assert page.locator('#send').bounding_box()['y']+page.locator('#send').bounding_box()['height']<=h
  for i in range(5):
   inp=page.locator(f'#choice-{i}');r=inp.bounding_box();assert r['width']==18 and r['height']==18,(i,r)
   inp.locator('..').locator('strong').click();assert inp.is_checked();assert inp.evaluate('(e)=>getComputedStyle(e).appearance') in ('auto','checkbox')
  assert page.locator('#cost').inner_text()=='1100 €'
  page.locator('#choice-1').focus();page.keyboard.press('Space');assert not page.locator('#choice-1').is_checked();assert page.locator('#cost').inner_text()=='800 €'
  assert page.locator('#send').bounding_box()['y']+page.locator('#send').bounding_box()['height']<=h
  if w==1158: page.screenshot(path='/tmp/ee173-modal.png')
  page.keyboard.press('Escape');assert not page.locator('#dialog').evaluate('(d)=>d.open');page.locator('#outside').check();assert page.locator('#outside').is_checked();assert page.locator('#outside').bounding_box()['height']==18
  print(f'{w}x{h}: centrage, 5 cases 18x18, clics sur libellés, clavier, total, footer, Escape, case hors modal : OK');page.close()
 b.close()
