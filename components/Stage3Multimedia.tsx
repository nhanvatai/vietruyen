import React, { useState, useEffect } from 'react';
import { Story, Chapter } from '../types';
import { generateImage } from '../services/geminiService';
import useSpeechSynthesis from '../hooks/useSpeechSynthesis';
import { ImageIcon, LoaderIcon, PlayIcon, SquareIcon, VideoIcon, Volume2Icon } from './icons/Icons';
import Loader from './Loader';

interface Stage3MultimediaProps {
  story: Story;
}

const Stage3Multimedia: React.FC<Stage3MultimediaProps> = ({ story }) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(story.chapters[0]?.id || '');
  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  
  const {
    voices,
    speak,
    cancel,
    isSpeaking,
    selectedVoice,
    setSelectedVoice,
    rate,
    setRate,
    pitch,
    setPitch,
  } = useSpeechSynthesis();

  const selectedChapter = story.chapters.find(c => c.id === selectedChapterId);

  useEffect(() => {
    if (selectedChapter) {
        setImagePrompt(`Một cảnh trong câu chuyện ${story.genre} có tựa đề "${story.title}". Chương này có tên là "${selectedChapter.title}" và kể về: ${selectedChapter.content.substring(0, 200)}...`);
    }
  }, [selectedChapter, story.genre, story.title]);

  const handleGenerateImage = async () => {
    setIsGeneratingImage(true);
    setGeneratedImage(null);
    try {
      const imageUrl = await generateImage(imagePrompt);
      setGeneratedImage(imageUrl);
    } catch (error) {
      console.error(error);
      alert('Tạo ảnh thất bại.');
    } finally {
      setIsGeneratingImage(false);
    }
  };
  
  const handlePlayAudio = () => {
    if(selectedChapter?.content) {
        speak(selectedChapter.content);
    }
  };

  const handleCreateVideo = () => {
    if(generatedImage && selectedChapter?.content){
        setShowVideoPreview(true);
        speak(selectedChapter.content);
    } else {
        alert("Vui lòng tạo ảnh và đảm bảo chương có nội dung trước.")
    }
  };

  const handleClosePreview = () => {
    cancel();
    setShowVideoPreview(false);
  }

  return (
    <div className="p-4 md:p-8 h-full overflow-y-auto bg-gray-900 text-white">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Left Column: Audio Production */}
        <div className="bg-gray-800 p-6 md:p-8 rounded-xl shadow-lg border border-gray-700">
          <div className="flex items-center gap-3 mb-6">
            <Volume2Icon className="w-7 h-7 md:w-8 md:h-8 text-green-400"/>
            <h2 className="text-2xl md:text-3xl font-bold">Sản Xuất Sách Nói</h2>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Chọn Chương</label>
              <select
                value={selectedChapterId}
                onChange={(e) => setSelectedChapterId(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {story.chapters.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Chọn Giọng Đọc</label>
              <select
                value={selectedVoice?.name || ''}
                onChange={(e) => {
                    const voice = voices.find(v => v.name === e.target.value);
                    if(voice) setSelectedVoice(voice);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {voices.map(v => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="rate" className="block text-sm font-medium text-gray-400 mb-2">
                  Tốc độ đọc ({rate.toFixed(2)}x)
              </label>
              <input
                  id="rate"
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
              />
            </div>
            <div>
                <label htmlFor="pitch" className="block text-sm font-medium text-gray-400 mb-2">
                    Cao độ ({pitch.toFixed(2)})
                </label>
                <input
                    id="pitch"
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={pitch}
                    onChange={(e) => setPitch(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handlePlayAudio}
                disabled={isSpeaking || !selectedChapter?.content}
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                <PlayIcon /> Nghe Thử
              </button>
              <button
                onClick={cancel}
                disabled={!isSpeaking}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                <SquareIcon/> Dừng
              </button>
            </div>
            <button className="w-full bg-gray-600 text-gray-300 font-bold py-3 px-4 rounded-lg cursor-not-allowed">
              Xuất file MP3 (Sắp có)
            </button>
          </div>
        </div>

        {/* Right Column: Video Production */}
        <div className="bg-gray-800 p-6 md:p-8 rounded-xl shadow-lg border border-gray-700">
          <div className="flex items-center gap-3 mb-6">
              <VideoIcon className="w-7 h-7 md:w-8 md:h-8 text-purple-400"/>
              <h2 className="text-2xl md:text-3xl font-bold">Tạo Nội Dung Video</h2>
          </div>
          <div className="space-y-6">
            <div className="w-full aspect-video bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden">
                {isGeneratingImage ? <Loader /> :
                 generatedImage ? <img src={generatedImage} alt="Generated scene" className="w-full h-full object-cover"/> :
                 <div className="text-center text-gray-400 p-4"><ImageIcon className="mx-auto w-12 h-12 mb-2"/><p>Hình ảnh do AI tạo sẽ xuất hiện ở đây</p></div>
                }
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Câu Lệnh Tạo Ảnh AI</label>
              <textarea
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                rows={3}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <button
                onClick={handleGenerateImage}
                disabled={isGeneratingImage}
                className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-lg transition"
            >
               {isGeneratingImage ? <LoaderIcon className="animate-spin" /> : <ImageIcon />}
               {isGeneratingImage ? 'Đang tạo...' : 'Tạo Ảnh'}
            </button>
             <button
                onClick={handleCreateVideo}
                disabled={!generatedImage || isSpeaking}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-lg transition"
            >
               <VideoIcon />
               Tạo Video Xem Trước
            </button>
          </div>
        </div>
      </div>

       {showVideoPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" onClick={handleClosePreview}>
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            {generatedImage && <img src={generatedImage} alt="Video background" className="absolute inset-0 w-full h-full object-cover"/>}
            <div className="absolute inset-0 bg-black bg-opacity-30"></div>
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 bg-gradient-to-t from-black to-transparent">
                <h3 className="text-xl md:text-3xl font-bold text-white shadow-lg">{selectedChapter?.title}</h3>
                <p className="text-lg md:text-xl text-gray-200 shadow-md mt-2">từ "{story.title}"</p>
            </div>
             <button onClick={handleClosePreview} className="absolute top-2 right-2 md:top-4 md:right-4 bg-black bg-opacity-50 text-white rounded-full p-2 hover:bg-opacity-75 text-2xl leading-none">
                &times;
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stage3Multimedia;