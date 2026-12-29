@echo off
cd /d "%~dp0"
if not exist .venv (
  python -m venv .venv || goto :fail
)
call .venv\Scripts\activate.bat || goto :fail
python -c "import torch,sys; sys.exit(0 if torch.cuda.is_available() else 1)" 2>nul || pip install torch --index-url https://download.pytorch.org/whl/cu126 || goto :fail
pip install -q transformers peft accelerate bitsandbytes || goto :fail
python local_story_writer.py 2>&1
goto :eof
:fail
echo SETUP FAILED - send me the lines above
exit /b 1
