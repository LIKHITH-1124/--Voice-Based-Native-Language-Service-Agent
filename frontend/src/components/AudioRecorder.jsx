import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2, Send } from 'lucide-react';

const AudioRecorder = ({ onRecordingComplete, isLoading }) => {
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                onRecordingComplete(blob);
                const tracks = stream.getTracks();
                tracks.forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    return (
        <div className="w-full max-w-2xl relative">
            {/* Fake Input Bar */}
            <div className={`
                flex items-center gap-3 p-3 pl-4 rounded-xl shadow-lg border transition-all duration-200
                ${isRecording
                    ? 'bg-zinc-800 border-red-500/50 shadow-red-900/10'
                    : 'bg-[#3a3b45] border-zinc-700/50 shadow-black/5'}
            `}>

                {isLoading ? (
                    <div className="flex-1 text-zinc-400 text-sm animate-pulse">Processing audio...</div>
                ) : isRecording ? (
                    <div className="flex-1 text-red-400 text-sm animate-pulse font-medium">Listening...</div>
                ) : (
                    <div className="flex-1 text-zinc-400 text-sm">Send a voice message...</div>
                )}

                {/* Right Action Button */}
                {isLoading ? (
                    <div className="p-2">
                        <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
                    </div>
                ) : isRecording ? (
                    <button
                        onClick={stopRecording}
                        className="p-2 rounded-md bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                    >
                        <Square className="w-5 h-5 fill-current" />
                    </button>
                ) : (
                    <button
                        onClick={startRecording}
                        className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all shadow-md shadow-purple-500/20"
                    >
                        <Mic className="w-5 h-5" />
                    </button>
                )}
            </div>
            <p className="text-[10px] text-zinc-500 text-center mt-2">
                Gramin Seva Agent may produce inaccurate information.
            </p>
        </div>
    );
};

export default AudioRecorder;
