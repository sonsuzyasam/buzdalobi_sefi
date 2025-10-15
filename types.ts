export interface Recipe {
  recipeName: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  servings: string;
  calories: string;
  nutrition: string[];
  benefits: string;
}

export interface GetRecipesResponse {
  recipes: Recipe[];
  clarificationNeeded: string | null;
}