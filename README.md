1. Create the File
In VS Code, click the New File icon in the Explorer sidebar (or press Ctrl + N) and name it README.md in the root folder (right next to your package.json).

2. Paste This Template
Copy and paste the following Markdown into the file and save it:

Markdown
# ChatAssist - Local AI Prototype

This is the interactive Vite + React frontend for ChatAssist. It is configured to run entirely offline by connecting to a local Small Language Model (SLM) via Ollama. 

## 🚀 Setup Instructions

### 1. Run the Frontend
Clone this repository to your laptop, open it in VS Code, and install the dependencies:

npm install
npm run dev
Click the http://localhost... link in the terminal to open the UI in your browser.

2. Configure the AI Backend (Ollama)
The frontend requires a local inference server to process the prompt rewrites.

Download and install Ollama for Windows.

Enable CORS: Open Windows Environment Variables, click New... under User Variables, and add:

Variable name: OLLAMA_ORIGINS

Variable value: *

Restart the Ollama background app (quit it from the system tray and open it again) so the CORS rule takes effect.

3. Load the Model
Open a new PowerShell window and run this command to download and start the 1B parameter model:

Bash
ollama run llama3.2:1b
Leave this terminal running in the background.

4. Test the Integration
Go to the frontend in your browser, type a rough prompt (e.g., "explain photosynthesis"), and click Improve. The local model will rewrite it and display the suggestion in the UI.


### 3. Push It to GitHub
Open your VS Code terminal and run these commands to upload the new file:

git add README.md
git commit -m "Add README with Ollama setup instructions"
git push
