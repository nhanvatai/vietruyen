import React, { useState } from 'react';
import { BookOpenIcon, SparklesIcon, ChevronDownIcon, LoaderIcon } from './icons/Icons';
// FIX: Import PlotOutline from types.ts, as it's no longer exported from geminiService.
import { generateStoryIdeas, StoryIdeas, generatePlotOutline } from '../services/geminiService';
import type { PlotOutline } from '../types';
import Loader from './Loader';

interface Stage1SetupProps {
  onStoryCreate: (title: string, genre: string, plot: string, outline: PlotOutline | null) => void;
}

const Stage1Setup: React.FC<Stage1SetupProps> = ({ onStoryCreate }) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [plot, setPlot] = useState('');
  const [idea, setIdea] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<StoryIdeas>({ genres: [], plots: [] });
  const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);
  const [suggestionType, setSuggestionType] = useState<'genre' | 'plot' | null>(null);

  const [outline, setOutline] = useState<PlotOutline | null>(null);
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(false);
  const [expandedActs, setExpandedActs] = useState<Set<number>>(new Set());


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && genre.trim() && plot.trim()) {
      onStoryCreate(title, genre, plot, outline);
    }
  };

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    const result = await generateStoryIdeas(idea);
    setSuggestions(result);
    setIsLoading(false);
  };

  const openSuggestionsModal = async (type: 'genre' | 'plot') => {
    setSuggestionType(type);
    setShowSuggestionsModal(true);
    if (suggestions.genres.length === 0 && suggestions.plots.length === 0) {
      await handleGetSuggestions();
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    if (suggestionType === 'genre') {
      setGenre(suggestion);
    } else if (suggestionType === 'plot') {
      setPlot(suggestion);
    }
    setShowSuggestionsModal(false);
    setSuggestionType(null);
  };
  
  const handleGenerateOutline = async () => {
    if (!idea.trim()) return;
    setIsGeneratingOutline(true);
    setOutline(null);
    const result = await generatePlotOutline(idea);
    setOutline(result);
    setIsGeneratingOutline(false);
    // Tự động mở rộng hồi đầu tiên
    if (result && result.acts.length > 0) {
        setExpandedActs(new Set([0]));
    }
  };

  const toggleAct = (index: number) => {
    const newSet = new Set(expandedActs);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setExpandedActs(newSet);
  };


  const SuggestionModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={() => setShowSuggestionsModal(false)}>
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold mb-4">Gợi Ý từ AI cho <span className="capitalize text-indigo-400">{suggestionType === 'genre' ? 'Thể Loại' : 'Cốt Truyện'}</span></h3>
        {isLoading ? <div className="flex justify-center"><Loader /></div> : (
          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {(suggestionType === 'genre' ? suggestions.genres : suggestions.plots).map((s, i) => (
              <li key={i} onClick={() => handleSelectSuggestion(s)} className="p-3 bg-gray-700 rounded-md hover:bg-indigo-600 cursor-pointer transition">
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex justify-center h-full bg-gray-900 p-4 sm:p-6 md:p-8 overflow-y-auto">
      {showSuggestionsModal && <SuggestionModal />}
      <div className="w-full max-w-2xl bg-gray-800 p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl border border-gray-700">
        <div className="text-center mb-8">
            <BookOpenIcon className="w-12 h-12 md:w-16 md:h-16 mx-auto text-indigo-400 mb-4"/>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">Bắt Đầu Kiệt Tác Của Bạn</h2>
          <p className="text-gray-400 mt-2 text-sm md:text-base">Đặt nền móng cho thế giới của bạn. Mọi câu chuyện vĩ đại đều bắt đầu từ một ý tưởng duy nhất.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="idea" className="block text-sm font-medium text-gray-300 mb-1">Bắt Đầu Với Một Ý Tưởng</label>
            <textarea
              id="idea"
              value={idea}
              onChange={(e) => {
                setIdea(e.target.value)
                setSuggestions({ genres: [], plots: [] });
                setOutline(null);
              }}
              placeholder="VD: Một phi hành gia cô độc mắc kẹt trên sao Hỏa phát hiện ra mình không hề đơn độc..."
              rows={3}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            <p className="text-xs text-gray-500 mt-1">Mô tả ý tưởng cốt lõi của bạn ở đây. AI sẽ dựa vào đó để gợi ý thể loại và cốt truyện.</p>
          </div>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-1">Tên Truyện</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Ánh Sao Cuối Cùng"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
          </div>
          <div className="relative">
            <label htmlFor="genre" className="block text-sm font-medium text-gray-300 mb-1">Thể Loại</label>
            <input
              id="genre"
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="VD: Sử Thi Khoa Học Viễn Tưởng, Phiêu Lưu Giả Tưởng"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
            <button type="button" onClick={() => openSuggestionsModal('genre')} disabled={!idea.trim() || isLoading} className="absolute right-3 top-[33px] text-gray-400 hover:text-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed" title="Gợi ý thể loại bằng AI">
              <SparklesIcon className="w-5 h-5"/>
            </button>
          </div>
          <div className="relative">
            <label htmlFor="plot" className="block text-sm font-medium text-gray-300 mb-1">Tóm Tắt Cốt Truyện</label>
            <textarea
              id="plot"
              value={plot}
              onChange={(e) => setPlot(e.target.value)}
              placeholder="Mô tả ngắn gọn cốt truyện chính..."
              rows={5}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
             <button type="button" onClick={() => openSuggestionsModal('plot')} disabled={!idea.trim() || isLoading} className="absolute right-3 top-[33px] text-gray-400 hover:text-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed" title="Gợi ý cốt truyện bằng AI">
              <SparklesIcon className="w-5 h-5"/>
            </button>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-700">
              <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-300">Dàn Ý Chi Tiết (AI)</h3>
                  <button
                      type="button"
                      onClick={handleGenerateOutline}
                      disabled={!idea.trim() || isGeneratingOutline}
                      className="flex items-center gap-2 bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {isGeneratingOutline ? <LoaderIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                      {isGeneratingOutline ? 'Đang tạo...' : 'Tạo Dàn Ý'}
                  </button>
              </div>
              {isGeneratingOutline && !outline && (
                  <div className="flex justify-center p-4">
                      <Loader />
                  </div>
              )}
              {outline && (
                  <div className="space-y-3 bg-gray-900/50 p-4 rounded-lg border border-gray-700">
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
              )}
          </div>

          <button
            type="submit"
            disabled={!title || !genre || !plot}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:translate-y-[-2px] shadow-lg disabled:bg-indigo-800 disabled:cursor-not-allowed"
          >
            Bắt Đầu Viết
          </button>
        </form>
      </div>
    </div>
  );
};

export default Stage1Setup;