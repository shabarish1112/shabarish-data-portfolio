export interface CrowdPlacement { x: number; bottom: number; width: number; art: number; flip?: boolean; }

// Measured visual roles, not a recovered physics engine: irregular spacing and cropped foreground. x is a starting phase, not a fixed-side anchor.
export const crowdLayers: CrowdPlacement[][] = [
  [
    { x: -0.025, bottom: .32, width: .10, art: 13 }, { x: .11, bottom: .37, width: .10, art: 1 },
    { x: .19, bottom: .40, width: .105, art: 7 }, { x: .272, bottom: .34, width: .095, art: 12 },
    { x: .348, bottom: .36, width: .105, art: 3 }, { x: .618, bottom: .38, width: .11, art: 10 },
    { x: .686, bottom: .34, width: .10, art: 6 }, { x: .778, bottom: .40, width: .095, art: 2 },
    { x: .883, bottom: .33, width: .11, art: 11 }, { x: .984, bottom: .37, width: .11, art: 5 },
  ],
  [
    { x: -.035, bottom: .10, width: .15, art: 0 }, { x: .073, bottom: .12, width: .13, art: 14 },
    { x: .196, bottom: .16, width: .14, art: 15 }, { x: .282, bottom: .10, width: .14, art: 9 },
    { x: .359, bottom: .12, width: .13, art: 4 }, { x: .628, bottom: .11, width: .145, art: 8 },
    { x: .729, bottom: .16, width: .13, art: 12, flip: true }, { x: .827, bottom: .09, width: .14, art: 1 },
    { x: .934, bottom: .15, width: .13, art: 3, flip: true }, { x: 1.032, bottom: .11, width: .14, art: 6 },
  ],
  [
    { x: -.075, bottom: -.20, width: .20, art: 11 }, { x: .048, bottom: -.23, width: .18, art: 5 },
    { x: .158, bottom: -.18, width: .19, art: 10 }, { x: .266, bottom: -.24, width: .18, art: 2 },
    { x: .338, bottom: -.20, width: .18, art: 7, flip: true }, { x: .663, bottom: -.21, width: .185, art: 13 },
    { x: .755, bottom: -.23, width: .175, art: 0, flip: true }, { x: .854, bottom: -.19, width: .19, art: 14 },
    { x: .963, bottom: -.24, width: .18, art: 9, flip: true }, { x: 1.075, bottom: -.20, width: .20, art: 15 },
  ],
];
