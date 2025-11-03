@echo off
cd backend
echo Starting TICSPL Hub Backend Server...
uvicorn server:app --reload --host 0.0.0.0 --port 8000