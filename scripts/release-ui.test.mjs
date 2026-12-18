import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const readSource = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const featureNames = readdirSync(new URL('../apps/web/src/features/', import.meta.url));
const featureHtml = (name) => readSource(`apps/web/src/features/${name}/${name}.component.html`);
// Legacy assertions inspect all templates, regardless of component ownership.
const read = (path) => path === 'apps/web/src/app.html'
    ? [readSource(path), ...featureNames.map(featureHtml)].join('\n').replace(/\bvm\./g, '')
    : readSource(path);
test('la page des réseaux contient uniquement la commande de publication globale', () => {
    const html = read('apps/web/src/app.html');
    assert.equal([...html.matchAll(/\(click\)="act\('social-post-all',/g)].length, 1);
    assert.doesNotMatch(html, /\(click\)="act\('social-post',|Publier \(1 fois|1 fois \/ semaine \/ plateforme/);
    assert.match(html, /Publier sur toutes les plateformes/);
    assert.match(html, /\[disabled\]="busy \|\| socialRemaining===0"/);
    assert.match(html, /Tout est publié aujourd’hui/);
});
test('le serveur et le frontend utilisent le même identifiant de version, HTML non mis en cache', () => {
    const pkg = JSON.parse(read('package.json'));
    assert.match(read('packages/engine/release-version.ts'), new RegExp(`RELEASE_VERSION\\s*=\\s*'${pkg.version.replaceAll('.', '\\.')}'`));
    assert.match(read('apps/web/src/main.ts'), /readonly release\s*=\s*RELEASE_VERSION/);
    assert.match(read('apps/api/src/main.ts'), /@Get\('version'\)\s+version\(\)\s*\{\s*return\s*\{\s*version:\s*RELEASE_VERSION,\s*socialPublishing:\s*'daily-all'\s*\}/);
    assert.match(read('apps/api/src/main.ts'), /setHeaders\(res,\s*file\)[\s\S]*?Cache-Control',\s*'no-store'/);
    assert.equal(JSON.parse(read('angular.json')).projects.web.architect.build.options.outputHashing, 'all');
});

test('les interpolations du calendrier ne contiennent pas de pseudo-balises HTML', () => {
    const html = read('apps/web/src/app.html');
    const interpolations = [...html.matchAll(/\{\{([\s\S]*?)\}\}/g)].map(m => m[1]);
    assert.ok(interpolations.length > 0);
    for (const expression of interpolations) assert.doesNotMatch(expression, /<[A-Za-z_$]/, `Interpolation ambiguë: ${expression}`);
    assert.equal(interpolations.filter(e => e.includes('d.splitStart > s.day')).length, 2);
});

test('éditeur de compétitions : formats, modification et sélection explicite des adversaires', () => {
    const html = read('apps/web/src/app.html'), ts = read('apps/web/src/main.ts');
    assert.match(html, /value="double">Championnat aller-retour/);
    assert.match(html, /value="cup">Coupe à élimination directe/);
    assert.match(html, /\(click\)="editCustom\(c\)"/);
    assert.match(html, /\(click\)="toggleCustomOpponent\(c.id,!customOpponents.includes\(c.id\)\)"/);
    assert.match(ts, /this.customEditId\s*\?\s*'custom-edit'\s*:\s*'custom-create'/);
    assert.match(html, /\[\(ngModel\)\]="editCash"/);
    assert.match(html, /\[\(ngModel\)\]="editStrategy"/);
});
test('V2 : match interactif, calendrier, programme et contre-offre accessibles', () => {
    const html = read('apps/web/src/app.html');
    for (const a of ['live-step', 'live-cancel', 'seasonal-calendar']) assert.ok(html.includes(`act('${a}'`));
    assert.match(html, /\(click\)="startLive\(\)"/);
    assert.match(html, /\(ngModelChange\)="changeWeek\(i,\$event\)"/);
    assert.match(html, /\(click\)="sendSponsorCounter\(\)"/);
});
test('sponsors : motifs visibles avant démarchage et signature, secteur des contrats affiché', () => {
    const html = read('apps/web/src/app.html'), ts = read('apps/web/src/main.ts');
    assert.match(html, /\*ngFor="let reason of sponsorConflicts"/);
    assert.match(html, /\*ngFor="let reason of sponsorOfferConflicts\(x\)"/);
    assert.match(html, /\{\{sponsorSector\(x.brandId\)\}\}/);
    assert.match(ts, /get sponsorConflicts\(\)[\s\S]*?sponsorConflictReasons/);
});
test('Imperial Neon: palette, assets and navigation source linked', () => {
    const styles = read('apps/web/src/styles/layout/_imperial-neon.scss');
    for (const color of ['#090d19', '#0c1120', '#11182a', '#182238', '#2a3752', '#f3f6ff', '#a4b2cc', '#31d9ff', '#287cff', '#b387ff', '#ffc857', '#48d6a2', '#ffba68', '#ff7189']) assert.ok(styles.includes(color));
    assert.match(read('apps/web/src/styles.scss'), /@use "styles\/layout\/imperial-neon"/);
    assert.match(read('apps/web/src/app.html'), /organizationName\(c\)/);
    assert.ok(read('apps/web/src/assets/imperial-neon/logo.svg').includes('<svg'));
    assert.equal(JSON.parse(read('angular.json')).projects.web.architect.build.options.assets[0].input, 'apps/web/src/assets');
});
test('Imperial Neon: brand component used by both career and welcome layouts', () => {
    const html = read('apps/web/src/app.html');
    assert.match(html, /<ee-brand \[release\]="release"><\/ee-brand>/);
    assert.match(html, /<ee-brand \[large\]="true"><\/ee-brand>/);
    assert.match(read('apps/web/src/main.ts'), /imports: \[CommonModule, FormsModule, BrandComponent/);
    assert.match(read('apps/web/src/ui/brand.component.html'), /assets\/studio\/crest\.png/);
    assert.match(read('apps/web/src/ui/brand.component.ts'), /assets\/imperial-neon\/logo\.svg/);
});
test('V2.1.1 : marché, comparaison et suspension accessibles', () => {
    const html = read('apps/web/src/app.html'), ts = read('apps/web/src/main.ts');
    assert.match(ts, /brandAvailableInMarket\(b, market\)/);
    assert.match(html, /Masquer les marques internationales/);
    assert.match(html, /Comparer les offres commerciales/);
    assert.match(html, /\*ngFor="let x of sponsorComparison"/);
    assert.equal([...html.matchAll(/act\('inbound-settings'/g)].length, 2);
    assert.match(html, /Clôturer et vider le vivier/);
    assert.doesNotMatch(html, /les candidats restent dans Tryouts/);
});
test('V2.1.2 : coût fabricant calculé, seuils et budgets visibles, transferts filtrés avant rendu', () => {
    const html = read('apps/web/src/app.html'), ts = read('apps/web/src/main.ts');
    assert.doesNotMatch(html, /\[\(ngModel\)\]="product.cost"/);
    assert.match(html, /COÛT UNITAIRE CALCULÉ/);
    assert.match(html, /sponsorRequiredFans\(brand,sponsorKind\)/);
    assert.match(html, /sponsorAudienceError/);
    assert.match(html, /\*ngFor="let b of clubTransferOffers"/);
    assert.doesNotMatch(html, /\*ngFor="let b of s\.world\?\.bids/);
    assert.match(html, /Offres reçues \(ventes\)/);
    assert.match(ts, /return clubTransferOffers\(/);
});

test('V2.1.7 : boutique, renouvellements, financement et croissance accessibles', () => {
    const html = read('apps/web/src/app.html'), ts = read('apps/web/src/main.ts');
    for (const action of ['commercial-renew','commercial-grant-request','commercial-grant-accept','commercial-grant-cancel']) assert.ok(html.includes(`act('${action}'`));
    for (const field of ['product.edition','product.playerId','sponsorManufacturing','sponsorCounterManufacturing','tenderMarket','tenderCategory']) assert.ok(html.includes(`[(ngModel)]="${field}"`));
    assert.match(html, /Progression organique et historique hebdomadaire/);
    assert.match(ts, /merchandiseQuote\(this.state, this.product.productId, this.product.qty, this.product.scope, this.product.edition, this.product.playerId\)/);
});

test('V2.2.0 : navigation supporters, accords, billetterie et profils reliés', () => {
    const html = read('apps/web/src/app.html'), ts = read('apps/web/src/main.ts');
    for (const action of ['fan-ambassador-request','fan-ambassador-confirm','fan-ambassador-cancel','fan-event-plan','fan-event-cancel','fan-membership']) assert.ok(html.includes(`act('${action}'`));
    assert.match(ts, /\['♡', 'Supporters'\]/);
    assert.match(html, /ABONNÉS SIMULÉS/);
    assert.match(html, /fanEventQuote as q/);
    assert.match(read('apps/web/src/styles.scss'), /@use "styles\/pages\/supporters"/);
});


test('V2.2.1 : huit vues indépendantes limitent la taille du contrôle Angular', () => {
    const root = readSource('apps/web/src/app.html');
    assert.ok(root.split('\n').length < 3800);
    assert.equal(featureNames.length, 8);
    for (const name of featureNames) {
        const source = readSource(`apps/web/src/features/${name}/${name}.component.ts`);
        assert.ok(root.includes(`<ee-${name}`));
        assert.match(root, new RegExp(`<ee-${name}[^>]*\\[vm\\]="this"`));
        assert.match(source, /standalone: true/);
        assert.match(source, /imports: \[CommonModule, FormsModule/);
        assert.match(source, /import type \{ App \}/);
        assert.match(source, /vm!: App/);
        assert.ok(featureHtml(name).split('\n').length < 800);
    }
    assert.equal(JSON.parse(readSource('apps/web/tsconfig.json')).angularCompilerOptions.strictTemplates, true);
});
test('V2.2.1 : les fenêtres et la prévisualisation financière restent dans la même portée', () => {
    const market = featureHtml('world-market');
    assert.match(market, /#financePreview/);
    assert.equal([...market.matchAll(/\*ngTemplateOutlet="financePreview/g)].length, 4);
    assert.match(featureHtml('chat-windows'), /vm\.sendChat\(\)/);
    assert.match(featureHtml('chat-windows'), /vm\.sendPerson\(\)/);
    assert.match(readSource('apps/web/src/app.html'), /#recruitContractDialog/);
    assert.match(readSource('apps/web/src/main.ts'), /@ViewChild\('recruitContractDialog'\)/);
});

test('Arène : raccourcis et synthèse du club', () => {
    const root = readSource('apps/web/src/app.html');
    assert.equal(root.match(/class="ghost metric"/g)?.length, 4);
    for (const page of ['Finances','Supporters','Divisions','Effectifs']) {
        assert.ok(root.includes(`class="ghost metric" (click)="navigate('${page}')"`));
    }
    assert.ok(readSource('apps/web/src/ui/navigation.component.ts').includes('aria-keyshortcuts'));
    assert.equal((root.match(/<td data-label=/g) ?? []).length,11);
});

test('Arène : les ressources de la feuille de style sont embarquées', () => {
    const style = readSource('apps/web/src/styles/_studio.scss');
    const icons = ['wallet','users','layers','gamepad-2','mail','settings-2','arrow-up-right','check','shield','calendar','search'];
    for (const file of ['display.woff2','ui.woff2','arena.png','crest.png', ...icons.map(i=>i+'.svg')]) {
        assert.ok(readFileSync(new URL('../apps/web/src/assets/studio/'+file,import.meta.url)).length > 100);
    }
    assert.match(style,/\.player-list td.*:before/);
});
