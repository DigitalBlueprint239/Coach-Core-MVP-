export type Side = "left" | "right" | "middle";
export type ReferencePoint = "numbers" | "hash" | "ball";
export type Stance = "on_los" | "off_los" | "backfield";
export type FormationFamily = "doubles" | "trips" | "bunch" | "i_form" | "pro" | "ace" | "pistol" | "split_backs" | "empty";
// Added FormationCategory to support logical grouping in UI
export type FormationCategory = 'pro' | 'spread' | 'pistol' | 'heavy' | 'empty';

export interface AlignmentRule {
  side: Side;
  reference: ReferencePoint;
  offsetYards: number;  // Horizontal distance from reference (Positive = Outside/Away from center)
  depthYards: number;   // Distance from LOS (Positive = Backfield)
  stance: Stance;
}

export interface FormationShell {
  id: string;
  name: string;
  family: FormationFamily;
  // Added category property to satisfy SmartInspector requirements
  category: FormationCategory;
  personnel: string; // "11", "21", "20", "10"
  alignmentRules: Record<string, AlignmentRule>; // Key is Player Label (X, Z, QB, LT, etc.)
}