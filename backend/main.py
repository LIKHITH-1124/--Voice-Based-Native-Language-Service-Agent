import os
import shutil
import base64
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.agent import ServiceAgent
import uvicorn
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Agent
agent = ServiceAgent()

@app.post("/process_audio")
async def process_audio(file: UploadFile = File(...)):
    try:
        # Save uploaded file temporarily
        temp_filename = f"temp_{file.filename}"
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"Received audio file: {temp_filename}")

        # Process with Agent
        response_text, response_audio_path = await agent.run(temp_filename)

        # Read response audio and encode to base64
        response_audio_b64 = None
        if response_audio_path and os.path.exists(response_audio_path):
            with open(response_audio_path, "rb") as audio_file:
                response_audio_b64 = base64.b64encode(audio_file.read()).decode("utf-8")
            # Cleanup response audio
            os.remove(response_audio_path)

        # Cleanup input audio
        os.remove(temp_filename)

        return JSONResponse(content={
            "text": response_text,
            "audio": response_audio_b64
        })

    except Exception as e:
        logger.error(f"Error processing audio: {str(e)}")
        return JSONResponse(status_code=500, content={"detail": str(e)})

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
