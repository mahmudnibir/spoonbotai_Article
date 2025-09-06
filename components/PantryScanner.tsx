import React, { useState, useRef, useCallback } from 'react';
import { XIcon } from './icons/XIcon';
import { CameraIcon } from './icons/CameraIcon';
import { identifyIngredientsFromImage } from '../services/geminiService';
import Spinner from './Spinner';

interface PantryScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddIngredients: (ingredients: string[]) => void;
}

const PantryScanner: React.FC<PantryScannerProps> = ({ isOpen, onClose, onAddIngredients }) => {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scannedIngredients, setScannedIngredients] = useState<string[]>([]);
  const [selectedForAdding, setSelectedForAdding] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setImageDataUrl(null);
    setSelectedFile(null);
    setIsLoading(false);
    setError(null);
    setScannedIngredients([]);
    setSelectedForAdding(new Set());
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      resetState();
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!imageDataUrl || !selectedFile) return;

    setIsLoading(true);
    setError(null);
    setScannedIngredients([]);

    try {
      const base64String = imageDataUrl.split(',')[1];
      const mimeType = selectedFile.type;
      const ingredients = await identifyIngredientsFromImage(base64String, mimeType);
      setScannedIngredients(ingredients);
      setSelectedForAdding(new Set(ingredients)); // Pre-select all by default
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSelection = (ingredient: string) => {
    setSelectedForAdding(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ingredient)) {
        newSet.delete(ingredient);
      } else {
        newSet.add(ingredient);
      }
      return newSet;
    });
  };
  
  const handleAddSelected = () => {
    onAddIngredients(Array.from(selectedForAdding));
    handleClose();
  };

  if (!isOpen) return null;
  
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg m-4 border border-stone-200 flex flex-col max-h-[90vh] animate-fade-in-up">
        <div className="flex items-center justify-between p-4 border-b border-stone-200">
          <h2 className="text-xl font-bold text-emerald-800 flex items-center gap-2">
            <CameraIcon className="h-6 w-6"/>
            Scan Your Pantry
          </h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-full text-stone-500 hover:bg-stone-200"
            aria-label="Close Pantry Scanner"
          >
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {error && (
             <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
              <p className="font-bold">Scan Failed</p>
              <p>{error}</p>
            </div>
          )}

          {!imageDataUrl && (
            <div className="text-center">
              <p className="text-stone-600 mb-4">Upload a photo of your ingredients and our AI will identify them for you!</p>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-emerald-600 text-white font-bold py-3 px-8 rounded-full text-lg shadow-md hover:bg-emerald-700 transition-all transform hover:scale-105"
              >
                Upload Photo
              </button>
            </div>
          )}

          {imageDataUrl && (
            <div className="space-y-4">
              <img src={imageDataUrl} alt="Pantry ingredients" className="w-full h-auto max-h-64 object-contain rounded-lg border border-stone-200" />
              
              {isLoading ? (
                <div className="text-center py-4">
                  <Spinner />
                  <p className="text-stone-600 mt-2 font-serif">Scanning for ingredients...</p>
                </div>
              ) : (
                <>
                  {scannedIngredients.length === 0 ? (
                    <div className="text-center">
                       <button
                        onClick={handleScan}
                        className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-full shadow-sm hover:bg-emerald-700 transition-all"
                      >
                        Scan Ingredients
                      </button>
                      <button onClick={resetState} className="ml-2 text-sm text-stone-500 hover:underline">
                        Choose a different photo
                      </button>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-semibold text-stone-800 mb-2">Ingredients Found:</h3>
                      <p className="text-xs text-stone-500 mb-3">Uncheck any items you don't want to add.</p>
                      <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-stone-50 rounded-lg border">
                        {scannedIngredients.map(ing => (
                           <label key={ing} className="flex items-center space-x-3 cursor-pointer p-1 rounded hover:bg-stone-200">
                                <input 
                                    type="checkbox"
                                    checked={selectedForAdding.has(ing)}
                                    onChange={() => handleToggleSelection(ing)}
                                    className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="text-stone-700">{ing}</span>
                            </label>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-stone-200 bg-stone-50/50 rounded-b-2xl">
          <div className="flex justify-end gap-3">
            <button
              onClick={handleClose}
              className="font-semibold py-2 px-5 rounded-full text-sm text-stone-600 hover:bg-stone-200 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddSelected}
              disabled={selectedForAdding.size === 0}
              className="bg-emerald-600 text-white font-bold py-2 px-5 rounded-full text-sm shadow-sm hover:bg-emerald-700 transition-all disabled:bg-stone-400 disabled:cursor-not-allowed"
            >
              Add {selectedForAdding.size} Ingredients
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PantryScanner;
