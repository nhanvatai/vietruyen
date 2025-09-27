import React from 'react';
import Loader from './Loader';
import { RefreshCwIcon } from './icons/Icons';

interface AiSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  suggestions: string[];
  isLoading: boolean;
  onSelect?: (suggestion: string) => void;
  actionText?: string;
  onAction?: () => void;
  isActionLoading?: boolean;
}

const AiSuggestionsModal: React.FC<AiSuggestionsModalProps> = ({ 
    isOpen, 
    onClose, 
    title, 
    suggestions, 
    isLoading, 
    onSelect,
    actionText,
    onAction,
    isActionLoading
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold mb-4">{title}</h3>
        {isLoading ? <div className="flex justify-center"><Loader /></div> : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {suggestions.map((s, i) => (
              onSelect ? (
                 <div key={i} onClick={() => onSelect(s)} className="p-3 bg-gray-700 rounded-md hover:bg-indigo-600 cursor-pointer transition">
                    {s}
                 </div>
              ) : (
                 <div key={i} className="p-3 bg-gray-700 rounded-md whitespace-pre-wrap">
                    {s}
                 </div>
              )
            ))}
             {suggestions.length === 0 && <p className="text-gray-400">Không có gợi ý nào.</p>}
          </div>
        )}
        {onAction && actionText && !isLoading && (
            <div className="mt-4 pt-4 border-t border-gray-700">
                <button 
                    onClick={onAction}
                    disabled={isActionLoading}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                    {isActionLoading ? <Loader /> : <RefreshCwIcon className="w-5 h-5"/>}
                    {actionText}
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default AiSuggestionsModal;