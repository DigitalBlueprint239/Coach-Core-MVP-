export type FormationDefinition = {
  id: string;
  name: string;
  // relative spots, 0–1 for both axes (we'll map to field coords later)
  basePositions: {
    playerLabel: string;
    x: number;
    y: number;
  }[];
};

export const baseFormations: FormationDefinition[] = [
  {
    id: "2x2-spread",
    name: "2x2 Spread",
    basePositions: [
      { playerLabel: "X", x: 0.1, y: 0.2 },
      { playerLabel: "Z", x: 0.9, y: 0.2 },
      { playerLabel: "H", x: 0.3, y: 0.4 },
      { playerLabel: "Y", x: 0.7, y: 0.4 },
      { playerLabel: "RB", x: 0.5, y: 0.6 },
      { playerLabel: "QB", x: 0.5, y: 0.7 }
    ]
  }
];