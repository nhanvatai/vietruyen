import React, { useState, useMemo } from 'react';
import { Story, Chapter, ChapterStatus, Revision, PlotOutline } from './types';
import Stage1Setup from './components/Stage1Setup';
import Stage2Writing from './components/Stage2Writing';
import Stage3Multimedia from './components/Stage3Multimedia';
import { BookOpenIcon, FilmIcon, PencilIcon, SaveIcon } from './components/icons/Icons';
import BackupModal from './components/BackupModal';

type Stage = 'SETUP' | 'WRITING' | 'MULTIMEDIA';

const App: React.FC = () => {
  const [story, setStory] = useState<Story | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>('SETUP');
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  const activeChapter = useMemo(() => {
    return story?.chapters.find(c => c.id === activeChapterId) ?? null;
  }, [story, activeChapterId]);

  const handleStoryCreate = (title: string, genre: string, plot: string, outline: PlotOutline | null) => {
    const firstChapterId = Date.now().toString();
    const initialChapter: Chapter = {
      id: firstChapterId,
      title: 'Chương 1',
      content: '',
      status: ChapterStatus.Draft,
      order: 1,
      history: [{ timestamp: Date.now(), content: '' }],
    };
    setStory({
      title,
      genre,
      plot,
      characters: '',
      setting: '',
      chapters: [initialChapter],
      outline: outline,
    });
    setActiveChapterId(firstChapterId);
    setStage('WRITING');
  };

  const addChapter = () => {
    if (!story) return;
    const newChapter: Chapter = {
      id: Date.now().toString(),
      title: `Chương ${story.chapters.length + 1}`,
      content: '',
      status: ChapterStatus.Draft,
      order: story.chapters.length + 1,
      history: [{ timestamp: Date.now(), content: '' }],
    };
    const updatedStory = { ...story, chapters: [...story.chapters, newChapter] };
    setStory(updatedStory);
    setActiveChapterId(newChapter.id);
  };

  const deleteChapter = (chapterId: string) => {
    if (!story) return;
    
    const chapterToDelete = story.chapters.find(c => c.id === chapterId);
    if (!chapterToDelete) return;

    if (story.chapters.length <= 1) {
      alert("Bạn không thể xóa chương cuối cùng.");
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn xóa chương "${chapterToDelete.title}" không? Hành động này không thể hoàn tác.`)) {
      const updatedChapters = story.chapters.filter(c => c.id !== chapterId);
      const updatedStory = { ...story, chapters: updatedChapters };
      setStory(updatedStory);
      if (activeChapterId === chapterId) {
        setActiveChapterId(updatedChapters[0]?.id ?? null);
      }
    }
  };
  
  const duplicateChapter = (chapterId: string) => {
    if (!story) return;
    const chapterToDuplicate = story.chapters.find(c => c.id === chapterId);
    if (!chapterToDuplicate) return;

    const newChapter: Chapter = {
      ...chapterToDuplicate,
      id: Date.now().toString(),
      title: `${chapterToDuplicate.title} (Bản sao)`,
      order: story.chapters.length + 1,
      history: chapterToDuplicate.history ? [...chapterToDuplicate.history] : [{ timestamp: Date.now(), content: chapterToDuplicate.content }]
    };

    const updatedChapters = [...story.chapters, newChapter];
    const updatedStory = { ...story, chapters: updatedChapters };
    setStory(updatedStory);
    setActiveChapterId(newChapter.id);
};


  const updateChapter = (chapterId: string, updates: Partial<Chapter>) => {
    if (!story) return;
    const updatedChapters = story.chapters.map(c =>
      c.id === chapterId ? { ...c, ...updates } : c
    );
    setStory({ ...story, chapters: updatedChapters });
  };
  
  const reorderChapters = (chapters: Chapter[]) => {
    if (!story) return;
    const reorderedChapters = chapters.map((chapter, index) => ({...chapter, order: index + 1}));
    setStory({...story, chapters: reorderedChapters});
  }
  
  const handleExport = () => {
    if (!story) return;
    const blob = new Blob([JSON.stringify(story, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.title.replace(/\s+/g, '_')}.aistory.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') {
          throw new Error("Loại tệp không hợp lệ.");
        }
        const parsedStory = JSON.parse(result) as Story;
        
        // Validation
        if (parsedStory.title && Array.isArray(parsedStory.chapters)) {
          setStory(parsedStory);
          setActiveChapterId(parsedStory.chapters[0]?.id || null);
          setStage('WRITING');
          setIsBackupModalOpen(false);
          alert(`Truyện "${parsedStory.title}" đã được tải thành công!`);
        } else {
          throw new Error("Tệp JSON không hợp lệ.");
        }
      } catch (error) {
        console.error("Lỗi khi nhập truyện:", error);
        alert(error instanceof Error ? error.message : "Đã xảy ra lỗi không xác định.");
      }
    };
    reader.readAsText(file);
  };


  const renderContent = () => {
    switch (stage) {
      case 'SETUP':
        return <Stage1Setup onStoryCreate={handleStoryCreate} />;
      case 'WRITING':
        if (story && activeChapter) {
          return (
            <Stage2Writing
              story={story}
              activeChapter={activeChapter}
              onSelectChapter={setActiveChapterId}
              onAddChapter={addChapter}
              onDeleteChapter={deleteChapter}
              onUpdateChapter={updateChapter}
              onDuplicateChapter={duplicateChapter}
              onReorderChapters={reorderChapters}
            />
          );
        }
        return null;
      case 'MULTIMEDIA':
          if(story){
            return <Stage3Multimedia story={story} />
          }
          return null;
      default:
        return <Stage1Setup onStoryCreate={handleStoryCreate} />;
    }
  };
  
  const NavButton: React.FC<{ currentStage: Stage, targetStage: Stage, children: React.ReactNode, icon: React.ReactNode }> = ({ currentStage, targetStage, children, icon }) => (
    <button
      onClick={() => setStage(targetStage)}
      disabled={!story}
      className={`flex items-center gap-2 px-3 py-2 md:px-4 text-sm font-medium rounded-md transition-colors ${
        currentStage === targetStage
          ? 'bg-indigo-600 text-white'
          : 'text-gray-300 hover:bg-gray-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed'
      }`}
    >
      {icon}
      <span className="hidden md:inline">{children}</span>
    </button>
  );

  return (
    <>
      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        onExport={handleExport}
        onImport={handleImport}
        isStoryLoaded={!!story}
      />
      <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
        <header className="flex items-center justify-between p-3 md:p-4 bg-gray-800 border-b border-gray-700 shadow-lg">
          <div className="flex items-center gap-2 md:gap-3">
            <BookOpenIcon className="w-7 h-7 md:w-8 md:h-8 text-indigo-400"/>
            <h1 className="text-xl md:text-2xl font-bold tracking-wider">Xưởng Truyện AI</h1>
          </div>
          <nav className="flex items-center gap-1 md:gap-2 bg-gray-900 p-1 rounded-lg">
            <NavButton currentStage={stage} targetStage="WRITING" icon={<PencilIcon />}>
              Bàn Viết
            </NavButton>
            <NavButton currentStage={stage} targetStage="MULTIMEDIA" icon={<FilmIcon />}>
              Đa Phương Tiện
            </NavButton>
            <button
              onClick={() => setIsBackupModalOpen(true)}
              className="flex items-center gap-2 px-3 py-2 md:px-4 text-sm font-medium rounded-md transition-colors text-gray-300 hover:bg-gray-700 hover:text-white"
            >
              <SaveIcon />
              <span className="hidden md:inline">Lưu trữ</span>
            </button>
          </nav>
        </header>
        <main className="flex-grow overflow-hidden">
          {renderContent()}
        </main>
      </div>
    </>
  );
};

export default App;