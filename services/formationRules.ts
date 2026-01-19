import { Player } from '../types';
import { CoordinateConverter } from '../utils/CoordinateConverter';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const RULES = {
  MIN_ON_LINE: 7,
  MAX_BACKFIELD: 4,
  TOTAL_PLAYERS: 11,
};

/**
 * Validates the geometry and legality of a formation.
 */
export function validateFormation(players: Player[]): ValidationResult {
  const result: ValidationResult = { isValid: true, errors: [], warnings: [] };
  const offense = players.filter((p) => p.side === 'offense');

  // Rule 1: Exactly 11 Players
  if (offense.length !== RULES.TOTAL_PLAYERS) {
    result.errors.push(`Illegal Player Count: ${offense.length} (Must be 11)`);
  }

  // Rule 2: Minimum 7 on LOS
  const playersOnLine = offense.filter((p) => p.onLine);
  if (playersOnLine.length < RULES.MIN_ON_LINE) {
    result.errors.push(
      `Illegal Formation: Only ${playersOnLine.length} players on the line (Min 7)`
    );
  }

  // Rule 3: Max 4 in Backfield
  const backfield = offense.filter((p) => !p.onLine);
  if (backfield.length > RULES.MAX_BACKFIELD) {
    result.errors.push(
      `Illegal Formation: ${backfield.length} players in backfield (Max 4)`
    );
  }

  // Rule 4: Eligibility
  const sortedLine = [...playersOnLine].sort(
    (a, b) => a.position.fieldX - b.position.fieldX
  );

  if (sortedLine.length >= 2) {
    for (let i = 1; i < sortedLine.length - 1; i++) {
      if (sortedLine[i].isEligible) {
        result.errors.push(
          `Illegal Procedure: Interior lineman ${sortedLine[i].label} cannot be eligible`
        );
      }
    }
  }

  if (result.errors.length > 0) {
    result.isValid = false;
  }

  return result;
}

/**
 * Auto-corrects eligibility flags based on geometry.
 */
export function legalizeFormation(players: Player[]): Player[] {
  const offense = players.filter((p) => p.side === 'offense');
  const defense = players.filter((p) => p.side === 'defense');

  if (offense.length === 0) return players;

  const onLine = offense
    .filter((p) => p.onLine)
    .sort((a, b) => a.position.fieldX - b.position.fieldX);
  const backfield = offense.filter((p) => !p.onLine);

  const backfieldIds = new Set(backfield.map((p) => p.id));
  const leftEndId = onLine.length > 0 ? onLine[0].id : null;
  const rightEndId = onLine.length > 1 ? onLine[onLine.length - 1].id : null;

  const updatedOffense = offense.map((p) => {
    let isEligible = backfieldIds.has(p.id) || p.id === leftEndId || p.id === rightEndId;
    return { ...p, isEligible };
  });

  return [...defense, ...updatedOffense];
}

/**
 * Keeps players within the visible field drawing area using CoordinateConverter.
 */
export function sanitizeCoordinates(
  players: Player[],
  _width?: number, // Ignored in favor of CoordinateConverter
  _height?: number
): Player[] {
  return players.map((p) => {
    const clamped = CoordinateConverter.clampToField(p.position.fieldX, p.position.fieldY);
    return {
      ...p,
      position: {
        fieldX: clamped.fieldX,
        fieldY: clamped.fieldY
      }
    };
  });
}