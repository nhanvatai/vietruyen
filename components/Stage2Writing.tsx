import React, { useState } from 'react';
import { Story, Chapter } from '../types';
import Sidebar from './Sidebar';
import Editor from './Editor';
import OutlinePanel from './OutlinePanel';

interface Stage2WritingProps {
  story: Story;
  activeChapter: Chapter;
  onSelectChapter: (chapterId: string) => void;
  onAddChapter: () => void;
  onDeleteChapter: (chapterId: string) => void;
  onUpdateChapter: (chapterId: string, updates: Partial<Chapter>) => void;
  onDuplicateChapter: (chapterId: string) => void;
  onReorderChapters: (chapters: Chapter[]) => void;
}

const Stage2Writing: React.FC<Stage2WritingProps> = (props) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOutlineOpen, setIsOutlineOpen] = useState(true);

  return (
    <div className="flex h-full relative">
      <Sidebar
        chapters={props.story.chapters}
        activeChapterId={props.activeChapter.id}
        onSelectChapter={props.onSelectChapter}
        onAddChapter={props.onAddChapter}
        onDeleteChapter={props.onDeleteChapter}
        onDuplicateChapter={props.onDuplicateChapter}
        onReorderChapters={props.onReorderChapters}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="flex-grow">
        <Editor
          key={props.activeChapter.id} 
          chapter={props.activeChapter}
          story={props.story}
          onUpdateChapter={props.onUpdateChapter}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onToggleOutline={() => setIsOutlineOpen(!isOutlineOpen)}
        />
      </div>
      {props.story.outline && (
        <OutlinePanel
          outline={props.story.outline}
          isOpen={isOutlineOpen}
          onClose={() => setIsOutlineOpen(false)}
        />
      )}
    </div>
  );
};

export default Stage2Writing;