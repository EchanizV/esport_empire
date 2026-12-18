from pathlib import Path
import re, json, subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1] / 'apps/web/src'
entry=(root/'styles.scss').read_text();css=''
for name in re.findall(r'@use "([^"]+)";',entry):
 f=root/Path(name).parent/('_'+Path(name).name+'.scss');s=f.read_text()
 if name.endswith('tokens'):
  variables=dict(re.findall(r'^\$([\w-]+):\s*([^;]+);',s,re.M));s=re.sub(r'^\$[\w-]+:\s*[^;]+;\s*','',s,flags=re.M);s=re.sub(r'#\{\$([\w-]+)\}',lambda m:variables[m.group(1)],s)
 css+=re.sub(r'^//[^\n]*','',s,flags=re.M)+'\n'
css+=re.sub(r'@use "[^"]+";|^//[^\n]*','',entry,flags=re.M)
# Remove Sass-only forced-colors nesting is not needed: modern Chromium supports native nesting.
src=(root/'app.html').read_text();dlg=re.search(r'<dialog #recruitContractDialog.*?</dialog>',src,re.S).group(0)
assert '(click)="toggleProjectTerm(x.key)"' in dlg
assert '[attr.aria-checked]="recruitOffer.project[x.key]===true"' in dlg
terms=[('higherLeague','Ouverture aux offres de ligue supérieure',0),('english','Cours d’anglais (forfait de formation)',300),('relocation','Aide à l’installation',400),('equipment','Matériel et équipement',250),('mentoring','Programme de mentorat avec le coach',150)]
rows=''.join(f'<button type="button" class="project-term" role="checkbox" aria-checked="false" data-key="{key}" data-cost="{cost}"><span class="project-term-check" aria-hidden="true"></span><span class="project-term-copy"><strong>{label}</strong><small>{cost} €</small></span></button>' for key,label,cost in terms)
dlg=re.sub(r'<button type="button" class="project-term".*?</button>',rows,dlg,count=1)
dlg=re.sub(r'\{\{[^}]+\}\}', 'Exemple',dlg)
dlg=dlg.replace('#recruitContractDialog','id="dialog"');dlg=dlg.replace('aria-label="Fermer la négociation"','aria-label="Fermer la négociation" id="close" onclick="this.closest(\'dialog\').close()"')
dlg=dlg.replace('<b aria-live="polite">Exemple</b>','<b id="cost" aria-live="polite">0 €</b>').replace('(click)="submitRecruit()"','id="send"')
# Transpile the actual helper; the fixture supplies the Angular bindings, not a running Angular app.
helper=(root/'ui/project-selection.ts').read_text()
js=subprocess.check_output(['node','-e',"const ts=require(process.argv[1]);let src=require('fs').readFileSync(0,'utf8');process.stdout.write(ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)",subprocess.check_output(['npm','root','-g'],text=True).strip()+'/typescript'],input=helper,text=True)
html=f'''<!doctype html><html lang="fr"><meta name="viewport" content="width=device-width, initial-scale=1"><style>{css}</style><body><div class="app-shell" style="--accent:#a5a8ff;--glow:#25264b;--panel:#151e2d"><header>Esport Empire</header><div class="layout"><aside>Navigation</aside><main style="min-height:1800px"><button id="open" onclick="document.querySelector('dialog').showModal()">Négocier</button><section><label class="inline-check"><input id="outside" type="checkbox">Autre case</label></section>{dlg}</main></div></div><script>const exports={{}};{js};let terms={{}};const buttons=[...document.querySelectorAll('.project-term')];buttons.forEach(b=>b.addEventListener('click',()=>{{terms=exports.toggleProjectSelection(terms,b.dataset.key);buttons.forEach(e=>e.setAttribute('aria-checked',String(terms[e.dataset.key]===true)));document.querySelector('#cost').textContent=buttons.filter(e=>terms[e.dataset.key]).reduce((n,e)=>n+Number(e.dataset.cost),0)+' €';}}));</script></body></html>'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(390,844),(768,768),(1158,954),(1440,900),(1920,1080)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_content(html);page.locator('#open').click()
  box=page.locator('#dialog').bounding_box();assert abs(box['x']+box['width']/2-w/2)<2,(w,box)
  for i in range(5):
   btn=page.locator('.project-term').nth(i)
   mark=btn.locator('.project-term-check');r=mark.bounding_box();assert r['width']==20 and r['height']==20,(i,r)
   btn.locator('strong').click();assert btn.get_attribute('aria-checked')=='true';assert mark.evaluate('(e)=>getComputedStyle(e,"::after").content')!='none'
  assert page.locator('#cost').inner_text()=='1100 €'
  btn=page.locator('.project-term').nth(1);btn.focus();page.keyboard.press('Space');assert btn.get_attribute('aria-checked')=='false';assert page.locator('#cost').inner_text()=='800 €'
  btn.locator('.project-term-check').click();assert btn.get_attribute('aria-checked')=='true';assert page.locator('#cost').inner_text()=='1100 €'
  btn.evaluate('(b)=>b.disabled=true');assert btn.is_disabled();assert page.locator('#send').bounding_box()['y']+page.locator('#send').bounding_box()['height']<=h
  if w==1158: page.screenshot(path='/tmp/ee177-modal.png')
  page.keyboard.press('Escape');assert not page.locator('#dialog').evaluate('(d)=>d.open');outside=page.locator('#outside');outside.check();assert outside.is_checked();assert outside.bounding_box()['height']==18;assert outside.evaluate('(e)=>getComputedStyle(e).appearance')=='none'
  print(f'{w}x{h}: cartes, coche, clic texte et carré, clavier, budget, désactivation, footer et case globale OK');page.close()
 b.close()
