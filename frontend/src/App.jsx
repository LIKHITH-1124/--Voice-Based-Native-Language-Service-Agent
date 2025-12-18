import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import AudioRecorder from './components/AudioRecorder';
import { Bot, User, Volume2 } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleAudioStop = async (audioBlob) => {
    setIsLoading(true);

    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    try {
      const response = await axios.post('http://localhost:8000/process-audio', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'json',
      });

      const { text: userText, response_text, response_audio } = response.data;

      setMessages((prev) => [
        ...prev,
        { role: 'user', content: userText },
        { role: 'assistant', content: response_text, audio: response_audio },
      ]);
    } catch (error) {
      console.error('Error processing audio:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, there was an error processing your request.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const playAudio = (base64Audio) => {
    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
    audio.play();
  };

  return (
    <div className="flex flex-col h-screen bg-[#2a2b32]">

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto">

          {/* Welcome Message if Empty */}
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-screen text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center mb-6 shadow-lg shadow-purple-500/30">
                <Bot size={32} className="text-white" strokeWidth={2.5} />
              </div>
              <h1 className="text-3xl font-semibold text-white mb-2">Gramin Seva Agent</h1>
              <p className="text-zinc-400 text-sm max-w-md">
                Your voice-powered assistant for government welfare schemes. Speak in Hindi or Marathi.
              </p>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`w-full ${msg.role === 'assistant' ? 'gpt-message-assistant' : 'gpt-message-user'}`}
            >
              <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 flex gap-4 md:gap-6">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-md ${msg.role === 'user'
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-purple-500/30'
                    : 'bg-gradient-to-br from-teal-400 to-emerald-500 shadow-teal-500/30'
                    }`}>
                    {msg.role === 'user' ? (
                      <User size={18} strokeWidth={2.5} className="text-white" />
                    ) : (
                      <Bot size={18} strokeWidth={2.5} className="text-white" />
                    )}
                  </div>
                </div>

                {/* Message Content */}
                <div className="flex-1 space-y-3 pt-1">
                  <div className="text-[15px] leading-7 text-gray-100">
                    {msg.content}
                  </div>

                  {/* Audio Playback */}
                  {msg.audio && (
                    <button
                      onClick={() => playAudio(msg.audio)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium
                        bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/20 transition-colors"
                    >
                      <Volume2 size={14} />
                      <span>Play Audio Response</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="w-full gpt-message-assistant">
              <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 flex gap-4 md:gap-6">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-md shadow-teal-500/30">
                    <Bot size={18} strokeWidth={2.5} className="text-white" />
                  </div>
                </div>
                <div className="flex-1 pt-1">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </div>

      {/* Bottom Input Area */}
      <div className="flex-none border-t border-white/10">
        <div className="max-w-3xl mx-auto px-4 py-4 md:py-6">
          <AudioRecorder onRecordingComplete={handleAudioStop} isLoading={isLoading} />
        </div>
      </div>

    </div>
  );
}

export default App;
