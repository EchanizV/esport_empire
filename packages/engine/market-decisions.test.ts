import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseTarget } from './market-decisions';
import { createCareer, apply } from './engine';
import { deadlines } from './deadlines';
import { actionCounts } from '../../apps/web/src/ui/action-counts';

const veteran = {id:'a',salary:10000,role:'Top',rating:82,potential:82,buyout:0,club:''};
const rookie = {...veteran,id:'b',rating:70,potential:96,salary:7000};
const value = {...veteran,id:'c',rating:73,potential:74,salary:1000};
const pool = [rookie,value,veteran];
test('Chaque projet sportif sélectionne son profil sans modifier le vivier',()=>{
    for (const [strategy,expected] of [['formation',rookie],['performance',veteran],['rentabilité',value]] as const) {
        for (const input of [pool,[...pool].reverse()])
            assert.equal(chooseTarget(input,[veteran],strategy,80000)?.player.id,expected.id);
    }
    assert.equal(pool[0],rookie);
});
test('Poste vacant, engagements futurs et indemnité',()=>{
    const missing = {...value,role:'Mid'};
    assert.equal(chooseTarget([veteran,missing],[veteran],'performance',80000)?.motive,'vacancy');
    assert.equal(chooseTarget([{...missing,club:'other',buyout:90000}],[],'formation',80000),undefined);
    assert.equal(chooseTarget([veteran],[],'performance',40000),undefined);
    assert.equal(chooseTarget([veteran],[],'performance',40000,true)?.player,veteran);
});
test('Une ancienne offre sans équipe apparaît dans la bonne division et arrête la simulation',()=>{
    const s = createCareer({mode:'existing',club:'NOVA Esports',game:'0',seed:42});
    const p = s.players.find(x=>x.club==='SELF')!;
    const b = {id:'old',teamId:'',seller:'SELF',clubId:s.world!.clubs[0].id,playerId:p.id,
        expires:s.day,day:s.day,fee:20000,salary:3000,status:'pending'};
    s.world!.bids.push(b);
    assert.equal(actionCounts(s,p.divisionId!)['Marché mondial'],1);
    assert.equal(actionCounts(s,'other')['Marché mondial'],0);
    assert.equal(deadlines(s,0).find(x=>x.id===b.id)?.amount,b.fee);
    assert.equal(apply(s,{type:'advance',days:7,stopOnDecision:true}).day,s.day);
    b.status='refused';
    assert.ok(!deadlines(s).some(x=>x.id===b.id));
});
