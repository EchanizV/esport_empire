import assert from 'node:assert/strict';
import { createCareer, apply, enabledDisciplines } from '../packages/engine/engine';
import { motives } from '../packages/engine/market-decisions';

for (const game of enabledDisciplines) {
    const initial = createCareer({ name: 'Recette mercato', mode: 'new', game: game.id, cash: 100000, seed: 42 });
    const after = apply(initial, { type: 'advance', days: 7 });
    assert.equal(after.day, initial.day + 7, game.name);
    const bids = after.world!.bids.filter(b => b.motive);
    for (const bid of bids) {
        assert.ok(motives[bid.motive!]);
        assert.ok(Number.isFinite(bid.salary) && bid.salary >= 0);
        assert.ok(Number.isFinite(bid.fee) && bid.fee >= 0);
        const buyer = after.world!.clubs.find(c => c.id === bid.clubId);
        const player = after.players.find(p => p.id === bid.playerId);
        assert.ok(buyer && player && buyer.game === player.game, game.name);
    }
    console.log(game.name, bids.length);
}
