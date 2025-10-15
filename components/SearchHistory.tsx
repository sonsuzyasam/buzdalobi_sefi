import React from 'react';

interface SearchHistoryProps {
  history: string[];
  onHistoryClick: (term: string) => void;
}

export const SearchHistory: React.FC<SearchHistoryProps> = ({ history, onHistoryClick }) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto mt-4">
        <h4 className="text-sm font-semibold text-gray-600 mb-2">Arama Geçmişi:</h4>
        <div className="flex flex-wrap gap-2">
            {history.map((term, index) => (
                <button
                    key={index}
                    onClick={() => onHistoryClick(term)}
                    className="bg-gray-200 text-gray-700 text-xs font-medium px-3 py-1 rounded-full hover:bg-gray-300 transition-colors"
                    title={`"${term}" ile tekrar ara`}
                >
                    {term}
                </button>
            ))}
        </div>
    </div>
  );
};