import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectCost, validateProject } from '../../../../packages/engine/project-terms';
import { updateProjectSelection, toggleProjectSelection } from './project-selection';

test('V1.7.3 : selection et deselection cumulables sans muter le contrat', () => {
    const initial = { higherLeague: true };
    const first = updateProjectSelection(initial, 'english', true);
    const second = updateProjectSelection(first, 'equipment', true);
    const last = updateProjectSelection(second, 'english', false);
    assert.deepEqual(initial, { higherLeague: true });
    assert.equal(projectCost(second), 550);
    assert.equal(projectCost(last), 250);
    assert.deepEqual(validateProject(last), { higherLeague: true, equipment: true });
});

test('V1.7.7 : clics successifs et clavier basculent les cinq engagements sans perdre les autres', () => {
    const keys = ['higherLeague', 'english', 'relocation', 'equipment', 'mentoring'] as const;
    const initial: import("../../../../packages/engine/project-terms").ProjectTerms = {};
    const full = keys.reduce((state, key) => toggleProjectSelection(state, key), initial);
    assert.equal(projectCost(full), 1100);
    assert.deepEqual(initial, {});
    assert.equal(full.higherLeague, true);
    const withoutEnglish = toggleProjectSelection(full, 'english');
    assert.equal(projectCost(withoutEnglish), 800);
    assert.deepEqual(validateProject(withoutEnglish), { higherLeague: true, relocation: true, equipment: true, mentoring: true });
    assert.equal(projectCost(toggleProjectSelection(withoutEnglish, 'english')), 1100);
    const empty = keys.reduce((state, key) => toggleProjectSelection(state, key), full);
    assert.deepEqual(validateProject(empty), {});
});
