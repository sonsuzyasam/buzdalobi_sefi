import React from 'react';

interface ClarificationMessageProps {
    message: string;
}

export const ClarificationMessage: React.FC<ClarificationMessageProps> = ({ message }) => {
    return (
        <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-800 p-4 rounded-md" role="status">
            <div className="flex">
                <div className="py-1">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.546-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div>
                    <p className="font-bold">Daha İyi Tarifler İçin Bir Sorum Var</p>
                    <p className="text-sm">{message}</p>
                </div>
            </div>
        </div>
    );
};
