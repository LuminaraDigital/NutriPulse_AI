
export interface NutritionInfo {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
}

export interface Ingredient {
  quantity: string;
  unit: string;
  name: string;
}

export interface Recipe {
  recipeName: string;
  description: string;
  ingredients: Ingredient[];
  instructions: string[];
  nutrition: NutritionInfo;
  imageUrl?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface UserProfile {
  name: string;
  goal: string;
  productPreference: string;
  plan: 'premium' | 'free';
}

export interface UserProfileContextType {
  profile: UserProfile;
  addMossMiles: (miles: number) => void;
}
