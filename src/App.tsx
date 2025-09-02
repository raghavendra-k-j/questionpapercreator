import { useState, useRef, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { GoogleGenerativeAI } from '@google/generative-ai'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { InlineLaTeX, BlockLaTeX } from './latex-extensions'
import './App.css'

interface Message {
  id: string
  text: string
  htmlContent?: string
  isUser: boolean
  timestamp: Date
}

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [tempApiKey, setTempApiKey] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load API key from localStorage on component mount
  useEffect(() => {
    const savedApiKey = localStorage.getItem('gemini-api-key')
    if (savedApiKey) {
      setApiKey(savedApiKey)
      setTempApiKey(savedApiKey)
    }
  }, [])

  const editor = useEditor({
    extensions: [
      StarterKit,
      InlineLaTeX,
      BlockLaTeX
    ],
    content: '<p>Start writing your document here...</p><p>Try typing $E = mc^2$ for inline math or $$\\int_0^\\infty e^{-x} dx = 1$$ for block math!</p>',
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-full p-4',
      },
    },
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = async () => {
    if (!inputMessage.trim() || !apiKey.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isUser: true,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" })

      const editorContent = editor?.getHTML() || ''
      const prompt = `Context: The user is working on a document with math support. Here's the current content: ${editorContent}

User request: ${inputMessage}

Please provide a helpful response. If the user is asking for content to be generated (like paragraphs, sections, lists, etc.), please provide the content in HTML format that can be inserted into their document. Use proper HTML tags like <p>, <h1>, <h2>, <ul>, <ol>, <li>, <strong>, <em>, etc.

For mathematical content, use LaTeX notation:
- For inline math: Use $math$ notation (e.g., $E = mc^2$)
- For block math: Use $$math$$ notation (e.g., $$\\int_0^\\infty e^{-x} dx = 1$$)

Examples of math you can generate:
- Equations: $F = ma$, $a^2 + b^2 = c^2$
- Integrals: $$\\int_0^1 x^2 dx = \\frac{1}{3}$$
- Greek letters: $\\alpha$, $\\beta$, $\\gamma$
- Fractions: $\\frac{a}{b}$, $\\frac{\\partial f}{\\partial x}$

If it's a question or general help, provide a regular text response.`

      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()

      // Check if the response contains HTML content
      const htmlMatch = text.match(/<[^>]+>/);
      const containsHTML = htmlMatch !== null;

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: text,
        htmlContent: containsHTML ? text : undefined,
        isUser: false,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error calling Gemini API:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, there was an error processing your request. Please check your API key and try again.',
        isUser: false,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      setTimeout(scrollToBottom, 100)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const saveApiKey = () => {
    if (tempApiKey.trim()) {
      setApiKey(tempApiKey.trim())
      localStorage.setItem('gemini-api-key', tempApiKey.trim())
    }
  }

  const clearApiKey = () => {
    setApiKey('')
    setTempApiKey('')
    localStorage.removeItem('gemini-api-key')
  }

  const insertContentToEditor = (htmlContent: string) => {
    if (editor) {
      // Get current selection or insert at the end
      const { from } = editor.state.selection;
      editor.chain().focus().insertContentAt(from, htmlContent).run();
    }
  }

  const exportToPDF = async () => {
    if (!editor) return;

    const editorElement = document.querySelector('.ProseMirror') as HTMLElement;
    if (!editorElement) return;

    try {
      const canvas = await html2canvas(editorElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF();
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save('document.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  }

  const printDocument = () => {
    const editorContent = editor?.getHTML() || '';
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Print Document</title>
            <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
            <style>
              body {
                font-family: 'Poppins', system-ui, sans-serif;
                line-height: 1.6;
                max-width: 800px;
                margin: 0 auto;
                padding: 2rem;
                color: #1f2937;
              }
              h1, h2, h3, h4, h5, h6 {
                font-weight: 600;
                margin: 1.5em 0 0.5em 0;
              }
              p { margin: 0.5em 0; }
              ul, ol { margin: 1em 0; padding-left: 2em; }
              blockquote {
                border-left: 4px solid #e5e7eb;
                padding-left: 1rem;
                margin: 1rem 0;
                font-style: italic;
                color: #6b7280;
              }
              code {
                background: #f3f4f6;
                padding: 0.25em 0.5em;
                border-radius: 4px;
                font-family: 'Courier New', monospace;
              }
              pre {
                background: #1f2937;
                color: #f9fafb;
                padding: 1rem;
                border-radius: 8px;
                overflow-x: auto;
              }
            </style>
          </head>
          <body>
            ${editorContent}
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  }

  return (
    <div className="app-container">
      <div className="main-layout">
        {/* Editor Section - 70% */}
        <div className="editor-section">
          <div className="editor-header">
            <h2>Document Editor</h2>
            <div className="editor-actions">
              <button onClick={printDocument} className="action-btn">
                🖨️ Print
              </button>
              <button onClick={exportToPDF} className="action-btn export-btn">
                📄 Export PDF
              </button>
            </div>
          </div>
          <div className="editor-container">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Chat Section - 30% */}
        <div className="chat-section">
          <div className="chat-header">
            <h3>AI Assistant</h3>
            <div className="api-key-status">
              <span className="api-key-label">API Key:</span>
              <span className="api-key-display">
                {apiKey ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}` : 'Not set'}
              </span>
            </div>
          </div>

          {/* API Key Input Section */}
          <div className="api-key-input-section">
            <div className="api-key-input-row">
              <input
                type="text"
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                placeholder="Enter your Gemini API key"
                className="api-key-field"
              />
              <button onClick={saveApiKey} className="save-key-btn">
                Save
              </button>
              <button onClick={clearApiKey} className="clear-key-btn">
                Clear
              </button>
            </div>
            <div className="api-key-help">
              Get your API key from <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>
            </div>
          </div>
          
          <div className="messages-container">
            {messages.length === 0 ? (
              <div className="empty-chat">
                <p>👋 Hi! I'm your AI assistant with math support!</p>
                <p>📝 Ask me to create content, write equations, or help with math!</p>
                <p>💡 Try: "Create a physics equation" or "Write calculus formulas"</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${message.isUser ? 'user-message' : 'ai-message'}`}
                >
                  <div className="message-content">
                    {message.text}
                  </div>
                  {!message.isUser && message.htmlContent && (
                    <div className="message-actions">
                      <button 
                        onClick={() => insertContentToEditor(message.htmlContent!)}
                        className="insert-btn"
                        title="Insert this content into the editor"
                      >
                        📝 Insert to Editor
                      </button>
                    </div>
                  )}
                  <div className="message-time">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="message ai-message">
                <div className="message-content loading">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-container">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me to generate content... Try: 'Create a physics equation', 'Write about calculus with formulas', or 'Generate a math problem'"
              className="chat-input"
              rows={3}
            />
            <button 
              onClick={sendMessage}
              disabled={!inputMessage.trim() || !apiKey.trim() || isLoading}
              className="send-button"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
