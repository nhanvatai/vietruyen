import React, { useState, useEffect, useRef } from 'react';
import { Chapter, ChapterStatus, Revision, Story } from '../types';
import { suggestChapterTitles, improveText, continueWriting, brainstormNextScene, checkContinuity, rewriteWithContinuityFeedback } from '../services/geminiService';
import { SparklesIcon, WandIcon, MenuIcon, HistoryIcon, QuillIcon, LightbulbIcon, ShieldCheckIcon, PanelRightIcon, RefreshCwIcon } from './icons/Icons';
import Loader from './Loader';
import RevisionHistoryModal from './RevisionHistoryModal';
import AiSuggestionsModal from './AiSuggestionsModal';

interface EditorProps {
  chapter: Chapter;
  story: Story;
  onUpdateChapter: (chapterId: string, updates: Partial<Chapter>) => void;
  onToggleSidebar: () => void;
  onToggleOutline: () => void;
}

const MIN_TIME_BETWEEN_REVISIONS = 30000; // 30 seconds
const MIN_CONTENT_CHANGE_LENGTH = 10; // 10 characters

const Editor: React.FC<EditorProps> = ({ chapter, story, onUpdateChapter, onToggleSidebar, onToggleOutline }) => {
  const [title, setTitle] = useState(chapter.title);
  const [content, setContent] = useState(chapter.content);
  const [status, setStatus] = useState(chapter.status);
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionTitle, setSuggestionTitle] = useState('');
  const [isSuggestionModalOpen, setSuggestionModalOpen] = useState(false);
  
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [continuityFeedback, setContinuityFeedback] = useState<string>('');


  useEffect(() => {
    const handler = setTimeout(() => {
      const history = chapter.history || [{ timestamp: Date.now(), content: chapter.content }];
      const lastRevision = history[history.length - 1];
      const hasContentChangedSignificantly = Math.abs(content.length - lastRevision.content.length) > MIN_CONTENT_CHANGE_LENGTH || 
        (content !== lastRevision.content && content.length > 0);
      const isTimeElapsed = Date.now() - lastRevision.timestamp > MIN_TIME_BETWEEN_REVISIONS;

      let newHistory = history;
      if (hasContentChangedSignificantly && isTimeElapsed) {
        const newRevision: Revision = { timestamp: Date.now(), content: content };
        newHistory = [...history, newRevision];
      }
      
      onUpdateChapter(chapter.id, { 
        title, 
        content, 
        status, 
        history: newHistory 
      });

    }, 500);
    return () => clearTimeout(handler);
  }, [title, content, status, chapter.id, onUpdateChapter, chapter.history]);

  const handleSuggestTitles = async () => {
    setLoadingAction('title'); setIsLoading(true);
    setSuggestionTitle('Gợi Ý Tên Chương');
    const result = await suggestChapterTitles(content);
    setSuggestions(result);
    setSuggestionModalOpen(true);
    setIsLoading(false); setLoadingAction(null);
  };
  
  const handleImproveText = async () => {
    setLoadingAction('improve'); setIsLoading(true);
    const improvedContent = await improveText(content);
    setContent(improvedContent);
    setIsLoading(false); setLoadingAction(null);
  };

  const handleContinueWriting = async () => {
    setLoadingAction('continue'); setIsLoading(true);
    const nextContent = await continueWriting({
      plot: story.plot,
      outline: JSON.stringify(story.outline),
      currentContent: content,
    });
    setContent(prev => `${prev}\n\n${nextContent}`);
    setIsLoading(false); setLoadingAction(null);
  };

  const handleBrainstorm = async () => {
    setLoadingAction('brainstorm'); setIsLoading(true);
    setSuggestionTitle('Gợi Ý Diễn Biến Kế Tiếp');
    const result = await brainstormNextScene({
      plot: story.plot,
      currentContent: content,
    });
    setSuggestions(result);
    setSuggestionModalOpen(true);
    setIsLoading(false); setLoadingAction(null);
  };
  
  const handleContinuityCheck = async () => {
    setLoadingAction('continuity'); setIsLoading(true);
    setSuggestionTitle('Kiểm Tra Mạch Lạc');
    const result = await checkContinuity({
      plot: story.plot,
      chapterContent: content,
    });
    setSuggestions([result]);
    setContinuityFeedback(result);
    setSuggestionModalOpen(true);
    setIsLoading(false); setLoadingAction(null);
  };

  const handleRewriteWithContinuity = async () => {
    if (!continuityFeedback) return;
    setSuggestionModalOpen(false);
    setLoadingAction('rewrite'); setIsLoading(true);
    const rewrittenContent = await rewriteWithContinuityFeedback({
      chapterContent: content,
      feedback: continuityFeedback
    });
    setContent(rewrittenContent);
    setContinuityFeedback('');
    setIsLoading(false); setLoadingAction(null);
  };


  const handleSuggestionClick = (suggestion: string) => {
    if (suggestionTitle === 'Gợi Ý Tên Chương') {
        setTitle(suggestion);
    } else {
        setContent(prev => `${prev}\n\n${suggestion}`);
    }
    setSuggestionModalOpen(false);
  };

  const handleRestoreRevision = (revisionContent: string) => {
    setContent(revisionContent);
    setIsHistoryModalOpen(false);
  };


  return (
    <>
      <RevisionHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        revisions={chapter.history || []}
        onRestore={handleRestoreRevision}
      />
      <AiSuggestionsModal
        isOpen={isSuggestionModalOpen}
        onClose={() => setSuggestionModalOpen(false)}
        title={suggestionTitle}
        suggestions={suggestions}
        isLoading={isLoading && (loadingAction === 'title' || loadingAction === 'brainstorm' || loadingAction === 'continuity')}
        onSelect={suggestionTitle === 'Kiểm Tra Mạch Lạc' ? undefined : handleSuggestionClick}
        actionText={suggestionTitle === 'Kiểm Tra Mạch Lạc' ? 'Viết Lại Theo Góp Ý' : undefined}
        onAction={suggestionTitle === 'Kiểm Tra Mạch Lạc' ? handleRewriteWithContinuity : undefined}
        isActionLoading={isLoading && loadingAction === 'rewrite'}
      />
      
      <div className="p-4 md:p-8 flex flex-col h-full bg-gray-900">
        <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
          <div className="flex items-center gap-3 w-full">
              <button onClick={onToggleSidebar} className="lg:hidden p-2 -ml-2 text-gray-400 hover:text-white">
                  <MenuIcon className="w-6 h-6" />
              </button>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent text-2xl md:text-4xl font-bold focus:outline-none w-full"
                placeholder="Tên Chương"
              />
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end md:justify-start w-full md:w-auto flex-shrink-0">
              <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ChapterStatus)}
                  className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                  {Object.values(ChapterStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
               <button onClick={() => setIsHistoryModalOpen(true)} className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-3 md:px-4 rounded-lg transition text-sm">
                  <HistoryIcon/> <span className="hidden sm:inline">Lịch Sử</span>
              </button>
               <button onClick={onToggleOutline} className="hidden lg:flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-3 md:px-4 rounded-lg transition text-sm">
                  <PanelRightIcon/> <span className="hidden sm:inline">Dàn Ý</span>
               </button>
          </div>
        </div>
         <div className="flex items-center gap-2 flex-wrap mb-4 p-2 bg-gray-800 rounded-lg border border-gray-700">
              <button onClick={handleSuggestTitles} disabled={isLoading || !content} className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg transition text-sm">
                  {loadingAction === 'title' ? <Loader /> : <SparklesIcon/>} Gợi Ý Tên
              </button>
              <button onClick={handleImproveText} disabled={isLoading || !content} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg transition text-sm">
                   {loadingAction === 'improve' ? <Loader /> : <WandIcon/>} Cải Thiện
              </button>
              <div className="h-6 border-l border-gray-600 mx-2"></div>
              <button onClick={handleContinueWriting} disabled={isLoading || !content} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg transition text-sm">
                   {loadingAction === 'continue' ? <Loader /> : <QuillIcon/>} Tiếp Tục Viết
              </button>
               <button onClick={handleBrainstorm} disabled={isLoading || !content} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg transition text-sm">
                   {loadingAction === 'brainstorm' ? <Loader /> : <LightbulbIcon/>} Gợi Ý Kế Tiếp
              </button>
               <button onClick={handleContinuityCheck} disabled={isLoading || !content} className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg transition text-sm">
                   {loadingAction === 'continuity' ? <Loader /> : <ShieldCheckIcon/>} Kiểm Tra Mạch Lạc
              </button>
          </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-grow w-full bg-gray-800 text-gray-300 text-base md:text-lg leading-relaxed p-4 md:p-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          placeholder="Ngày xửa ngày xưa..."
        />
      </div>
    </>
  );
};

export default Editor;