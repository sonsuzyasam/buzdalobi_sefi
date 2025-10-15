import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { IngredientInput } from './components/IngredientInput';
import { RecipeCard } from './components/RecipeCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { WelcomeMessage } from './components/WelcomeMessage';
import { ErrorMessage } from './components/ErrorMessage';
import { ClarificationMessage } from './components/ClarificationMessage';
import { FilterControls } from './components/FilterControls';
import { Footer } from './components/Footer';
import { SearchHistory } from './components/SearchHistory';
import { getRecipesFromIngredients, getIngredientsFromImage } from './services/geminiService';
import type { Recipe } from './types';

// SpeechRecognition type declaration
interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onresult: (event: any) => void;
    onerror: (event: any) => void;
    onstart: () => void;
    onend: () => void;
}
declare global {
    interface Window {
        SpeechRecognition: { new (): SpeechRecognition };
        webkitSpeechRecognition: { new (): SpeechRecognition };
    }
}


const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<string>('');
  const [lastSuccessfulIngredients, setLastSuccessfulIngredients] = useState<string>('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [clarification, setClarification] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [prepTimeFilter, setPrepTimeFilter] = useState<string>('all');
  const [ingredientCountFilter, setIngredientCountFilter] = useState<string>('all');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    try {
        const storedHistory = localStorage.getItem('recipeSearchHistory');
        if (storedHistory) {
            setSearchHistory(JSON.parse(storedHistory));
        }
    } catch (e) {
        console.error("Failed to parse search history from localStorage", e);
    }
  }, []);

  useEffect(() => {
    try {
        localStorage.setItem('recipeSearchHistory', JSON.stringify(searchHistory));
    } catch (e) {
        console.error("Failed to save search history to localStorage", e);
    }
  }, [searchHistory]);

  const updateSearchHistory = (searchTerm: string) => {
    const trimmedTerm = searchTerm.trim();
    if (!trimmedTerm) return;

    setSearchHistory(prev => {
        const newHistory = [trimmedTerm, ...prev.filter(item => item !== trimmedTerm)];
        return newHistory.slice(0, 5); // Keep last 5 searches
    });
  };

  const handleGetRecipes = useCallback(async () => {
    if (!ingredients.trim()) {
      setError('Lütfen en az bir malzeme girin.');
      return;
    }
    setLoadingText('Tarifler aranıyor...');
    setIsLoading(true);
    setError(null);
    setClarification(null);
    setHasSearched(true);
    setRecipes([]);
    setFilteredRecipes([]);
    setLastSuccessfulIngredients('');
    setPrepTimeFilter('all');
    setIngredientCountFilter('all');

    try {
      const result = await getRecipesFromIngredients(ingredients);
      if (result.clarificationNeeded) {
        setClarification(result.clarificationNeeded);
        setRecipes([]);
      } else {
        setRecipes(result.recipes);
        if (result.recipes.length > 0) {
          setLastSuccessfulIngredients(ingredients);
          updateSearchHistory(ingredients);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Tarifler alınırken bir hata oluştu. Lütfen daha sonra tekrar deneyin.');
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  }, [ingredients]);

  const handleGetMoreRecipes = useCallback(async () => {
    if (!lastSuccessfulIngredients) return;

    setLoadingText('Yeni tarifler aranıyor...');
    setIsLoading(true);
    setError(null);
    setClarification(null);

    try {
        const existingRecipeNames = recipes.map(r => r.recipeName);
        const result = await getRecipesFromIngredients(lastSuccessfulIngredients, existingRecipeNames);

        if (result.recipes.length > 0) {
            setRecipes(prevRecipes => [...prevRecipes, ...result.recipes]);
        } else {
            setError('Bu malzemelerle başka yeni bir tarif bulunamadı.');
        }

    } catch (err) {
        console.error(err);
        setError('Yeni tarifler alınırken bir hata oluştu.');
    } finally {
        setIsLoading(false);
    }
  }, [lastSuccessfulIngredients, recipes]);


  const appendIngredients = (newIngredients: string) => {
    setIngredients(prev => prev ? `${prev}, ${newIngredients}` : newIngredients);
  };

  const handleImageFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        setError('Lütfen geçerli bir resim dosyası seçin.');
        return;
    }

    setLoadingText('Resim analiz ediliyor...');
    setIsLoading(true);
    setError(null);
    setClarification(null);
    setHasSearched(false);
    setRecipes([]);

    try {
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64Data = (reader.result as string).split(',')[1];
            try {
                const identifiedIngredients = await getIngredientsFromImage(base64Data, file.type);
                if (identifiedIngredients) {
                    appendIngredients(identifiedIngredients);
                } else {
                    setError('Resimde malzeme bulunamadı veya resim anlaşılamadı.');
                }
            } catch (err) {
                 console.error(err);
                 setError('Resim analizi sırasında bir hata oluştu.');
            } finally {
                 setIsLoading(false);
                 if (event.target) {
                    event.target.value = '';
                 }
            }
        };
        reader.readAsDataURL(file);
    } catch (err) {
        console.error(err);
        setError('Dosya okunurken bir hata oluştu.');
        setIsLoading(false);
    }
  }, []);

  const handleVoiceInput = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Tarayıcınız ses tanıma özelliğini desteklemiyor.');
      return;
    }
    
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'tr-TR';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      setClarification(null);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      if (event.error === 'no-speech') {
        setError('Ses algılanamadı. Lütfen tekrar deneyin.');
      } else if (event.error === 'not-allowed') {
        setError('Mikrofon erişim izni verilmedi. Lütfen tarayıcı ayarlarınızı kontrol edin.');
      } else {
        setError('Ses tanıma sırasında bir hata oluştu.');
      }
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      appendIngredients(transcript);
    };
    
    recognition.start();

  }, [isListening]);

  const parsePrepTime = (timeStr: string): number => {
    if (!timeStr) return Infinity;
    const numbers = timeStr.match(/\d+/g);
    if (numbers) {
      return parseInt(numbers[0], 10);
    }
    return Infinity;
  };

  useEffect(() => {
    let tempRecipes = [...recipes];

    if (prepTimeFilter !== 'all') {
      tempRecipes = tempRecipes.filter(recipe => {
        const time = parsePrepTime(recipe.prepTime);
        if (prepTimeFilter === '<15') return time < 15;
        if (prepTimeFilter === '15-30') return time >= 15 && time <= 30;
        if (prepTimeFilter === '>30') return time > 30;
        return true;
      });
    }

    if (ingredientCountFilter !== 'all') {
      tempRecipes = tempRecipes.filter(recipe => {
        const count = recipe.ingredients.length;
        if (ingredientCountFilter === '<4') return count <= 3;
        if (ingredientCountFilter === '4-6') return count >= 4 && count <= 6;
        if (ingredientCountFilter === '>6') return count > 6;
        return true;
      });
    }

    setFilteredRecipes(tempRecipes);
  }, [recipes, prepTimeFilter, ingredientCountFilter]);

  const handleHistoryClick = (term: string) => {
    setIngredients(term);
  };

  const renderContent = () => {
    if (isLoading && (loadingText === 'Tarifler aranıyor...' || loadingText === 'Yeni tarifler aranıyor...')) {
        // Show spinner only for initial search, for "get more" the button shows loading state.
        if (recipes.length === 0) return <LoadingSpinner />;
    }
    if (error) {
      return <ErrorMessage message={error} />;
    }
    if (clarification) {
      return <ClarificationMessage message={clarification} />;
    }
    if (!hasSearched && !isLoading) {
      return <WelcomeMessage />;
    }
    if (filteredRecipes.length > 0) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRecipes.map((recipe, index) => (
            <RecipeCard key={index} recipe={recipe} />
          ))}
        </div>
      );
    }
    if (recipes.length > 0 && filteredRecipes.length === 0 && !isLoading) {
        return (
            <div className="text-center py-10 px-6 bg-white rounded-lg shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V10zM15 10a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 01-1 1h-2a1 1 0 01-1-1v-3zM15 17a1 1 0 011-1h2a1 1 0 011 1v3a1 1 0 01-1 1h-2a1 1 0 01-1-1v-3z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">Filtrelerle Eşleşen Tarif Bulunamadı</h3>
                <p className="mt-1 text-sm text-gray-500">Filtre kriterlerinizi değiştirmeyi veya sıfırlamayı deneyin.</p>
            </div>
        );
    }
    if (hasSearched && recipes.length === 0 && !isLoading) {
        return (
            <div className="text-center py-10 px-6 bg-white rounded-lg shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900">Uygun Tarif Bulunamadı</h3>
                <p className="mt-1 text-sm text-gray-500">Girdiğiniz malzemelerle hızlı ve pratik bir tarif bulamadık. Farklı malzemelerle tekrar deneyebilirsiniz.</p>
            </div>
        );
    }
    return null;
  };


  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800 flex flex-col">
      <Header />
      <main className="container mx-auto px-4 py-8 flex-grow">
        <IngredientInput
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          onSubmit={handleGetRecipes}
          isLoading={isLoading}
          onVoiceInput={handleVoiceInput}
          onImageFileChange={handleImageFileChange}
          isListening={isListening}
          loadingText={loadingText}
        />

        <SearchHistory history={searchHistory} onHistoryClick={handleHistoryClick} />
        
        {recipes.length > 0 && !isLoading && (
          <div className="my-8 space-y-4">
            <FilterControls
              prepTimeFilter={prepTimeFilter}
              ingredientCountFilter={ingredientCountFilter}
              onPrepTimeChange={(e) => setPrepTimeFilter(e.target.value)}
              onIngredientCountChange={(e) => setIngredientCountFilter(e.target.value)}
              recipeCount={filteredRecipes.length}
            />
            {lastSuccessfulIngredients && (
                 <div className="max-w-3xl mx-auto">
                    <button
                        onClick={handleGetMoreRecipes}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:bg-teal-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                        >
                        {isLoading && loadingText === 'Yeni tarifler aranıyor...' ? (
                            <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {loadingText}
                            </>
                        ) : (
                            'Daha Fazla Tarif Bul'
                        )}
                    </button>
                 </div>
            )}
          </div>
        )}

        <div className={recipes.length > 0 && !isLoading ? "" : "mt-12"}>
          {renderContent()}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;