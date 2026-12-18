import type { ProjectKey, ProjectTerms } from '../../../../packages/engine/project-terms';

// Keep the checked state explicit and preserve all other selected commitments.
export function updateProjectSelection(terms: ProjectTerms, key: ProjectKey, checked: boolean): ProjectTerms {
    return { ...terms, [key]: checked };
}

// Independent of native input events: the entire option is a toggle button.
export function toggleProjectSelection(terms: ProjectTerms, key: ProjectKey): ProjectTerms {
    return updateProjectSelection(terms, key, terms[key] !== true);
}
