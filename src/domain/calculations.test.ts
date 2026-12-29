import { calculateEstimatedResult, calculateFcr, calculateMortalityRate, calculateRemaining } from './calculations';

describe('calculs métier', () => {
  it('calcule l’effectif restant', () => {
    expect(calculateRemaining({ initialLiving: 500, mortality: 12, reforms: 3, sales: 100 })).toBe(385);
  });
  it('ne donne pas de taux lorsque l’effectif initial est nul', () => {
    expect(calculateMortalityRate(0, 2)).toBe(0);
  });
  it('calcule le taux de mortalité', () => {
    expect(calculateMortalityRate(500, 25)).toBe(5);
  });
  it('calcule le FCR avec une convention gain de poids', () => {
    expect(calculateFcr(1000, 500)).toBe(2);
  });
  it('calcule le résultat simplifié', () => {
    expect(calculateEstimatedResult(800000, 550000)).toBe(250000);
  });
});
