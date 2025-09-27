import React, { useRef } from 'react';
import { DownloadIcon, UploadIcon, XIcon } from './icons/Icons';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  isStoryLoaded: boolean;
}

const BackupModal: React.FC<BackupModalProps> = ({ isOpen, onClose, onExport, onImport, isStoryLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImport(file);
    }
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Lưu Trữ & Phục Hồi</h3>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded-full">
                <XIcon className="w-6 h-6" />
            </button>
        </div>
        <p className="text-gray-400 mb-6 text-sm">Xuất câu chuyện của bạn thành một tệp để lưu trữ an toàn, hoặc nhập một tệp đã có để tiếp tục công việc.</p>
        <div className="space-y-4">
            <button
                onClick={onExport}
                disabled={!isStoryLoaded}
                className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <DownloadIcon className="w-5 h-5" />
                Xuất Truyện Ra Tệp (.json)
            </button>
             <button
                onClick={handleUploadClick}
                className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition"
            >
                <UploadIcon className="w-5 h-5" />
                Nhập Truyện Từ Tệp
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept=".json,application/json"
            />
        </div>
      </div>
    </div>
  );
};

export default BackupModal;
