# Chatbot with Memory - React Component

A React chatbot component with persistent memory capabilities using Gemini API. Designed for easy integration into larger React applications.

## Features

- 🤖 **AI-Powered**: Uses Google's Gemini 2.5 Flash model
- 🧠 **Long-term Memory**: Persistent conversation memory using localStorage
- 🎨 **Modern UI**: Responsive design with dark/light theme support
- 📱 **Floating Widget**: Non-intrusive chat interface
- 🔧 **Easy Integration**: Simple React component
- ⚙️ **User Configuration**: Built-in API key management

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Environment Variable (Optional)

Create a `.env` file in the root directory:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Start Development Server

```bash
npm run dev
```

The chatbot will be available at `http://localhost:3000`.

## Integration

Simply import and use the ChatWidget component in your React application. The component is self-contained and includes all necessary functionality.

## API Key Configuration

Users can configure their Gemini API key through the chat widget settings by clicking the gear icon in the chat header.

## Project Structure

```
src/
├── components/
│   └── ChatWidget.jsx      # Main chat component
├── services/
│   ├── llmService.js       # API service
│   └── memoryService.js    # Memory management
├── App.jsx                 # Demo app
└── main.jsx               # React entry point
```

## License

MIT License 