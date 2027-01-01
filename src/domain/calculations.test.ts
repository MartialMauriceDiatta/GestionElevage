import {
  assertOperationQuantity,
  calculateEstimatedResult,
  calculateFcr,
  calculateFlockMetrics,
  calculateMortalityRate,
  calculateRemaining,
} from './calculations';

describe('calculs métier', () => {
  it('calcule l’effectif restant', () => {
    expect(calculateRemaining({ initialLiving: 500, mortality: 12, reforms: 3, sales: 100 })).toBe(385);
  });
  it('autorise un effectif restant nul', () => {
    expect(calculateRemaining({ initialLiving: 10, mortality: 4, reforms: 1, sales: 5 })).toBe(0);
  });
  it('conserve un effectif restant négatif si les sorties dépassent l’effectif', () => {
    expect(calculateRemaining({ initialLiving: 10, mortality: 8, reforms: 3, sales: 1 })).toBe(-2);
  });
  it('ne donne pas de taux lorsque l’effectif initial est nul', () => {
    expect(calculateMortalityRate(0, 2)).toBe(0);
  });
  it('calcule le taux de mortalité', () => {
    expect(calculateMortalityRate(500, 25)).toBe(5);
  });
  it('calcule un taux avec une mortalité nulle', () => {
    expect(calculateMortalityRate(500, 0)).toBe(0);
  });
  it('calcule le FCR avec une convention gain de poids', () => {
    expect(calculateFcr(1000, 500)).toBe(2);
  });
  it('revoit le FCR à zéro avec une ration nulle', () => {
    expect(calculateFcr(0, 500)).toBe(0);
  });
  it('ne calcule pas le FCR sans gain de poids positif', () => {
    expect(calculateFcr(1000, 0)).toBeNull();
    expect(calculateFcr(1000, -1)).toBeNull();
  });
  it('calcule le résultat simplifié', () => {
    expect(calculateEstimatedResult(800000, 550000)).toBe(250000);
  });
  it('calcule un résultat nul à l’équilibre', () => {
    expect(calculateEstimatedResult(550000, 550000)).toBe(0);
  });
  it('centralise les métriques d’une bande', () => {
    expect(calculateFlockMetrics({ initialLiving: 500, mortality: 25, reforms: 5, sales: 100 })).toEqual({
      initialLiving: 500,
      mortality: 25,
      reforms: 5,
      sales: 100,
      remaining: 370,
      mortalityRate: 5,
    });
  });
  it('refuse une sortie supérieure à l’effectif disponible', () => {
    expect(() => assertOperationQuantity(11, 10)).toThrow('Effectif insuffisant');
  });
  it('refuse une quantité non entière', () => {
    expect(() => assertOperationQuantity(1.5, 10)).toThrow('nombre entier');
  });
});
