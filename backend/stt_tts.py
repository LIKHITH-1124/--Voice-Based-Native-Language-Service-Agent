import os
import edge_tts
from groq import Groq
from dotenv import load_dotenv
import uuid

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Language Mapping for TTS
# Edge-TTS voices: 
# Hindi: hi-IN-SwaraNeural, hi-IN-MadhurNeural
# Telugu: te-IN-ShrutiNeural, te-IN-MohanNeural
VOICE_MAPPING = {
    "Hindi": "hi-IN-SwaraNeural",
    "Telugu": "te-IN-ShrutiNeural",
    "English": "en-IN-NeerjaNeural",
    "Marathi": "mr-IN-AarohiNeural"
}

async def transcribe_audio(file_path: str) -> str:
    """
    Transcribes audio file using Groq Whisper.
    """
    try:
        with open(file_path, "rb") as audio_file:
            transcription = client.audio.transcriptions.create(
                model="whisper-large-v3", 
                file=(file_path, audio_file.read()),
                response_format="text"
            )
        return transcription
    except Exception as e:
        print(f"STT Error: {e}")
        return ""

async def speak_text(text: str, language: str = "Hindi") -> str:
    """
    Converts text to speech using Edge-TTS.
    Returns path to the generated audio file.
    """
    voice = VOICE_MAPPING.get(language, "hi-IN-SwaraNeural")
    output_file = f"response_{uuid.uuid4()}.mp3"
    
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(output_file)
    
    return output_file
