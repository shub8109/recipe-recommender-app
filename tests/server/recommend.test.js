import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handler } from '../../functions/recommend.js';

describe('recommend function', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    delete process.env.SPOONACULAR_API_KEY;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete process.env.SPOONACULAR_API_KEY;
  });

  it('returns 405 for non-POST requests', async () => {
    const response = await handler({ httpMethod: 'GET' });
    expect(response.statusCode).toBe(405);
  });

  it('returns 400 for invalid payloads', async () => {
    const response = await handler({
      httpMethod: 'POST',
      body: JSON.stringify({
        ingredients: '',
        dietary: [],
        intolerances: [],
        mealType: '',
        cuisine: '',
        maxReadyTime: '',
        limit: '8'
      })
    });

    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body).error).toContain('Please add at least one ingredient');
  });

  it('returns fallback note when API key is missing', async () => {
    const response = await handler({
      httpMethod: 'POST',
      body: JSON.stringify({
        ingredients: 'tomato',
        dietary: [],
        intolerances: [],
        mealType: '',
        cuisine: '',
        maxReadyTime: '',
        limit: '8'
      })
    });

    const body = JSON.parse(response.body);
    expect(response.statusCode).toBe(200);
    expect(body.source).toBe('fallback');
    expect(Array.isArray(body.recipes)).toBe(true);
  });

  it('returns live recipe data when the external API responds successfully', async () => {
    process.env.SPOONACULAR_API_KEY = 'test-key';

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          totalResults: 1,
          results: [
            {
              id: 1,
              title: 'Tomato Soup',
              image: 'https://example.com/soup.jpg',
              readyInMinutes: 30,
              servings: 2,
              summary: '<b>Warm</b> soup',
              sourceUrl: 'https://example.com/soup',
              diets: ['vegetarian'],
              spoonacularScore: 92,
              usedIngredientCount: 2,
              missedIngredientCount: 1
            }
          ]
        })
      })
    );

    const response = await handler({
      httpMethod: 'POST',
      body: JSON.stringify({
        ingredients: 'tomato, onion',
        dietary: [],
        intolerances: [],
        mealType: '',
        cuisine: '',
        maxReadyTime: '',
        limit: '8'
      })
    });

    const body = JSON.parse(response.body);
    expect(response.statusCode).toBe(200);
    expect(body.source).toBe('spoonacular');
    expect(body.recipes[0].summary).toBe('Warm soup');
  });
});