import { createRecipeQuery, buildQueryString, validateRequest, mapRecipe } from '../src/shared/filters.js';

const SPOONACULAR_BASE_URL = 'https://api.spoonacular.com/recipes/complexSearch';

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(body)
  };
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed. Use POST.' });
  }

  try {
    const payload = event.body ? JSON.parse(event.body) : {};
    const validation = validateRequest(payload);

    if (!validation.valid) {
      return jsonResponse(400, { error: validation.message });
    }

    const apiKey = process.env.SPOONACULAR_API_KEY;
    if (!apiKey) {
      return jsonResponse(200, {
        source: 'fallback',
        recipes: [],
        note: 'SPOONACULAR_API_KEY is not configured yet.'
      });
    }

    const queryParams = createRecipeQuery(payload);
    const queryString = buildQueryString({ ...queryParams, apiKey });
    const response = await fetch(`${SPOONACULAR_BASE_URL}?${queryString}`);

    if (!response.ok) {
      const errorText = await response.text();
      return jsonResponse(response.status, {
        error: 'Recipe service request failed.',
        detail: errorText.slice(0, 250)
      });
    }

    const data = await response.json();
    const recipes = Array.isArray(data.results) ? data.results.map(mapRecipe) : [];

    return jsonResponse(200, {
      source: 'spoonacular',
      totalResults: data.totalResults || recipes.length,
      recipes
    });
  } catch (error) {
    return jsonResponse(500, {
      error: 'Unexpected server error while fetching recipes.',
      detail: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
