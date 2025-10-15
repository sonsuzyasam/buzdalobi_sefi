import React, { useState } from 'react';
import type { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden transform hover:scale-105 hover:shadow-xl transition-all duration-300 flex flex-col h-full border border-gray-100 group">
      <div className="relative h-48 bg-gradient-to-br from-green-100 to-teal-100 flex items-center justify-center overflow-hidden">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-green-600 opacity-70 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-3deg]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 15.25a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15.25V8.25a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 8.25v7z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 00-7.5 0" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 19.5v.75a2.25 2.25 0 002.25 2.25h6a2.25 2.25 0 002.25-2.25v-.75" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 11.25h.008v.008H8v-.008z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.25h.008v.008H12v-.008z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11.25h.008v.008H16v-.008z" />
        </svg>
      </div>
      <div className="p-6 flex-grow flex flex-col">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{recipe.recipeName}</h3>
        <p className="text-gray-600 mb-4 flex-grow">{recipe.description}</p>
        
        <div className="mt-auto">
            <div className="flex items-center text-sm text-gray-500 mb-3 space-x-4">
                <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    <span>{recipe.prepTime}</span>
                </div>
                <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                    </svg>
                    <span>{recipe.servings}</span>
                </div>
            </div>
          <h4 className="font-semibold text-gray-700 mb-2">Malzemeler:</h4>
          <ul className="list-disc list-inside space-y-1 text-gray-600 mb-4">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>

          <h4 className="font-semibold text-gray-700 mb-2">Talimatlar:</h4>
          <ol className="list-decimal list-inside space-y-2 text-gray-600">
            {recipe.instructions.map((instruction, index) => (
              <li key={index}>{instruction}</li>
            ))}
          </ol>

          <div className="mt-6 border-t pt-4">
            <button
              onClick={() => setIsDetailsOpen(!isDetailsOpen)}
              className="w-full flex justify-between items-center text-left font-semibold text-green-700 hover:text-green-800 transition-colors"
            >
              <span>Besin Değerleri ve Faydaları</span>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className={`h-5 w-5 transform transition-transform duration-300 ${isDetailsOpen ? 'rotate-180' : ''}`} 
                viewBox="0 0 20 20" 
                fill="currentColor"
              >
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isDetailsOpen ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
              <div className="space-y-4 text-sm text-gray-600">
                <div>
                  <h5 className="font-semibold text-gray-800 flex items-center">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.934l.643-.643a1 1 0 00-1.414-1.414l-1.45 1.45a1 1 0 00-.293.707V6h-2a1 1 0 00-1 1v1.414a1 1 0 00.293.707l1.45 1.45a1 1 0 001.414-1.414l-.643-.643c.208.376.477.704.822.934a1 1 0 001.45-.385l1.5-2.5a1 1 0 000-1l-1.5-2.5z" clipRule="evenodd" /><path d="M8.293 10.293a1 1 0 011.414 0l2 2a1 1 0 01-1.414 1.414L10 11.414l-1.293 1.293a1 1 0 01-1.414-1.414l2-2z" /></svg>
                     Kalori
                  </h5>
                  <p>{recipe.calories}</p>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-800 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" /></svg>
                    Besin Değerleri
                  </h5>
                  <ul className="list-disc list-inside ml-4">
                    {recipe.nutrition.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-800 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
                    Faydaları
                  </h5>
                  <p>{recipe.benefits}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};