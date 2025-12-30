
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, CardData } from './types';
import Fireworks from './components/Fireworks';
import { generateAIGreeting } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [loading, setLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audio] = useState(new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3')); // Placeholder festive music
  const [cardData, setCardData] = useState<CardData>({
    recipientName: '',
    customMessage: 'Wishing you a year filled with brilliance and magic.',
    image: null,
    year: '2026'
  });

  useEffect(() => {
    audio.loop = true;
    return () => {
      audio.pause();
    };
  }, [audio]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCardData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const createCard = async () => {
    if (!cardData.recipientName) {
      alert("Please enter a name for the greeting!");
      return;
    }
    setLoading(true);
    
    // Use Gemini to enhance message
    const aiMessage = await generateAIGreeting(cardData.recipientName);
    setCardData(prev => ({ ...prev, customMessage: aiMessage }));
    
    setLoading(false);
    setAppState(AppState.PREVIEW);
    
    if (!isMuted) {
      audio.play().catch(e => console.log("Audio play blocked by browser policies until user interacts"));
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) audio.pause();
    else audio.play();
  };

  const reset = () => {
    setAppState(AppState.SETUP);
    audio.pause();
    audio.currentTime = 0;
  };

  return (
    <div className="min-h-screen text-white relative flex flex-col items-center justify-center p-4">
      <Fireworks />

      {/* Music Control */}
      {appState === AppState.PREVIEW && (
        <button 
          onClick={toggleMute}
          className="fixed top-6 right-6 z-50 p-3 rounded-full glass-card hover:bg-white/10 transition-all border border-white/20"
        >
          {isMuted ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          )}
        </button>
      )}

      {appState === AppState.SETUP ? (
        <div className="w-full max-w-lg glass-card p-8 rounded-3xl z-10 animate-fade-in transition-all duration-700">
          <h1 className="text-4xl md:text-5xl font-playfair font-black mb-2 gold-gradient text-center">Lumina 2026</h1>
          <p className="text-slate-400 text-center mb-8 font-light italic">Create a magical AI-powered New Year greeting</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2">RECIPIENT'S NAME</label>
              <input 
                type="text" 
                placeholder="Enter name..."
                value={cardData.recipientName}
                onChange={(e) => setCardData({...cardData, recipientName: e.target.value})}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2">PERSONAL PHOTO (OPTIONAL)</label>
              <div className="relative border-2 border-dashed border-slate-700 rounded-xl p-4 text-center hover:border-yellow-500/50 transition-all cursor-pointer bg-slate-900/20">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {cardData.image ? (
                  <div className="flex items-center space-x-4">
                    <img src={cardData.image} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-white/20" />
                    <span className="text-sm text-green-400 font-semibold">Photo Selected</span>
                  </div>
                ) : (
                  <div className="text-slate-500 py-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-xs">Drag & drop or click to upload</p>
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={createCard}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-xl font-bold text-slate-950 hover:from-yellow-500 hover:to-yellow-400 transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-yellow-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  <span>GENERATING MAGIC...</span>
                </>
              ) : (
                <span>CREATE MY CARD</span>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl flex flex-col items-center z-10 animate-fade-in">
          {/* Final Greeting Card */}
          <div className="relative glass-card p-6 md:p-12 rounded-[2rem] border-gold shadow-2xl overflow-hidden max-w-xl w-full">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-[80px] rounded-full"></div>
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-500/10 blur-[80px] rounded-full"></div>
            
            <div className="flex flex-col items-center space-y-8 relative">
              <div className="text-center">
                <p className="font-playfair text-xl md:text-2xl text-yellow-500 mb-1 tracking-[0.2em] uppercase">Happy New Year</p>
                <h2 className="text-7xl md:text-8xl font-playfair font-black gold-gradient leading-tight italic">{cardData.year}</h2>
              </div>

              {cardData.image ? (
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-yellow-500 to-amber-600 rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000"></div>
                  <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-white/10 shadow-2xl">
                    <img src={cardData.image} alt="Recipient" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </div>
                </div>
              ) : (
                 <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-slate-800 flex items-center justify-center border-4 border-slate-700">
                    <span className="text-6xl text-slate-600">✨</span>
                 </div>
              )}

              <div className="text-center px-4 max-w-md">
                <h3 className="text-2xl md:text-3xl font-dancing gold-gradient mb-4">Dear {cardData.recipientName},</h3>
                <p className="text-slate-200 text-lg md:text-xl font-light leading-relaxed italic animate-pulse-slow">
                  "{cardData.customMessage}"
                </p>
              </div>

              <div className="pt-8 border-t border-white/10 w-full text-center">
                <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Sent with Love from Lumina AI</p>
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap gap-4 mt-12 mb-8">
             <button 
              onClick={reset}
              className="px-8 py-3 bg-white/5 border border-white/10 rounded-full font-semibold hover:bg-white/10 transition-all flex items-center space-x-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              <span>Create Another</span>
            </button>
            <button 
              onClick={() => window.print()}
              className="px-8 py-3 bg-yellow-500 text-slate-950 rounded-full font-bold hover:bg-yellow-400 transition-all flex items-center space-x-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              <span>Save Card</span>
            </button>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="fixed bottom-4 text-slate-600 text-[10px] tracking-[0.3em] uppercase z-10 pointer-events-none">
        Crafted for the year 2026 • Powered by Gemini
      </footer>
    </div>
  );
};

export default App;
