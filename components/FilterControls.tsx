import React from 'react';

interface FilterControlsProps {
  prepTimeFilter: string;
  ingredientCountFilter: string;
  onPrepTimeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onIngredientCountChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  recipeCount: number;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  prepTimeFilter,
  ingredientCountFilter,
  onPrepTimeChange,
  onIngredientCountChange,
  recipeCount
}) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md max-w-3xl mx-auto flex flex-col sm:flex-row gap-4 items-center border border-gray-100">
      <div className="flex-1 w-full">
        <label htmlFor="prepTime" className="block text-sm font-medium text-gray-700">
          Hazırlanma Süresi
        </label>
        <select
          id="prepTime"
          name="prepTime"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
          value={prepTimeFilter}
          onChange={onPrepTimeChange}
          aria-label="Hazırlanma süresine göre filtrele"
        >
          <option value="all">Tümü</option>
          <option value="<15">15 Dakikadan Az</option>
          <option value="15-30">15-30 Dakika</option>
          <option value=">30">30 Dakikadan Fazla</option>
        </select>
      </div>
      <div className="flex-1 w-full">
        <label htmlFor="ingredientCount" className="block text-sm font-medium text-gray-700">
          Malzeme Sayısı
        </label>
        <select
          id="ingredientCount"
          name="ingredientCount"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
          value={ingredientCountFilter}
          onChange={onIngredientCountChange}
          aria-label="Malzeme sayısına göre filtrele"
        >
          <option value="all">Tümü</option>
          <option value="<4">3 ve Daha Az</option>
          <option value="4-6">4-6 Malzeme</option>
          <option value=">6">6'dan Fazla</option>
        </select>
      </div>
       <div className="text-sm font-semibold text-gray-600 pt-6 text-nowrap">
          {recipeCount} tarif bulundu
       </div>
    </div>
  );
};