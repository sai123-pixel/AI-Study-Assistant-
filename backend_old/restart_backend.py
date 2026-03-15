import subprocess
import time
import os

# Kill existing python main.py
print("Stopping existing backend...")
try:
    if os.name == 'nt': # Windows
        subprocess.run(['taskkill', '/F', '/IM', 'python.exe'], capture_output=True)
except: pass

print("Starting backend...")
with open("backend.log", "w") as log:
    subprocess.Popen([".\\venv\\Scripts\\python.exe", "main.py"], stdout=log, stderr=log)

time.sleep(10)
print("Backend is running (see backend.log)")
