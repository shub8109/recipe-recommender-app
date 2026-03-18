import { fallbackRecipes } from './data/fallbackRecipes.js';

const form = document.querySelector('#recipe-form');
const resultsContainer = document.querySelector('#results');
const statusElement = document.querySelector('#status');
const resultCountElement = document.querySelector('#result-count');

export function getSelectedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
}

export function buildPayloadFromForm(formElement) {
  const formData = new FormData(formElement);
  return {
    ingredients: String(formData.get('ingredients') || '').trim(),
    dietary: getSelectedValues('dietary'),
    intolerances: getSelectedValues('intolerances'),
    mealType: String(formData.get('mealType') || '').trim(),
    cuisine: String(formData.get('cuisine') || '').trim(),
    maxReadyTime: String(formData.get('maxReadyTime') || '').trim(),
    limit: String(formData.get('limit') || '8').trim()
  };
}

function validateRequest(payload) {
  if (!payload.ingredients || !payload.ingredients.trim()) {
    return {
      valid: false,
      message: 'Please enter at least one ingredient.'
    };
  }

  return {
    valid: true,
    message: 'Validation passed.'
  };
}

export function setStatus(message, type = 'info') {
  statusElement.textContent = message;
  statusElement.className = 'status';

  if (type === 'error') {
    statusElement.classList.add('status--error');
  }

  if (type === 'success') {
    statusElement.classList.add('status--success');
  }
}

export function createRecipeCard(recipe) {
  const article = document.createElement('article');
  article.className = 'recipe-card';

  const dietsMarkup = (recipe.diets || [])
    .slice(0, 3)
    .map((diet) => `<span class="diet-pill">${diet}</span>`)
    .join('');

  article.innerHTML = `
    <img class="recipe-card__image" src="${recipe.image}" alt="${recipe.title}" loading="lazy" />
    <div class="recipe-card__body">
      <h3 class="recipe-card__title">${recipe.title}</h3>
      <div class="recipe-meta">
        ${recipe.readyInMinutes ? `<span class="meta-pill">${recipe.readyInMinutes} min</span>` : ''}
        ${recipe.servings ? `<span class="meta-pill">${recipe.servings} servings</span>` : ''}
        ${recipe.spoonacularScore ? `<span class="meta-pill">Score ${Math.round(recipe.spoonacularScore)}</span>` : ''}
      </div>
      <div class="recipe-meta">${dietsMarkup}</div>
      <p class="recipe-card__summary">${recipe.summary || 'A tasty recipe suggestion based on your pantry.'}</p>
      <div class="recipe-card__footer">
        <span class="meta-pill">Used ${recipe.usedIngredientCount || 0} ingredients</span>
        <a class="recipe-link" href="${recipe.sourceUrl || '#'}" target="_blank" rel="noreferrer">View recipe</a>
      </div>
    </div>
  `;

  return article;
}

export function renderRecipes(recipes = []) {
  resultsContainer.innerHTML = '';
  resultCountElement.textContent = recipes.length > 0 ? `${recipes.length} recipes` : '';

  if (recipes.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = `
      <h3>No matching recipes found</h3>
      <p>Try broader ingredients, fewer filters, or a longer cooking-time limit.</p>
    `;
    resultsContainer.appendChild(emptyState);
    return;
  }

  recipes.forEach((recipe) => {
    resultsContainer.appendChild(createRecipeCard(recipe));
  });
}

export async function requestRecipes(payload) {
  const response = await fetch('/api/recommend', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Unable to fetch recipe recommendations.');
  }

  return data;
}

async function handleSubmit(event) {
  event.preventDefault();

  const payload = buildPayloadFromForm(form);
  const validation = validateRequest(payload);

  if (!validation.valid) {
    setStatus(validation.message, 'error');
    renderRecipes([]);
    return;
  }

  try {
    setStatus('Fetching recipe recommendations...', 'info');
    resultCountElement.textContent = '';

    const data = await requestRecipes(payload);

    const recipes = data.recipes?.length
      ? data.recipes
      : fallbackRecipes.slice(0, Number(payload.limit) || 8);

    const usingFallback = data.source === 'fallback' || !data.recipes?.length;

    renderRecipes(recipes);
    setStatus(
      usingFallback
        ? 'Showing fallback recommendations.'
        : 'Recipe recommendations loaded successfully.',
      'success'
    );
  } catch (error) {
    renderRecipes([]);
    setStatus(error.message || 'Something went wrong while loading recipes.', 'error');
  }
}

function handleReset() {
  resultCountElement.textContent = '';
  resultsContainer.innerHTML = '';
  setStatus('Form cleared. Enter ingredients to get new recommendations.', 'info');
}

if (form) {
  form.addEventListener('submit', handleSubmit);
  form.addEventListener('reset', handleReset);
}