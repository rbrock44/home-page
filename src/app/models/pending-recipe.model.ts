export type PendingRecipeStatus = 'PENDING' | 'APPROVED';

// As stored by home-page-api: the submitted recipe is JSON text in `jsonPayload`
export interface PendingRecipe {
  id: number;
  jsonPayload: string;
  status: PendingRecipeStatus;
}

// The parts of an add-recipe submission the review page shows
export interface SubmittedRecipe {
  name?: string;
  author?: string;
  category?: number;
  instructions?: string;
  ingredients?: {amount?: number; unit?: string; name?: string}[];
  yield?: {amount?: number; name?: string};
  link?: string;
}

// Same numbering as add-recipe's category dropdown
export const RECIPE_CATEGORIES: Record<number, string> = {
  1: 'Appetizers, Relishes & Pickles',
  2: 'Soups, Salads & Sauces',
  3: 'Meats & Main Dishes',
  4: 'Vegetables',
  5: 'Breads, Rolls & Pastries',
  6: 'Cakes, Cookies & Desserts',
  7: 'Beverages, Microwave & Miscellaneous',
  8: 'Rubs, Blends and Seasonings',
  9: 'Pasta',
};

export function parseSubmittedRecipe(recipe: PendingRecipe): SubmittedRecipe | null {
  try {
    const parsed = JSON.parse(recipe.jsonPayload);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    // submissions saved before the API stored real JSON can't be read
    return null;
  }
}
