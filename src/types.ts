export interface Nutrient {
  name: string;
  value: number;
  unit: string;
}

export interface Vitamin {
  name: string;
  value: string; // e.g., "High", "Moderate", "Low" or specific amount
}

export interface AminoAcid {
  name: string;
  value: string;
}

export interface NutritionResult {
  foodName: string;
  quantity: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  vitamins: Vitamin[];
  aminoAcids: AminoAcid[];
  additionalNutrients: Nutrient[];
  summary: string;
}

export interface FoodInput {
  id: string;
  name: string;
  quantity: string;
}
