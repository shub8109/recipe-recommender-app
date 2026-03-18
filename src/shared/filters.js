export const DEFAULT_LIMIT = 8;

export function normalizeIngredients(input = '') {
  return input
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .filter((item, index, arr) => arr.indexOf(item) === index);
}

export function createRecipeQuery(params = {}) {
  const ingredients = normalizeIngredients(params.ingredients || '');
  const dietary = Array.isArray(params.dietary) ? params.dietary : [];
  const intolerances = Array.isArray(params.intolerances) ? params.intolerances : [];
  const mealType = (params.mealType || '').trim();
  const cuisine = (params.cuisine || '').trim();
  const maxReadyTime = Number(params.maxReadyTime);
  const limit = Number(params.limit) || DEFAULT_LIMIT;

  return {
    includeIngredients: ingredients.join(','),
    diet: dietary.join(','),
    intolerances: intolerances.join(','),
    type: mealType,
    cuisine,
    maxReadyTime: Number.isFinite(maxReadyTime) && maxReadyTime > 0 ? String(maxReadyTime) : '',
    number: String(limit),
    addRecipeInformation: 'true',
    fillIngredients: 'true',
    sort: ingredients.length > 0 ? 'min-missing-ingredients' : 'popularity',
    instructionsRequired: 'true'
  };
}

export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });
  return searchParams.toString();
}

export function validateRequest(payload = {}) {
  const ingredients = normalizeIngredients(payload.ingredients || '');
  const maxReadyTime = payload.maxReadyTime === '' ? '' : Number(payload.maxReadyTime);

  if (ingredients.length === 0) {
    return { valid: false, message: 'Please add at least one ingredient.' };
  }

  if (ingredients.length > 15) {
    return { valid: false, message: 'Please keep the ingredient list to 15 items or fewer.' };
  }

  if (payload.maxReadyTime !== '' && (!Number.isFinite(maxReadyTime) || maxReadyTime <= 0)) {
    return { valid: false, message: 'Maximum cooking time must be a positive number.' };
  }

  return { valid: true, message: '' };
}

export function mapRecipe(recipe = {}) {
  return {
    id: recipe.id,
    title: recipe.title || 'Untitled Recipe',
    image: recipe.image || '',
    readyInMinutes: recipe.readyInMinutes || null,
    servings: recipe.servings || null,
    summary: cleanSummary(recipe.summary || ''),
    spoonacularScore: recipe.spoonacularScore || null,
    sourceUrl: recipe.sourceUrl || recipe.spoonacularSourceUrl || '',
    diets: Array.isArray(recipe.diets) ? recipe.diets : [],
    usedIngredientCount: recipe.usedIngredientCount || 0,
    missedIngredientCount: recipe.missedIngredientCount || 0
  };
}

export function cleanSummary(summary = '') {
  return summary
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
