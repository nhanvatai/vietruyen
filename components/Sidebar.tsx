import React, { useState, useRef, useEffect } from 'react';
import { Chapter, ChapterStatus } from '../types';
import { PlusIcon, TrashIcon, CopyIcon, GripVerticalIcon, XIcon } from './icons/Icons';

interface SidebarProps {
  chapters: Chapter[];
  activeChapterId: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectChapter: (chapterId: string) => void;
  onAddChapter: () => void;
  onDeleteChapter: (chapterId: string) => void;
  onDuplicateChapter: (chapterId: string) => void;
  onReorderChapters: (chapters: Chapter[]) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  chapters,
  activeChapterId,
  isOpen,
  onClose,
  onSelectChapter,
  onAddChapter,
  onDeleteChapter,
  onDuplicateChapter,
  onReorderChapters,
}) => {
  const [localChapters, setLocalChapters] = useState(chapters.sort((a,b) => a.order - b.order));
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  useEffect(() => {
    setLocalChapters(chapters.sort((a, b) => a.order - b.order));
  }, [chapters]);

  const handleDragStart = (e: React.DragEvent<HTMLLIElement>, position: number) => {
    dragItem.current = position;
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLLIElement>, position: number) => {
    dragOverItem.current = position;
  };

  const handleDrop = (e: React.DragEvent<HTMLLIElement>) => {
    if (dragItem.current === null || dragOverItem.current === null) return;

    const chaptersCopy = [...localChapters];
    const dragItemContent = chaptersCopy[dragItem.current];
    chaptersCopy.splice(dragItem.current, 1);
    chaptersCopy.splice(dragOverItem.current, 0, dragItemContent);
    dragItem.current = null;
    dragOverItem.current = null;
    setLocalChapters(chaptersCopy);
    onReorderChapters(chaptersCopy);
  };

  const handleSelect = (chapterId: string) => {
    onSelectChapter(chapterId);
    onClose(); // Close sidebar on selection in mobile view
  };


  const getStatusColor = (status: ChapterStatus) => {
    switch (status) {
      case ChapterStatus.Completed: return 'bg-green-500';
      case ChapterStatus.NeedsReview: return 'bg-yellow-500';
      case ChapterStatus.Draft:
      default:
        return 'bg-blue-500';
    }
  };
  
  const sidebarContent = (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Các Chương</h2>
        <button onClick={onClose} className="lg:hidden p-1 text-gray-400 hover:text-white">
            <XIcon className="w-6 h-6" />
        </button>
      </div>
      <ul className="flex-grow overflow-y-auto space-y-2 pr-2">
        {localChapters.map((chapter, index) => (
          <li
            key={chapter.id}
            onClick={() => handleSelect(chapter.id)}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragEnd={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            draggable
            className={`group p-3 rounded-lg cursor-pointer transition-all duration-200 flex items-center justify-between ${
              activeChapterId === chapter.id
                ? 'bg-indigo-600 shadow-lg'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <GripVerticalIcon className="w-5 h-5 text-gray-500 group-hover:text-gray-300 cursor-move" />
              <div className="flex items-center gap-2">
                 <span className={`w-2 h-2 rounded-full ${getStatusColor(chapter.status)}`}></span>
                 <span className="truncate">{chapter.title}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => { e.stopPropagation(); onDuplicateChapter(chapter.id); }}
                className="p-1 rounded hover:bg-gray-500"
                title="Nhân bản chương"
              >
                <CopyIcon className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDeleteChapter(chapter.id); }}
                className="p-1 rounded hover:bg-red-500"
                title="Xóa chương"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        onClick={onAddChapter}
        className="mt-4 flex items-center justify-center gap-2 w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
      >
        <PlusIcon />
        Thêm Chương
      </button>
    </>
  );

  return (
     <>
      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      ></div>

      {/* Sidebar */}
      <aside
        className={`w-80 bg-gray-800 p-4 flex flex-col border-r border-gray-700 transition-transform transform fixed inset-y-0 left-0 z-30 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
       {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
