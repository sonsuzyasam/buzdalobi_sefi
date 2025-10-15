
import React, { useRef } from 'react';

interface IngredientInputProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onVoiceInput: () => void;
  onImageFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isListening: boolean;
  loadingText: string;
}

export const IngredientInput: React.FC<IngredientInputProps> = ({ 
  value, 
  onChange, 
  onSubmit, 
  isLoading, 
  onVoiceInput, 
  onImageFileChange,
  isListening,
  loadingText,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  const isBusy = isLoading || isListening;

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg max-w-3xl mx-auto border border-gray-100">
      <label htmlFor="ingredients" className="block text-lg font-medium text-gray-700 mb-2">
        Malzemelerinizi Girin
      </label>
      <p className="text-sm text-gray-500 mb-4">
        Elinizdeki malzemeleri yazın, sesle söyleyin veya fotoğrafını yükleyin. (Örn: yumurta, domates, peynir)
      </p>
      <textarea
        id="ingredients"
        value={value}
        onChange={onChange}
        disabled={isBusy}
        placeholder="Yumurta, domates, soğan, peynir..."
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 ease-in-out h-28 resize-none disabled:bg-gray-100"
      />
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-[auto_auto_1fr] gap-2">
         <button
          onClick={onVoiceInput}
          disabled={isBusy}
          className={`flex-shrink-0 flex items-center justify-center p-3 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${isListening ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
          aria-label="Sesle malzeme gir"
          title="Sesle malzeme gir"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-14 0m7 7v4m0 0H8m4 0h-4m-4-8a1 1 0 011-1h12a1 1 0 110 2H6a1 1 0 01-1-1z" />
          </svg>
        </button>
        <input
            type="file"
            ref={fileInputRef}
            onChange={onImageFileChange}
            accept="image/*"
            className="hidden"
            disabled={isBusy}
        />
        <button
          onClick={handleImageButtonClick}
          disabled={isBusy}
          className="flex-shrink-0 flex items-center justify-center p-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          aria-label="Fotoğraftan malzeme ekle"
          title="Fotoğraftan malzeme ekle"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button
          onClick={onSubmit}
          disabled={isBusy}
          className="w-full flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:bg-green-300 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {loadingText}
            </>
          ) : (
            'Harika Tarifler Bul'
          )}
        </button>
      </div>
    </div>
  );
};