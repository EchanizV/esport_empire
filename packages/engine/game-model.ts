// Game-specific weights applied to the existing deterministic simulation.
export type Model = {
    label: string;
    weights: [number, number, number, number, number];
    scale: number
};
const models: Record<string, Model> = {
    '0': { label: 'LoL · macro et teamfight', weights: [.24, .32, .20, .10, .14], scale: 85 },
    '1': { label: 'Dota 2 · timings et adaptation', weights: [.20, .30, .18, .10, .22], scale: 83 },
    '3': { label: 'MLBB · rotations', weights: [.25, .25, .25, .10, .15], scale: 85 },
    '4': { label: 'Honor of Kings · contrôle de carte', weights: [.24, .28, .22, .11, .15], scale: 85 },
    '51': { label: 'Wild Rift · tempo', weights: [.30, .26, .20, .10, .14], scale: 90 },
    '52': { label: 'Arena of Valor · objectifs', weights: [.24, .30, .22, .10, .14], scale: 86 },
    '6': { label: 'CS2 · mécanique et clutch', weights: [.36, .15, .19, .20, .10], scale: 100 },
    '7': { label: 'Valorant · utilitaires et coordination', weights: [.28, .19, .28, .15, .10], scale: 95 },
    '8': { label: 'R6 · information et coordination', weights: [.20, .25, .30, .10, .15], scale: 90 },
    '9': { label: 'CoD · rythme et duel', weights: [.38, .14, .20, .16, .12], scale: 100 },
    '10': { label: 'Overwatch · synergie', weights: [.20, .22, .34, .10, .14], scale: 88 },
    '12': { label: 'CrossFire · précision', weights: [.38, .12, .20, .20, .10], scale: 98 },
    '15': { label: 'Fortnite · placement et mécanique', weights: [.35, .25, .12, .15, .13], scale: 90 },
    '16': { label: 'Apex · rotations et communication', weights: [.24, .30, .30, .08, .08], scale: 90 },
    '17': { label: 'PUBG · positionnement', weights: [.25, .35, .20, .10, .10], scale: 90 },
    '18': { label: 'PUBG Mobile · rotations', weights: [.25, .30, .25, .10, .10], scale: 90 },
    '19': { label: 'Free Fire · rythme', weights: [.35, .20, .25, .10, .10], scale: 90 },
    '20': { label: 'Warzone · placement et coordination', weights: [.30, .25, .25, .10, .10], scale: 90 },
    '21': { label: 'Rocket League · rotations et aérien', weights: [.34, .20, .28, .10, .08], scale: 145 },
    '22': { label: 'EA FC · finition et construction', weights: [.30, .30, .05, .22, .13], scale: 140 },
    '25': { label: 'NHL · transitions et collectif', weights: [.24, .22, .30, .14, .10], scale: 145 },
    '27': { label: 'Trackmania · précision', weights: [.45, .12, 0, .25, .18], scale: 70 },
    '29': { label: 'iRacing · constance', weights: [.30, .30, 0, .15, .25], scale: 75 },
    '30': { label: 'F1 · gestion du rythme', weights: [.30, .34, 0, .14, .22], scale: 75 },
    '33': { label: 'Street Fighter · exécution et adaptation', weights: [.35, .15, 0, .25, .25], scale: 75 },
    '34': { label: 'Tekken · punition et adaptation', weights: [.32, .14, 0, .24, .30], scale: 75 },
    '35': { label: 'Smash · mouvement et clutch', weights: [.40, .12, 0, .26, .22], scale: 80 },
    '39': { label: 'StarCraft · macro et micro', weights: [.35, .35, 0, .10, .20], scale: 75 },
    '43': { label: 'TFT · économie et adaptation', weights: [.10, .40, 0, .15, .35], scale: 75 },
    '45': { label: 'Clash Royale · cycle et adaptation', weights: [.20, .40, 0, .15, .25], scale: 75 },
    '46': { label: 'Brawl Stars · contrôle et coordination', weights: [.25, .25, .30, .10, .10], scale: 90 },
    '58': { label: 'Age of Empires II · économie', weights: [.25, .45, 0, .10, .20], scale: 75 }
};
const generic: Model = { label: 'Modèle générique', weights: [.2, .2, .2, .2, .2], scale: 90 };
export const gameModel = (game: string) => models[game] ?? generic;
export function weightedSkill(game: string, at: {
    mechanics: number;
    macro: number;
    communication: number;
    clutch: number;
    adaptability: number
}) {
    return [at.mechanics, at.macro, at.communication, at.clutch, at.adaptability].reduce((sum, v, i) => sum + v * gameModel(game).weights[i], 0);
}
