import { describe, expect, it } from 'vitest';
import { effectiveLimit, hasFeature, isUpgrade, monthlyPrice } from '../src/plan/plans.js';

describe('plans', () => {
  it('funcionalidades por plan (nombres de SPACE)', () => {
    expect(hasFeature('basico', 'cancelacionLluvia')).toBe(false);
    expect(hasFeature('pro', 'cancelacionLluvia')).toBe(true);
    expect(hasFeature('pro', 'rankingClub')).toBe(false);
    expect(hasFeature('premium', 'destacadoCercania')).toBe(true);
  });

  it('los packs suman al límite en Básico y Pro, y se acumulan', () => {
    expect(effectiveLimit('basico', 'maxPistas', { packPistas: 2 })).toBe(6);
    expect(effectiveLimit('pro', 'reservasMes', { packReservas: 1 })).toBe(1500);
    expect(effectiveLimit('premium', 'maxPistas', { packPistas: 3 })).toBe(Infinity);
  });

  it('precio mensual con packs', () => {
    expect(monthlyPrice('pro', { packPistas: 1, packReservas: 1 })).toBe(53);
    expect(monthlyPrice('premium', { packPistas: 1 })).toBe(59);
  });

  it('subir o bajar de plan', () => {
    expect(isUpgrade('basico', 'premium')).toBe(true);
    expect(isUpgrade('premium', 'pro')).toBe(false);
  });
});
