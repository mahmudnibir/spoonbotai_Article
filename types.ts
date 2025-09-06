
export interface Recipe {
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  cookTime: string;
  tags: string[];
  difficulty: string;
  servings: number;
  nutritionalInfo: {
    calories: string;
    protein: string;
    fat: string;
    carbs: string;
  };
  allergyNote: string;
  seasonalSuggestion: string;
  chefTips: string[];
}

export interface BlogPost {
  id: string;
  title: string;
  author: string;
  date: string; // Keep as string for simplicity with Firestore
  summary: string;
  imageUrl: string;
  content: string; // Changed from string[] to string to hold HTML
}

export interface User {
  uid: string;
  email: string;
}

export interface UserCredentials {
  email: string;
  password: string;
}

export interface Comment {
  id?: string;
  userId: string;
  userEmail: string;
  comment: string;
  date: string;
}

export interface ToastData {
  id: number;
  message: string;
  type: 'info' | 'success' | 'error' | 'login';
  onAction?: () => void;
  actionText?: string;
  duration?: number;
}