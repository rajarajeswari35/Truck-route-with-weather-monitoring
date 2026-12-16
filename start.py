import os
from pathlib import Path
import shutil
import subprocess
import sys


ROOT = Path(__file__).resolve().parent
FRONTEND = ROOT / "frontend"
BACKEND = ROOT / "backend"


def run(command, cwd):
    subprocess.run(command, cwd=cwd, check=True)


def main():
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if npm is None:
        raise SystemExit("npm is required to build the frontend.")

    host = os.getenv("HOST", "127.0.0.1")
    port = os.getenv("PORT", "8000")

    run([npm, "run", "build"], FRONTEND)
    run([sys.executable, "manage.py", "migrate"], BACKEND)
    run([sys.executable, "manage.py", "runserver", "--noreload", f"{host}:{port}"], BACKEND)


if __name__ == "__main__":
    main()
