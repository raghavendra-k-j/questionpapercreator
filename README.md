# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

# Tiptap Editor with AI Chat

A simple, clean document editor built with Tiptap and integrated with Google's Gemini AI for intelligent assistance.

## Features

- **Clean Editor Interface**: 70% of the screen dedicated to a distraction-free writing experience
- **AI Chat Assistant**: 30% sidebar with Gemini AI integration for document help and writing assistance
- **No Toolbar**: Minimalist design with keyboard shortcuts for formatting
- **Real-time AI Context**: The AI assistant understands your document content and provides contextual help

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Get a Gemini API Key**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - The app will prompt you to enter it when you first run it

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   - Go to `http://localhost:5173`
   - Enter your Gemini API key when prompted
   - Start writing!

## Usage

### Editor Features
- Type naturally in the editor area
- Use keyboard shortcuts:
  - `Ctrl/Cmd + B` for **bold**
  - `Ctrl/Cmd + I` for *italic*
  - `#` at start of line for headings
  - `-` or `*` at start of line for lists
  - `>` at start of line for blockquotes

### AI Chat Features
- Ask questions about your document
- Get writing suggestions
- Request help with formatting
- Get content recommendations
- The AI has context of your current document

## Example Prompts for AI
- "Can you help me improve this paragraph?"
- "What should I write next?"
- "Can you summarize what I've written so far?"
- "Help me make this more professional"
- "Give me ideas for the conclusion"

## Layout
- **70% Editor**: Clean, distraction-free writing area
- **30% Chat**: AI assistant sidebar for real-time help

## Technologies Used
- **React** + **TypeScript** + **Vite**
- **Tiptap Editor** - Modern rich text editor
- **Google Generative AI** - Gemini API integration
- **Responsive Design** - Works on mobile and desktop

## Build for Production
```bash
npm run build
```

The build will be available in the `dist` folder.

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
