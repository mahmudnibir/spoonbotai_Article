import React, { useState, useEffect, useMemo } from 'react';
import type { Recipe } from '../types';
import { categorizeIngredients } from '../services/geminiService';
import Spinner from './Spinner';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PrinterIcon } from './icons/PrinterIcon';
import { InstacartIcon } from './icons/InstacartIcon';
import { AmazonFreshIcon } from './icons/AmazonFreshIcon';
import { WalmartIcon } from './icons/WalmartIcon';
import { ThriveMarketIcon } from './icons/ThriveMarketIcon';
import { KrogerIcon } from './icons/KrogerIcon';
import { WholeFoodsIcon } from './icons/WholeFoodsIcon';


interface ShopProps {
  onNavigateBack: () => void;
  recipe: Recipe | null;
}

const groceryServices = [
  { name: 'Instacart', searchUrl: 'https://www.instacart.com/store/search/', icon: <InstacartIcon className="h-8 w-auto" /> },
  { name: 'Amazon Fresh', searchUrl: 'https://www.amazon.com/s?k=', icon: <AmazonFreshIcon className="h-8 w-auto" /> },
  { name: 'Walmart', searchUrl: 'https://www.walmart.com/search?q=', icon: <WalmartIcon className="h-8 w-auto" /> },
  { name: 'Thrive Market', searchUrl: 'https://thrivemarket.com/catalog?q=', icon: <ThriveMarketIcon className="h-8 w-auto" /> },
  { name: 'Kroger', searchUrl: 'https://www.kroger.com/search?query=', icon: <KrogerIcon className="h-8 w-auto" /> },
  { name: 'Whole Foods', searchUrl: 'https://www.wholefoodsmarket.com/search?text=', icon: <WholeFoodsIcon className="h-8 w-auto" /> },
];

const Shop: React.FC<ShopProps> = ({ onNavigateBack, recipe }) => {
  const [listItems, setListItems] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [newItem, setNewItem] = useState('');

  useEffect(() => {
    if (recipe) {
      setIsLoading(true);
      setError(null);
      categorizeIngredients(recipe.ingredients)
        .then(data => {
          const filteredData = Object.entries(data).reduce((acc, [key, value]) => {
            if (value && value.length > 0) {
              acc[key] = value;
            }
            return acc;
          }, {} as Record<string, string[]>);
          setListItems(filteredData);
        })
        .catch(err => {
          console.error(err);
          setError(err instanceof Error ? err.message : "Could not categorize ingredients.");
        })
        .finally(() => setIsLoading(false));
    } else {
        setIsLoading(false);
    }
  }, [recipe]);
  
  const totalItems = useMemo(() => Object.values(listItems).flat().length, [listItems]);

  const handleCheckItem = (ingredient: string) => {
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ingredient)) {
        newSet.delete(ingredient);
      } else {
        newSet.add(ingredient);
      }
      return newSet;
    });
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedItem = newItem.trim();
    if (!trimmedItem) return;

    setListItems(prev => {
      const newList = { ...prev };
      const customCategory = 'Custom Items';
      if (!newList[customCategory]) {
        newList[customCategory] = [];
      }
      // Add only if not already on the list anywhere
      if (!Object.values(newList).flat().includes(trimmedItem)) {
        newList[customCategory] = [...newList[customCategory], trimmedItem];
      }
      return newList;
    });
    setNewItem('');
  };

  const handleRemoveItem = (category: string, itemToRemove: string) => {
    setListItems(prev => {
      const newList = { ...prev };
      newList[category] = newList[category].filter(item => item !== itemToRemove);
      // Remove category if it becomes empty
      if (newList[category].length === 0) {
        delete newList[category];
      }
      return newList;
    });
    // Also remove from checked items if it was checked
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemToRemove);
      return newSet;
    });
  };
  
  const shoppingQuery = useMemo(() => {
    return Object.values(listItems)
      .flat()
      .filter(ing => !checkedItems.has(ing))
      .map(ing => ing.split(',')[0].split('(')[0].replace(/(\d+\s*\d\/\d+|\d+\/\d+|\d+-\d+|\d+\.\d+|\d+)/, '').trim())
      .join(', ');
  }, [listItems, checkedItems]);


  const generateShopURL = (baseURL: string, query: string) => {
    return `${baseURL}${encodeURIComponent(query)}`;
  };
  
  const handlePrint = () => {
    window.print();
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center py-12">
          <Spinner />
          <p className="mt-4 text-stone-600 font-serif">Categorizing your shopping list...</p>
        </div>
      );
    }

    if (error) {
       return (
        <div className="text-center py-12 bg-red-50 p-6 rounded-lg">
          <h3 className="text-xl font-serif text-red-800">Oops! Something went wrong.</h3>
          <p className="text-stone-600 mt-2">{error}</p>
        </div>
      );
    }
    
    if (!recipe) {
      return (
        <div className="text-center py-12">
          <h3 className="text-xl font-serif text-emerald-800">No Recipe Selected</h3>
          <p className="text-stone-500 mt-2">Go back and generate a recipe to create a shopping list.</p>
        </div>
      );
    }

    return (
       <div className="printable-shop-list">
          <div className="text-center mb-6 no-print">
            <h3 className="text-xl font-semibold text-stone-700">Shopping List for:</h3>
            <p className="text-2xl font-bold text-emerald-700 font-serif">{recipe.title}</p>
          </div>
          
          {/* Print-only header */}
          <div className="hidden print:block mb-4">
            <h3 className="text-lg font-bold text-black">Shopping List: {recipe.title}</h3>
            <p className="text-sm text-gray-600">Generated by Spoonbot AI</p>
          </div>

          <form onSubmit={handleAddItem} className="flex gap-2 mb-4 no-print">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add another item..."
              className="flex-grow p-2 bg-amber-100/60 border border-amber-300 text-stone-700 placeholder:text-stone-500 rounded-full focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="bg-emerald-500 text-white p-2.5 rounded-full hover:bg-emerald-600 transition-colors flex-shrink-0 shadow"
              aria-label="Add Item"
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          </form>

          <div className="flex justify-between items-center mb-4 no-print">
            <p className="text-sm font-semibold text-stone-600">
              {checkedItems.size} / {totalItems} items checked
            </p>
             <button
                onClick={handlePrint}
                className="flex items-center gap-2 text-stone-600 font-semibold py-2 px-3 rounded-full text-sm hover:bg-stone-100"
            >
                <PrinterIcon className="h-5 w-5" />
                <span>Print List</span>
            </button>
          </div>
          
          <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 list-container">
            {Object.entries(listItems).map(([category, items]) => (
                <div key={category}>
                    <h4 className="font-bold text-emerald-800 text-lg mb-2 border-b-2 border-emerald-200 pb-1">{category}</h4>
                    <ul className="space-y-2.5">
                        {items.map(ingredient => {
                           const isChecked = checkedItems.has(ingredient);
                           return (
                            <li key={ingredient} className="flex items-center justify-between list-item group">
                                <label className="flex items-center space-x-3 cursor-pointer flex-grow">
                                    <input 
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={() => handleCheckItem(ingredient)}
                                        className="h-5 w-5 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className={`text-stone-800 transition-colors ${isChecked ? 'line-through text-stone-400 strikethrough-on-print' : ''} group-hover:text-emerald-700`}>
                                      {ingredient}
                                    </span>
                                </label>
                                <button
                                    onClick={() => handleRemoveItem(category, ingredient)}
                                    className="p-1 text-stone-400 hover:text-red-600 hover:bg-red-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity no-print"
                                    aria-label={`Remove ${ingredient}`}
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </li>
                           );
                        })}
                    </ul>
                </div>
            ))}
            </div>
            {totalItems === 0 && <p className="text-center text-stone-500 italic">Your shopping list is empty!</p>}
          </div>
          <div className="no-print">
            <p className="text-center text-stone-600 mb-6">
              Click a service below to shop online for your <strong className="text-emerald-700">unchecked</strong> ingredients.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {groceryServices.map((service) => (
                <a
                  key={service.name}
                  href={generateShopURL(service.searchUrl, shoppingQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex flex-col items-center justify-center gap-3 p-4 bg-white border border-stone-200 rounded-xl shadow-sm transition-all duration-300 transform hover:shadow-lg hover:-translate-y-1 ${!shoppingQuery ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:border-emerald-400'}`}
                  onClick={(e) => !shoppingQuery && e.preventDefault()}
                  aria-disabled={!shoppingQuery}
                >
                  {service.icon}
                  <span className="font-semibold text-stone-700 text-sm text-center">{service.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      );
  };

  return (
    <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 animate-fade-in-up">
      <div className="flex justify-between items-center mb-6 border-b border-stone-200 pb-4 no-print">
        <h2 className="text-3xl font-bold text-emerald-800">Shopping List</h2>
        <button
          onClick={onNavigateBack}
          className="text-sm text-emerald-600 font-semibold hover:text-emerald-800 transition-colors"
        >
          &larr; Back to Generator
        </button>
      </div>
      
      {renderContent()}

       <p className="text-center text-xs text-stone-400 mt-8 no-print">
        Note: Spoonbot AI is not affiliated with any of these services. Clicking a link will open it in a new tab.
      </p>
    </div>
  );
};

export default Shop;