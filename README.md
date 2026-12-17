# MT1-LABEXAM — Online Food Ordering Web Application

## Setup & Installation
1. Extract the ZIP archive and open the `MT1-LABEXAM` folder in VS Code.
2. Install dependencies:
   ```bash
   npm install
   ```

## Running Both Servers
Open two separate terminals inside `MT1-LABEXAM`:
- **Terminal 1 (HTTP & FS Server on port 3000):**
  ```bash
  node httpServer.js
  ```
- **Terminal 2 (Express REST API on port 4000):**
  ```bash
  node expressApp.js
  ```

## GitHub Submission Commands
```bash
git init
git branch -M main
git add .
git commit -m "Initial commit with HTTP server, Express API, static menu, and .gitignore"
git remote add origin https://github.com/<your-username>/MT1-LABEXAM.git
git push -u origin main
```
