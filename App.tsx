



import React, { useState, useCallback, useEffect } from 'react';
import type { Recipe, User, ToastData } from './types';
import { generateRecipe } from './services/geminiService';
import { updatePageMetadata } from './utils/seoUtils';
import { authService } from './services/authService';
import { auth } from './services/firebase';
import { onAuthStateChanged, type Unsubscribe } from 'firebase/auth';
import { firestoreService } from './services/firestoreService';
import Header from './components/Header';
import IngredientInput from './components/IngredientInput';
import IngredientList from './components/IngredientList';
import RecipeDisplay from './components/RecipeDisplay';
import Footer from './components/Footer';
import TermsAndPrivacy from './components/TermsAndPrivacy';
import CustomSelect from './components/CustomSelect';
import SavedRecipes from './components/SavedRecipes';
import RecipeHistory from './components/RecipeHistory';
import Settings from './components/Settings';
import Account from './components/Account';
import Blog from './components/Blog';
import Article from './components/Article';
import About from './components/About';
import { NewspaperIcon } from './components/icons/NewspaperIcon';
import { XIcon } from './components/icons/XIcon';
import HowToUse from './components/HowToUse';
import Shop from './components/Shop';
import Admin from './components/Admin';
import Login from './components/Login';
import Register from './components/Register';
import HealthMeter from './components/HealthHub';
import PantryScanner from './components/PantryScanner';
import ToastContainer from './components/ToastContainer';

export type Page = 'main' | 'terms' | 'saved' | 'history' | 'settings' | 'account' | 'blog' | 'article' | 'about' | 'how-to-use' | 'shop' | 'admin' | 'login' | 'register';

const dietOptions = ['Any', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto'];
const cuisineOptions = ['Any', 'Italian', 'Mexican', 'Chinese', 'Indian', 'Japanese', 'Mediterranean', 'American', 'Thai'];
const calorieOptions = ['Any', 'Under 400 kcal', '400-600 kcal', '600-800 kcal', 'Over 800 kcal'];
const cookingTimeOptions = ['Any', 'Under 15 min', '15-30 min', '30-60 min', 'Over 60 min'];
const budgetOptions = ['Any', 'Under $10', '$10 - $20', 'Over $20'];

// --- Blog Notification Component ---
interface BlogNotificationProps {
  postTitle: string;
  onNavigate: () => void;
  onClose: () => void;
}

const BlogNotification: React.FC<BlogNotificationProps> = ({ postTitle, onNavigate, onClose }) => {
  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();
  };

  return (
    <div
      className="fixed bottom-5 right-5 w-80 max-w-[90%] bg-white rounded-2xl shadow-2xl border border-stone-200 z-50 animate-slide-in-up cursor-pointer transform-gpu no-print"
      onClick={onNavigate}
      role="alert"
      aria-live="polite"
    >
      <div className="relative p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 bg-emerald-100 p-2 rounded-full mt-0.5">
            <NewspaperIcon className="h-6 w-6 text-emerald-600" />
          </div>
          <div className="flex-grow pr-6">
            <p className="text-sm font-semibold text-emerald-800">New on the Blog</p>
            <p className="text-sm text-stone-700 font-medium mt-1">{postTitle}</p>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 p-1 rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-600"
          aria-label="Dismiss notification"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

// Helper function to get the current page from the URL hash
const getPageFromHash = (): Page => {
  const hash = window.location.hash.replace(/^#\/?/, ''); // Handles '#/', '#', and ''
  const validPages: Page[] = ['terms', 'saved', 'history', 'settings', 'account', 'blog', 'article', 'about', 'how-to-use', 'shop', 'admin', 'login', 'register'];
  if (validPages.includes(hash as Page)) {
    return hash as Page;
  }
  return 'main';
};


function App() {
  const [ingredients, setIngredients] = useState<string[]>(['Tomatoes', 'Chicken Breast', 'Garlic']);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<Page>(getPageFromHash());
  const [showBlogNotification, setShowBlogNotification] = useState(false);
  const [latestPostTitle, setLatestPostTitle] = useState<string | null>(null);
  const [recipeForShopping, setRecipeForShopping] = useState<Recipe | null>(null);
  const [isHealthMeterOpen, setIsHealthMeterOpen] = useState(false);
  const [isPantryScannerOpen, setIsPantryScannerOpen] = useState(false);
  
  const [dietaryPreference, setDietaryPreference] = useState<string>('Any');
  const [cuisine, setCuisine] = useState<string>('Any');
  const [calorieTarget, setCalorieTarget] = useState<string>('Any');
  const [cookingTime, setCookingTime] = useState<string>('Any');
  const [budget, setBudget] = useState<string>('Any');
  
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [toasts, setToasts] = useState<ToastData[]>([]);

  const showToast = useCallback((toastInfo: Omit<ToastData, 'id'>) => {
    const newToast = { ...toastInfo, id: Date.now() };
    // To prevent multiple toasts from stacking, we'll just show the latest one.
    setToasts([newToast]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(currentToasts => currentToasts.filter(toast => toast.id !== id));
  }, []);

  useEffect(() => {
    const unsubscribe: Unsubscribe = onAuthStateChanged(auth, user => {
      if (user) {
        // User is signed in
        const { uid, email } = user;
        setCurrentUser({ uid, email: email || 'No Email' });
      } else {
        // User is signed out
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    navigateTo('main');
  };


  // Effect to synchronize page state with URL hash for routing
  useEffect(() => {
    const handleHashChange = () => {
      setPage(getPageFromHash());
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    
    // Set initial page based on hash on first load
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);
  
  // Effect to manage SEO metadata for static pages
  useEffect(() => {
    // RecipeDisplay and Blog components will handle their own specific metadata.
    // This effect handles the metadata for all other pages.
    switch (page) {
      case 'main':
        if (!recipe) {
           updatePageMetadata({
            title: 'Spoonbot AI | AI Recipe Generator',
            description: 'Generate delicious recipes from the ingredients you have on hand. Spoonbot AI helps you reduce food waste and discover new meal ideas with the power of AI.'
          });
        }
        break;
      case 'saved':
        updatePageMetadata({
          title: 'My Saved Recipes | Spoonbot AI',
          description: 'Access your collection of favorite AI-generated recipes. Never lose a delicious creation.'
        });
        break;
      case 'history':
        updatePageMetadata({
          title: 'Recipe History | Spoonbot AI',
          description: 'Review your previously generated recipes. Your culinary journey, saved.'
        });
        break;
      case 'shop':
        updatePageMetadata({
          title: 'Shopping List | Spoonbot AI',
          description: 'Create a categorized shopping list for your generated recipe and shop online.'
        });
        break;
      case 'settings':
         updatePageMetadata({
          title: 'Settings | Spoonbot AI',
          description: 'Customize your Spoonbot AI experience.'
        });
        break;
      case 'about':
        updatePageMetadata({
          title: 'About Us | Spoonbot AI',
          description: 'Learn about the mission behind Spoonbot AI and the technology that powers your recipes.'
        });
        break;
      case 'how-to-use':
        updatePageMetadata({
          title: 'How to Use | Spoonbot AI',
          description: 'A simple guide to get started with generating recipes on Spoonbot AI.'
        });
        break;
       case 'terms':
        updatePageMetadata({
          title: 'Terms & Privacy | Spoonbot AI',
          description: 'Read the terms of service and privacy policy for Spoonbot AI.'
        });
        break;
      case 'article':
        updatePageMetadata({
          title: 'Articles | Spoonbot AI',
          description: 'Explore researched topics on AI in cooking, zero-waste kitchen tips, flavor science, and more from Spoonbot AI.'
        });
        break;
      // 'blog' is handled by the Blog component
      // 'recipe' display is handled by RecipeDisplay component
    }
  }, [page, recipe]);


  useEffect(() => {
    // Fetch latest blog post for the notification
    firestoreService.getBlogPosts()
      .then(posts => {
        if (posts && posts.length > 0) {
          // The service function already sorts posts by date descending
          setLatestPostTitle(posts[0].title);
        }
      })
      .catch(error => {
        console.error("Could not fetch latest blog post for notification:", error);
      });
  }, []);

  useEffect(() => {
    if (page === 'main') {
      const notificationDismissedTimestamp = localStorage.getItem('blogNotificationDismissedTimestamp');
      const sixHours = 6 * 60 * 60 * 1000;
      
      const shouldShowNotification = !notificationDismissedTimestamp || (Date.now() - parseInt(notificationDismissedTimestamp, 10)) > sixHours;

      if (shouldShowNotification) {
        const timer = setTimeout(() => {
          setShowBlogNotification(true);
        }, 3000); // 3-second delay
        return () => clearTimeout(timer);
      }
    } else {
      setShowBlogNotification(false);
    }
  }, [page]);

  const handleCloseNotification = () => {
    setShowBlogNotification(false);
    localStorage.setItem('blogNotificationDismissedTimestamp', Date.now().toString());
  };

  const addIngredient = (ingredient: string) => {
    if (ingredient && !ingredients.includes(ingredient)) {
      setIngredients([...ingredients, ingredient]);
    }
  };

  const addScannedIngredients = (scannedIngredients: string[]) => {
    setIngredients(prevIngredients => {
        const newIngredients = new Set([...prevIngredients, ...scannedIngredients]);
        return Array.from(newIngredients);
    });
  };

  const removeIngredient = (ingredientToRemove: string) => {
    setIngredients(ingredients.filter(ingredient => ingredient !== ingredientToRemove));
  };

  const clearAllIngredients = () => {
    setIngredients([]);
  };

  const handleGenerateRecipe = useCallback(async (remixPrompt?: string) => {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const generatedRecipe = await generateRecipe(ingredients, dietaryPreference, cuisine, calorieTarget, cookingTime, budget, remixPrompt);
      setRecipe(generatedRecipe);
      
      if (currentUser) {
        await firestoreService.addRecipeToHistory(currentUser.uid, generatedRecipe);
      } else {
        const history: Recipe[] = JSON.parse(localStorage.getItem('recipe-history-guest') || '[]');
        if (!history.some(r => r.title === generatedRecipe.title)) {
          const newHistory = [generatedRecipe, ...history].slice(0, 20); 
          localStorage.setItem('recipe-history-guest', JSON.stringify(newHistory));
        }
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred. Please try again.");
    } finally {
      setIsLoading(false);
       if (remixPrompt) { // scroll to the recipe on remix
        // Use a slight delay to allow the DOM to update
        setTimeout(() => {
          const recipeElement = document.querySelector('.printable-area');
          recipeElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [ingredients, dietaryPreference, cuisine, calorieTarget, cookingTime, budget, currentUser]);

  const navigateTo = (newPage: Page) => {
    if (newPage === 'main') {
      window.location.hash = '';
    } else {
      window.location.hash = `#/${newPage}`;
    }
  };

  const handleNavigateToShop = (recipeToShop: Recipe) => {
    setRecipeForShopping(recipeToShop);
    navigateTo('shop');
  };

  const renderPage = () => {
    if (authLoading) {
      // You can return a global loading spinner here if you want
      return <div className="text-center p-8 mt-8">Loading...</div>;
    }

    switch(page) {
      case 'main':
        return (
          <div className="max-w-3xl mx-auto">
            <section className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 no-print">
              <h2 className="text-2xl md:text-3xl font-bold text-center text-emerald-800 mb-2">What's in your pantry?</h2>
              <p className="text-center text-stone-600 mb-6">Add your ingredients and let our AI chef whip up a recipe for you!</p>
              
              <IngredientInput onAddIngredient={addIngredient} onTogglePantryScanner={() => setIsPantryScannerOpen(true)} />
              <IngredientList ingredients={ingredients} onRemoveIngredient={removeIngredient} onClearAll={clearAllIngredients} />
              
              <div className="mt-8 border-t border-stone-200 pt-6">
                <h3 className="text-lg font-semibold text-center text-emerald-700 mb-4">Customize Your Recipe</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  <CustomSelect 
                    id="diet"
                    label="Dietary Preference"
                    options={dietOptions}
                    value={dietaryPreference}
                    onChange={setDietaryPreference}
                  />
                  <CustomSelect 
                    id="cuisine"
                    label="Cuisine"
                    options={cuisineOptions}
                    value={cuisine}
                    onChange={setCuisine}
                  />
                  <CustomSelect 
                    id="calories"
                    label="Calorie Target"
                    options={calorieOptions}
                    value={calorieTarget}
                    onChange={setCalorieTarget}
                  />
                  <CustomSelect 
                    id="cookingTime"
                    label="Cooking Time"
                    options={cookingTimeOptions}
                    value={cookingTime}
                    onChange={setCookingTime}
                  />
                  <CustomSelect 
                    id="budget"
                    label="Budget"
                    options={budgetOptions}
                    value={budget}
                    onChange={setBudget}
                  />
                </div>
              </div>

              <div className="text-center mt-8">
                <button
                  onClick={() => handleGenerateRecipe()}
                  disabled={isLoading || ingredients.length === 0}
                  className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-full text-lg shadow-md hover:bg-emerald-700 disabled:bg-stone-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                  {isLoading ? 'Crafting Recipe...' : 'Generate Recipe'}
                </button>
              </div>
            </section>

            <RecipeDisplay recipe={recipe} isLoading={isLoading} error={error} onShopIngredients={handleNavigateToShop} currentUser={currentUser} onRemixRecipe={handleGenerateRecipe} onShowToast={showToast} onNavigate={navigateTo} />
          </div>
        );
      case 'saved':
        return currentUser ? <SavedRecipes onNavigateBack={() => navigateTo('main')} onShopIngredients={handleNavigateToShop} currentUser={currentUser} onShowToast={showToast} onNavigate={navigateTo} /> : <Login onNavigate={navigateTo} />;
      case 'history':
        return <RecipeHistory onNavigateBack={() => navigateTo('main')} onShopIngredients={handleNavigateToShop} currentUser={currentUser} onShowToast={showToast} onNavigate={navigateTo} />;
      case 'shop':
        return <Shop onNavigateBack={() => navigateTo('main')} recipe={recipeForShopping} />;
      case 'settings':
        return <Settings onNavigateBack={() => navigateTo('main')} />;
      case 'account':
        return currentUser ? <Account user={currentUser} onNavigateBack={() => navigateTo('main')} /> : <Login onNavigate={navigateTo} />;
      case 'blog':
        return <Blog onNavigateBack={() => navigateTo('main')} currentUser={currentUser} onNavigate={navigateTo} />;
      case 'article':
        return <Article onNavigateBack={() => navigateTo('main')} currentUser={currentUser} onNavigate={navigateTo} />;
      case 'admin':
        return <Admin onNavigateBack={() => navigateTo('main')} />;
      case 'terms':
        return <TermsAndPrivacy onNavigateBack={() => navigateTo('main')} />;
      case 'about':
        return <About onNavigateBack={() => navigateTo('main')} />;
      case 'how-to-use':
        return <HowToUse onNavigateBack={() => navigateTo('main')} />;
      case 'login':
        return <Login onNavigate={navigateTo} />;
      case 'register':
        return <Register onNavigate={navigateTo} />;
      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-amber-50 text-stone-800 flex flex-col">
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <Header onNavigate={navigateTo} className="no-print" currentUser={currentUser} onLogout={handleLogout} onToggleHealthMeter={() => setIsHealthMeterOpen(true)} />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        {renderPage()}
      </main>
      <Footer onNavigate={navigateTo} className="no-print" />
      {showBlogNotification && latestPostTitle && (
        <BlogNotification
          postTitle={latestPostTitle}
          onNavigate={() => navigateTo('blog')}
          onClose={handleCloseNotification}
        />
      )}
      <HealthMeter isOpen={isHealthMeterOpen} onClose={() => setIsHealthMeterOpen(false)} />
      <PantryScanner
        isOpen={isPantryScannerOpen}
        onClose={() => setIsPantryScannerOpen(false)}
        onAddIngredients={addScannedIngredients}
      />
    </div>
  );
}

export default App;