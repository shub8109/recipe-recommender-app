import { beforeEach, describe, expect, it, vi } from 'vitest';

function setupDOM() {
  document.body.innerHTML = `
    <form id="recipe-form">
      <textarea name="ingredients">tomato, onion</textarea>
      <input type="checkbox" name="dietary" value="vegetarian" checked />
      <input type="checkbox" name="dietary" value="vegan" />
      <input type="checkbox" name="intolerances" value="gluten" checked />
      <select name="mealType"><option value="dinner" selected>Dinner</option></select>
      <select name="cuisine"><option value="Italian" selected>Italian</option></select>
      <input name="maxReadyTime" value="30" />
      <select name="limit"><option value="8" selected>8</option></select>
    </form>
    <div id="status"></div>
    <div id="result-count"></div>
    <div id="results"></div>
  `;
}

async function loadAppModule() {
  vi.resetModules();
  setupDOM();
  return import('../../public/app.js');
}

describe('client app helpers', () => {
  beforeEach(() => {
    vi.resetModules();
    setupDOM();
  });

  it('buildPayloadFromForm returns expected values', async () => {
    const { buildPayloadFromForm } = await loadAppModule();
    const payload = buildPayloadFromForm(document.querySelector('#recipe-form'));

    expect(payload).toEqual({
      ingredients: 'tomato, onion',
      dietary: ['vegetarian'],
      intolerances: ['gluten'],
      mealType: 'dinner',
      cuisine: 'Italian',
      maxReadyTime: '30',
      limit: '8'
    });
  });

  it('renderRecipes shows empty state when there are no recipes', async () => {
    const { renderRecipes } = await loadAppModule();

    renderRecipes([]);

    expect(document.querySelector('.empty-state')).not.toBeNull();
    expect(document.querySelector('#result-count').textContent).toBe('');
  });

  it('createRecipeCard builds a card with recipe details', async () => {
    const { createRecipeCard } = await loadAppModule();
    const card = createRecipeCard({
      title: 'Tomato Pasta',
      image: 'https://example.com/pasta.jpg',
      readyInMinutes: 20,
      servings: 2,
      summary: 'Quick pasta recipe',
      sourceUrl: 'https://example.com',
      diets: ['vegetarian'],
      usedIngredientCount: 2,
      spoonacularScore: 90
    });

    expect(card.querySelector('.recipe-card__title').textContent).toContain('Tomato Pasta');
    expect(card.querySelector('.recipe-link').getAttribute('href')).toBe('https://example.com');
  });
});