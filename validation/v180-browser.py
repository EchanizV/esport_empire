# Representative HTML using all project styles. This is not an Angular/Sass build.
from pathlib import Path
import re, json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'apps/web/src'; css=''
for name in re.findall(r'@use "([^"]+)";', (root/'styles.scss').read_text()):
 p=root/Path(name).parent/('_'+Path(name).name+'.scss'); text=p.read_text()
 if name.endswith('tokens'):
  variables=dict(re.findall(r'^\$([\w-]+):\s*([^;]+);',text,re.M));text=re.sub(r'^\$[\w-]+:\s*[^;]+;\s*','',text,flags=re.M);text=re.sub(r'#\{\$([\w-]+)\}',lambda m:variables[m.group(1)],text)
 css+=re.sub(r'^\s*//[^\n]*','',text,flags=re.M)+'\n'
header='<header><div class="brand"><span class="brand-mark">EE</span><div><span class="brand-name">ESPORT <b>EMPIRE</b></span><small>CAREER MANAGEMENT · 1.8.0</small></div></div><label class="appearance-select">Thème <select><option>Empire</option></select></label><div class="header-info"><span class="header-date"><small>CALENDRIER · J28</small><b>27 octobre 2026</b></span><strong class="cash-chip">17 250 €</strong><button>Continuer +1 j →</button><button>+7 j</button><button class="ghost">Jusqu’à décision</button><button class="ghost">Quitter</button></div></header>'
nav='<aside><button class="ghost mobile-nav-toggle" aria-expanded="false">☰ Menu</button><div class="club-emblem">NV</div><h3>NOVA Esports</h3><div class="active-context"><small>MON ÉQUIPE ACTIVE</small><select><option>League of Legends</option></select></div><ee-navigation><nav><div class="nav-group"><button class="nav-toggle">MON CLUB</button><div class="nav-children">'+''.join('<button'+(' class="active"' if n=='Réseaux & streaming' else '')+'>'+n+'</button>' for n in ['Accueil','Messagerie','Effectifs','Finances','Personnel','Réseaux & streaming'])+'</div></div></nav></ee-navigation></aside>'
metrics='<div class="social-metrics">'+''.join(f'<div><small>{k}</small><strong>{v}</strong></div>' for k,v in [('ABONNÉS CUMULÉS','2 405'),('PUBLICATIONS','280'),('VUES CUMULÉES','28 345'),('AUJOURD’HUI','10 / 10')])+'</div>'
media='<section class="social-overview"><div class="section-heading"><div><small>COMMUNICATION DU CLUB</small><h2>Comptes officiels</h2></div><button class="ghost">Gérer le Community Manager</button></div>'+metrics+'<div class="social-automation"><div><small>PUBLICATION QUOTIDIENNE</small><h3>Camille Martin</h3><p>Compétence 72/100 · 700 € / mois · Automatisation active</p></div><div class="social-actions"><label>Stratégie<select><option>Régularité</option><option>Croissance de l’audience</option></select></label><button class="ghost">Mettre en pause</button><button disabled>Tout est publié aujourd’hui</button></div></div><div class="tablewrap"><table><thead><tr><th>Plateforme</th><th>Abonnés</th><th>Publications</th><th>Vues</th><th>État du jour</th></tr></thead><tbody>'+''.join(f'<tr><td><strong>{n}</strong></td><td>245</td><td>28</td><td>2 834</td><td><span class="social-status done">Publié</span></td></tr>' for n in ['Twitch','YouTube','X','TikTok','Instagram','Bilibili','Douyu','Huya','CHZZK','SOOP'])+'</tbody></table></div></section>'
dashboard='<div class="dashboard-metrics">'+''.join(f'<section><small>{k}</small><h2>{v}</h2><i class="metric-line"></i></section>' for k,v in [('TRÉSORERIE','17 250 €'),('SUPPORTERS','400'),('DIVISIONS','1'),('JOUEURS','5')])+'</div><div class="dashboard-grid"><section><h2>Prochaine rencontre</h2><p>Début du split dans 35 jours</p><button>Calendrier</button></section><section><h2>Effectif</h2><p>5/5 joueurs</p><button class="ghost">Gérer</button></section></div>'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 results=[]
 for w,h in [(390,844),(768,900),(1024,768),(1440,900),(1920,1080)]:
  page=browser.new_page(viewport={'width':w,'height':h})
  for name,body in [('Réseaux & streaming',media),('Accueil',dashboard)]:
   page.set_content(f'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>{css}</style><div class="app-shell">{header}<div class="layout">{nav}<main><div class="page-hero"><div class="eyebrow">NOVA ESPORTS / MOBA</div><h1>{name}</h1><p>League of Legends · Jour 28</p></div>{body}</main></div></div>')
   res=page.evaluate('''() => ({doc:document.documentElement.scrollWidth,hero:document.querySelector('.page-hero').getBoundingClientRect().height,nav:getComputedStyle(document.querySelector('ee-navigation')).display,metrics:document.querySelector('.social-metrics')?getComputedStyle(document.querySelector('.social-metrics')).gridTemplateColumns:null})''')
   assert res['doc']<=w+1,(w,name,res)
   assert res['hero']<135,(w,name,res)
   if w<=900:
    assert res['nav']=='none';page.evaluate("document.querySelector('aside').classList.add('mobile-nav-open')");assert page.locator('ee-navigation').is_visible();assert page.evaluate('document.documentElement.scrollWidth')<=w+1;page.evaluate("document.querySelector('aside').classList.remove('mobile-nav-open')")
   if w==1440 and name.startswith('Réseaux'):page.screenshot(path='/tmp/ee180-social.png',full_page=True)
   results.append({'width':w,'page':name,**res})
  page.close()
 browser.close()
 print(json.dumps(results,ensure_ascii=False,indent=2))
