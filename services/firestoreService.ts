import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  addDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { db } from "./firebase";
import type { Recipe, BlogPost, Comment } from "../types";

// Helper to convert Firestore Timestamps to readable dates
const formatDate = (timestamp: Timestamp): string => {
  return timestamp.toDate().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};


export const firestoreService = {

  // --- User Recipes and History ---

  saveRecipe: async (userId: string, recipe: Recipe): Promise<void> => {
    const recipeDocRef = doc(db, "users", userId, "savedRecipes", recipe.title);
    
    // Create a new, clean, and plain JavaScript object to save.
    // This is crucial to prevent "circular structure" errors that occur when trying to save a recipe
    // object that was previously fetched from Firestore, as it may contain complex, non-serializable types like Timestamps.
    const recipeToSave: Recipe = {
      title: recipe.title,
      description: recipe.description,
      ingredients: [...recipe.ingredients],
      instructions: [...recipe.instructions],
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      tags: [...recipe.tags],
      difficulty: recipe.difficulty,
      servings: recipe.servings,
      nutritionalInfo: { ...recipe.nutritionalInfo },
      allergyNote: recipe.allergyNote,
      seasonalSuggestion: recipe.seasonalSuggestion,
      chefTips: [...recipe.chefTips],
    };

    await setDoc(recipeDocRef, recipeToSave);
  },

  unsaveRecipe: async (userId: string, recipeTitle: string): Promise<void> => {
    const recipeDocRef = doc(db, "users", userId, "savedRecipes", recipeTitle);
    await deleteDoc(recipeDocRef);
  },

  getSavedRecipes: async (userId: string): Promise<Recipe[]> => {
    const recipesColRef = collection(db, "users", userId, "savedRecipes");
    const snapshot = await getDocs(recipesColRef);
    return snapshot.docs.map(doc => doc.data() as Recipe);
  },

  isRecipeSaved: async (userId: string, recipeTitle: string): Promise<boolean> => {
    const recipeDocRef = doc(db, "users", userId, "savedRecipes", recipeTitle);
    const docSnap = await getDoc(recipeDocRef);
    return docSnap.exists();
  },

  addRecipeToHistory: async (userId: string, recipe: Recipe): Promise<void> => {
    const historyColRef = collection(db, "users", userId, "recipeHistory");
    await addDoc(historyColRef, { ...recipe, createdAt: serverTimestamp() });
    // Note: Could add logic here to trim history to the last 50 items if needed
  },

  getRecipeHistory: async (userId: string): Promise<Recipe[]> => {
    const historyColRef = collection(db, "users", userId, "recipeHistory");
    const q = query(historyColRef, orderBy("createdAt", "desc"), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Recipe);
  },

  // --- Recipe Feedback ---

  setRecipeFeedback: async (recipeId: string, userId: string, feedback: { rating: number, comment: string }): Promise<void> => {
    const feedbackDocRef = doc(db, "recipeFeedback", recipeId, "ratings", userId);
    await setDoc(feedbackDocRef, feedback);
  },

  getRecipeFeedback: async (recipeId: string, userId: string): Promise<{ rating: number, comment: string } | null> => {
    const feedbackDocRef = doc(db, "recipeFeedback", recipeId, "ratings", userId);
    const docSnap = await getDoc(feedbackDocRef);
    return docSnap.exists() ? docSnap.data() as { rating: number, comment: string } : null;
  },


  // --- Blog Posts ---
  
  getBlogPosts: async (): Promise<BlogPost[]> => {
    const postsColRef = collection(db, "blogPosts");
    // Assuming date is stored as a string like "October 14, 2024" which is not ideal for sorting.
    // For robust sorting, dates should be stored as Firestore Timestamps.
    // Sorting client-side for now.
    const snapshot = await getDocs(postsColRef);
    const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogPost));
    // Sort by date descending
    return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createBlogPost: async (postData: Omit<BlogPost, 'id'>): Promise<void> => {
    const postsColRef = collection(db, "blogPosts");
    await addDoc(postsColRef, postData);
  },

  updateBlogPost: async (postId: string, postData: Omit<BlogPost, 'id'>): Promise<void> => {
    const postDocRef = doc(db, "blogPosts", postId);
    await setDoc(postDocRef, postData);
  },

  deleteBlogPost: async (postId: string): Promise<void> => {
    const postDocRef = doc(db, "blogPosts", postId);
    await deleteDoc(postDocRef);
    // Note: In a production app, you'd also delete subcollections (likes, comments) using a Cloud Function.
  },


  // --- Blog Interactions (Likes & Comments) ---

  getInteractionCounts: async (postId: string): Promise<{ likes: number, comments: number }> => {
    const likesColRef = collection(db, "blogPosts", postId, "likes");
    const commentsColRef = collection(db, "blogPosts", postId, "comments");
    const likesSnapshot = await getDocs(likesColRef);
    const commentsSnapshot = await getDocs(commentsColRef);
    return {
        likes: likesSnapshot.size,
        comments: commentsSnapshot.size,
    };
  },

  getLikes: async (postId: string, userId?: string): Promise<{ count: number, userLiked: boolean }> => {
    const likesColRef = collection(db, "blogPosts", postId, "likes");
    const likesSnapshot = await getDocs(likesColRef);
    let userLiked = false;
    if (userId) {
        const userLikeDoc = doc(db, "blogPosts", postId, "likes", userId);
        const docSnap = await getDoc(userLikeDoc);
        userLiked = docSnap.exists();
    }
    return { count: likesSnapshot.size, userLiked };
  },

  toggleLike: async (postId: string, userId: string): Promise<void> => {
    const userLikeDocRef = doc(db, "blogPosts", postId, "likes", userId);
    const docSnap = await getDoc(userLikeDocRef);
    if (docSnap.exists()) {
      await deleteDoc(userLikeDocRef);
    } else {
      await setDoc(userLikeDocRef, { likedAt: serverTimestamp() });
    }
  },

  addComment: async (postId: string, commentData: Omit<Comment, 'id' | 'date'>): Promise<Comment> => {
    const commentsColRef = collection(db, "blogPosts", postId, "comments");
    const newComment = {
      ...commentData,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(commentsColRef, newComment);
    const savedDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    return { ...commentData, id: docRef.id, date: savedDate };
  },
  
  getComments: async (postId: string): Promise<Comment[]> => {
    const commentsColRef = collection(db, "blogPosts", postId, "comments");
    const q = query(commentsColRef, orderBy("createdAt", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        userEmail: data.userEmail || '',
        userId: data.userId || '',
        comment: data.comment || '',
        date: data.createdAt ? formatDate(data.createdAt as Timestamp) : new Date().toLocaleDateString()
      } as Comment;
    });
  },

  // --- Articles ---
  
  getArticles: async (): Promise<BlogPost[]> => {
    const postsColRef = collection(db, "articles");
    const snapshot = await getDocs(postsColRef);
    const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogPost));
    return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  createArticle: async (postData: Omit<BlogPost, 'id'>): Promise<void> => {
    const postsColRef = collection(db, "articles");
    await addDoc(postsColRef, postData);
  },

  updateArticle: async (postId: string, postData: Omit<BlogPost, 'id'>): Promise<void> => {
    const postDocRef = doc(db, "articles", postId);
    await setDoc(postDocRef, postData);
  },

  deleteArticle: async (postId: string): Promise<void> => {
    const postDocRef = doc(db, "articles", postId);
    await deleteDoc(postDocRef);
  },


  // --- Article Interactions (Likes & Comments) ---

  getArticleInteractionCounts: async (postId: string): Promise<{ likes: number, comments: number }> => {
    const likesColRef = collection(db, "articles", postId, "likes");
    const commentsColRef = collection(db, "articles", postId, "comments");
    const likesSnapshot = await getDocs(likesColRef);
    const commentsSnapshot = await getDocs(commentsColRef);
    return {
        likes: likesSnapshot.size,
        comments: commentsSnapshot.size,
    };
  },

  getArticleLikes: async (postId: string, userId?: string): Promise<{ count: number, userLiked: boolean }> => {
    const likesColRef = collection(db, "articles", postId, "likes");
    const likesSnapshot = await getDocs(likesColRef);
    let userLiked = false;
    if (userId) {
        const userLikeDoc = doc(db, "articles", postId, "likes", userId);
        const docSnap = await getDoc(userLikeDoc);
        userLiked = docSnap.exists();
    }
    return { count: likesSnapshot.size, userLiked };
  },

  toggleArticleLike: async (postId: string, userId: string): Promise<void> => {
    const userLikeDocRef = doc(db, "articles", postId, "likes", userId);
    const docSnap = await getDoc(userLikeDocRef);
    if (docSnap.exists()) {
      await deleteDoc(userLikeDocRef);
    } else {
      await setDoc(userLikeDocRef, { likedAt: serverTimestamp() });
    }
  },

  addArticleComment: async (postId: string, commentData: Omit<Comment, 'id' | 'date'>): Promise<Comment> => {
    const commentsColRef = collection(db, "articles", postId, "comments");
    const newComment = {
      ...commentData,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(commentsColRef, newComment);
    const savedDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    return { ...commentData, id: docRef.id, date: savedDate };
  },
  
  getArticleComments: async (postId: string): Promise<Comment[]> => {
    const commentsColRef = collection(db, "articles", postId, "comments");
    const q = query(commentsColRef, orderBy("createdAt", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        userEmail: data.userEmail || '',
        userId: data.userId || '',
        comment: data.comment || '',
        date: data.createdAt ? formatDate(data.createdAt as Timestamp) : new Date().toLocaleDateString()
      } as Comment;
    });
  },
};