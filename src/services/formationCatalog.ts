import { FormationShell, AlignmentRule } from '../types/formations';

// --- Helper Builders ---

const rule = (
  side: "left" | "right" | "middle",
  reference: "numbers" | "hash" | "ball",
  offsetYards: number,
  depthYards: number,
  stance: "on_los" | "off_los" | "backfield"
): AlignmentRule => ({ side, reference, offsetYards, depthYards, stance });

// Standard OL: Center + Guards (2yd) + Tackles (4yd) to ensure visual separation with 32px icons
const BASE_OL: Record<string, AlignmentRule> = {
  C:  rule("middle", "ball", 0, 0, "on_los"),
  LG: rule("left", "ball", 2.0, 0, "on_los"),
  RG: rule("right", "ball", 2.0, 0, "on_los"),
  LT: rule("left", "ball", 4.0, 0, "on_los"),
  RT: rule("right", "ball", 4.0, 0, "on_los"),
};

// --- UNDER CENTER (Pro Style) ---

const proRight: FormationShell = {
  id: "pro_right", name: "Pro Right", family: "pro", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    FB: rule("left", "ball", 1.5, 4.5, "backfield"),
    RB: rule("right", "ball", 1.5, 4.5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"), // Attached TE outside RT (4.0)
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const proLeft: FormationShell = {
  id: "pro_left", name: "Pro Left", family: "pro", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    FB: rule("right", "ball", 1.5, 4.5, "backfield"),
    RB: rule("left", "ball", 1.5, 4.5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

const iRight: FormationShell = {
  id: "i_right", name: "I Right", family: "i_form", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    FB: rule("middle", "ball", 0, 3.5, "backfield"),
    RB: rule("middle", "ball", 0, 5.5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"),
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const iLeft: FormationShell = {
  id: "i_left", name: "I Left", family: "i_form", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    FB: rule("middle", "ball", 0, 3.5, "backfield"),
    RB: rule("middle", "ball", 0, 5.5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

const strongRight: FormationShell = {
  id: "strong_right", name: "Strong Right", family: "i_form", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    RB: rule("middle", "ball", 0, 5.5, "backfield"),
    FB: rule("right", "ball", 2, 3.5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"),
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const strongLeft: FormationShell = {
  id: "strong_left", name: "Strong Left", family: "i_form", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    RB: rule("middle", "ball", 0, 5.5, "backfield"),
    FB: rule("left", "ball", 2, 3.5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

const weakRight: FormationShell = {
  id: "weak_right", name: "Weak Right", family: "i_form", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    RB: rule("middle", "ball", 0, 5.5, "backfield"),
    FB: rule("left", "ball", 2, 3.5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"),
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const weakLeft: FormationShell = {
  id: "weak_left", name: "Weak Left", family: "i_form", category: 'pro', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    RB: rule("middle", "ball", 0, 5.5, "backfield"),
    FB: rule("right", "ball", 2, 3.5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

const aceRight: FormationShell = {
  id: "ace_right", name: "Ace Right", family: "ace", category: 'pro', personnel: "12",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    RB: rule("middle", "ball", 0, 6, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    H:  rule("left", "ball", 6.0, 0, "on_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"),
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const aceLeft: FormationShell = {
  id: "ace_left", name: "Ace Left", family: "ace", category: 'pro', personnel: "12",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 1, "backfield"),
    RB: rule("middle", "ball", 0, 6, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    H:  rule("right", "ball", 6.0, 0, "on_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

// --- SHOTGUN (Spread) ---

const gunDoublesRight: FormationShell = {
  id: "gun_doubles_right", name: "Gun Doubles Right", family: "doubles", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("left", "ball", 1.5, 5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    H:  rule("left", "hash", 2, 1, "off_los"),
    Y:  rule("right", "hash", 2, 1, "off_los"),
    Z:  rule("right", "numbers", 2, 0, "on_los"),
  }
};

const gunDoublesLeft: FormationShell = {
  id: "gun_doubles_left", name: "Gun Doubles Left", family: "doubles", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("right", "ball", 1.5, 5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    H:  rule("right", "hash", 2, 1, "off_los"),
    Y:  rule("left", "hash", 2, 1, "off_los"),
    Z:  rule("left", "numbers", 2, 0, "on_los"),
  }
};

const gunTripsRight: FormationShell = {
  id: "gun_trips_right", name: "Gun Trips Right", family: "trips", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("left", "ball", 1.5, 5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    H:  rule("right", "hash", 2, 1, "off_los"),
    Y:  rule("right", "numbers", -4, 1, "off_los"),
    Z:  rule("right", "numbers", 2, 0, "on_los"),
  }
};

const gunTripsLeft: FormationShell = {
  id: "gun_trips_left", name: "Gun Trips Left", family: "trips", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("right", "ball", 1.5, 5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    H:  rule("left", "hash", 2, 1, "off_los"),
    Y:  rule("left", "numbers", -4, 1, "off_los"),
    Z:  rule("left", "numbers", 2, 0, "on_los"),
  }
};

const gunBunchRight: FormationShell = {
  id: "gun_bunch_right", name: "Gun Bunch Right", family: "bunch", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("left", "ball", 1.5, 5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    Y:  rule("right", "numbers", -4, 0, "on_los"), // Point man
    H:  rule("right", "numbers", -5, 1, "off_los"),
    Z:  rule("right", "numbers", -3, 1, "off_los"),
  }
};

const gunBunchLeft: FormationShell = {
  id: "gun_bunch_left", name: "Gun Bunch Left", family: "bunch", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("right", "ball", 1.5, 5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    Y:  rule("left", "numbers", -4, 0, "on_los"),
    H:  rule("left", "numbers", -5, 1, "off_los"),
    Z:  rule("left", "numbers", -3, 1, "off_los"),
  }
};

const gunStackRight: FormationShell = {
  id: "gun_stack_right", name: "Gun Stack Right", family: "doubles", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("left", "ball", 1.5, 5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    H:  rule("left", "hash", 2, 1, "off_los"),
    Y:  rule("right", "numbers", 0, 0, "on_los"),
    Z:  rule("right", "numbers", 0, 1.5, "off_los"), // Stacked
  }
};

const gunStackLeft: FormationShell = {
  id: "gun_stack_left", name: "Gun Stack Left", family: "doubles", category: 'spread', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    RB: rule("right", "ball", 1.5, 5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    H:  rule("right", "hash", 2, 1, "off_los"),
    Y:  rule("left", "numbers", 0, 0, "on_los"),
    Z:  rule("left", "numbers", 0, 1.5, "off_los"),
  }
};

// --- EMPTY ---

const gunEmpty3x2: FormationShell = {
  id: "gun_empty_3x2", name: "Empty 3x2", family: "empty", category: 'empty', personnel: "10",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    H:  rule("left", "hash", 2, 1, "off_los"),
    RB: rule("left", "ball", 6, 1, "off_los"), // Flexed out
    Y:  rule("right", "hash", 2, 1, "off_los"),
    Z:  rule("right", "numbers", 2, 0, "on_los"),
  }
};

const gunEmpty3x2Left: FormationShell = {
  id: "gun_empty_3x2_left", name: "Empty 3x2 Left", family: "empty", category: 'empty', personnel: "10",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    H:  rule("right", "hash", 2, 1, "off_los"),
    RB: rule("right", "ball", 6, 1, "off_los"),
    Y:  rule("left", "hash", 2, 1, "off_los"),
    Z:  rule("left", "numbers", 2, 0, "on_los"),
  }
};

// --- PISTOL & GUN ---

const pistolRight: FormationShell = {
  id: "pistol_right", name: "Pistol Right", family: "pistol", category: 'pistol', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 4, "backfield"),
    RB: rule("middle", "ball", 0, 6.5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    H:  rule("left", "hash", 2, 1, "off_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"), // Attached Right
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const pistolLeft: FormationShell = {
  id: "pistol_left", name: "Pistol Left", family: "pistol", category: 'pistol', personnel: "11",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 4, "backfield"),
    RB: rule("middle", "ball", 0, 6.5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    H:  rule("right", "hash", 2, 1, "off_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

const proGunRight: FormationShell = {
  id: "pro_gun_right", name: "Pro Gun Right", family: "split_backs", category: 'pistol', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    FB: rule("left", "ball", 1.5, 5, "backfield"),
    RB: rule("right", "ball", 1.5, 5, "backfield"),
    X:  rule("left", "numbers", 2, 0, "on_los"),
    Y:  rule("right", "ball", 6.0, 0, "on_los"),
    Z:  rule("right", "numbers", 2, 1, "off_los"),
  }
};

const proGunLeft: FormationShell = {
  id: "pro_gun_left", name: "Pro Gun Left", family: "split_backs", category: 'pistol', personnel: "21",
  alignmentRules: {
    ...BASE_OL,
    QB: rule("middle", "ball", 0, 5, "backfield"),
    FB: rule("right", "ball", 1.5, 5, "backfield"),
    RB: rule("left", "ball", 1.5, 5, "backfield"),
    X:  rule("right", "numbers", 2, 0, "on_los"),
    Y:  rule("left", "ball", 6.0, 0, "on_los"),
    Z:  rule("left", "numbers", 2, 1, "off_los"),
  }
};

export const formationCatalog: FormationShell[] = [
  proRight, proLeft,
  iRight, iLeft,
  strongRight, strongLeft,
  weakRight, weakLeft,
  aceRight, aceLeft,
  gunDoublesRight, gunDoublesLeft,
  gunTripsRight, gunTripsLeft,
  gunBunchRight, gunBunchLeft,
  gunStackRight, gunStackLeft,
  gunEmpty3x2, gunEmpty3x2Left,
  pistolRight, pistolLeft,
  proGunRight, proGunLeft
];