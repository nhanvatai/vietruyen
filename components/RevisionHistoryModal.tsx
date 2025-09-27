import React from 'react';
import { Revision } from '../types';
import { HistoryIcon, XIcon } from './icons/Icons';

interface RevisionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  revisions: Revision[];
  onRestore: (content: string) => void;
}

const formatTimestamp = (timestamp: number) => {
    return new Intl.DateTimeFormat('vi-VN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(timestamp));
}

const RevisionHistoryModal: React.FC<RevisionHistoryModalProps> = ({ isOpen, onClose, revisions, onRestore }) => {
  if (!isOpen) return null;

  const sortedRevisions = [...revisions].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-2xl h-[80vh] flex flex-col shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <HistoryIcon className="w-6 h-6 text-indigo-400"/>
            <h3 className="text-xl font-bold">Lịch Sử Chỉnh Sửa</h3>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded-full">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-grow overflow-y-auto pr-2">
            {sortedRevisions.length > 0 ? (
                <ul className="space-y-3">
                    {sortedRevisions.map((revision, index) => (
                    <li key={revision.timestamp} className="bg-gray-700 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold text-gray-300">
                                {formatTimestamp(revision.timestamp)}
                                {index === 0 && <span className="text-xs text-green-400 ml-2">(Hiện tại)</span>}
                            </span>
                            <button
                                onClick={() => onRestore(revision.content)}
                                disabled={index === 0}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-3 rounded-md text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Phục Hồi
                            </button>
                        </div>
                        <p className="text-gray-400 text-sm bg-gray-900/50 p-3 rounded-md whitespace-pre-wrap max-h-24 overflow-y-auto">
                            {revision.content || "(Trống)"}
                        </p>
                    </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center text-gray-500 pt-10">
                    <p>Chưa có lịch sử chỉnh sửa nào được ghi lại.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default RevisionHistoryModal;
