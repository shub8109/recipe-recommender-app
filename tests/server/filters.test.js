import { describe, expect, it } from 'vitest';
import { buildQueryString, createRecipeQuery, normalizeIngredients, validateRequest } from '../../src/shared/filters.js';

describe('shared filter helpers', () => {
  it('normalizeIngredients trims, lowercases, and removes duplicates', () => {
    expect(normalizeIngredients(' Tomato, onion, tomato , Spinach ')).toEqual(['tomato', 'onion', 'spinach']);
  });

  it('validateRequest rejects empty ingredient input', () => {
    expect(validateRequest({ ingredients: '' })).toEqual({
      valid: false,
      message: 'Please add at least one ingredient.'
    });
  });

  it('createRecipeQuery formats the API params correctly', () => {
    const query = createRecipeQuery({
      ingredients: 'tomato, onion',
      dietary: ['vegetarian'],
      intolerances: ['gluten'],
      mealType: 'dinner',
      cuisine: 'Italian',
      maxReadyTime: '30',
      limit: '6'
    });

    expect(query.includeIngredients).toBe('tomato,onion');
    expect(query.diet).toBe('vegetarian');
    expect(query.intolerances).toBe('gluten');
    expect(query.type).toBe('dinner');
    expect(query.cuisine).toBe('Italian');
    expect(query.maxReadyTime).toBe('30');
    expect(query.number).toBe('6');
  });

  it('buildQueryString skips empty values', () => {
    expect(buildQueryString({ a: '1', b: '', c: 'hello' })).toBe('a=1&c=hello');
  });
});
