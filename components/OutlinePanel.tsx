import React, { useState } from 'react';
// FIX: Import PlotOutline from types.ts as it's the new source of truth for this type.
import type { PlotOutline } from '../types';
import { ChevronDownIcon, XIcon } from './icons/Icons';

interface OutlinePanelProps {
  outline: PlotOutline;
  isOpen: boolean;
  onClose: () => void;
}

const OutlinePanel: React.FC<OutlinePanelProps> = ({ outline, isOpen, onClose }) => {
  const [expandedActs, setExpandedActs] = useState<Set<number>>(new Set([0]));

  const toggleAct = (index: number) => {
    const newSet = new Set(expandedActs);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setExpandedActs(newSet);
  };

  const panelContent = (
      <>
        <div className="flex justify-between items-center mb-4 p-4 border-b border-gray-700">
            <h2 className="text-xl font-bold">Dàn Ý Câu Chuyện</h2>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
                <XIcon className="w-6 h-6" />
            </button>
        </div>
        <div className="flex-grow overflow-y-auto p-4">
            <div className="space-y-3">
                {outline.acts.map((act, index) => (
                    <div key={index} className="border-b border-gray-700 last:border-b-0 pb-3 last:pb-0">
                        <button
                            onClick={() => toggleAct(index)}
                            className="w-full flex justify-between items-center text-left p-2 rounded-md hover:bg-gray-700 transition"
                            aria-expanded={expandedActs.has(index)}
                        >
                            <div className="flex flex-col">
                                <span className="font-bold text-indigo-400 text-lg">{act.title}</span>
                                <span className="text-sm text-gray-400">{act.description}</span>
                            </div>
                            <ChevronDownIcon className={`w-6 h-6 transform transition-transform ${expandedActs.has(index) ? 'rotate-180' : ''}`} />
                        </button>
                        {expandedActs.has(index) && (
                            <div className="mt-3 pl-6 pr-2 space-y-4 border-l-2 border-indigo-500">
                                {act.parts.map((part, partIndex) => (
                                    <div key={partIndex}>
                                        <h5 className="font-semibold text-gray-200">{part.title}</h5>
                                        <p className="text-gray-400 text-sm mt-1">{part.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
      </>
  );

  return (
    <aside
        className={`w-96 bg-gray-800 flex-shrink-0 flex flex-col border-l border-gray-700 transition-all duration-300 ease-in-out ${
          isOpen ? 'w-96' : 'w-0'
        } overflow-hidden hidden lg:flex`}
      >
       {panelContent}
    </aside>
  );
};

export default OutlinePanel;