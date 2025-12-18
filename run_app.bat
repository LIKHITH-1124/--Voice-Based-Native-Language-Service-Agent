@echo off
echo Starting Voice Service Agent...

echo Starting Backend...
start cmd /k "cd backend && python -m venv venv && call venv\Scripts\activate && pip install -r requirements.txt && uvicorn main:app --reload"

echo Starting Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo Done! Access the app at http://localhost:5173
echo Ensure OPENAI_API_KEY is set in backend/.env
pause
