# Gemini ChatBot App (WebSockets + React + MySQL + Gemini 3.5 Flash)

A full‑stack JavaScript chatbot application using:

- **Frontend:** Vite + React + WebSockets
- **Backend:** Node.js + Express + WebSocket server
- **AI:** Google Gemini 3.5 Flash (`@google/genai`)
- **Database:** MySQL (with connection pool + transactions)
- **Transport:** WebSockets

The app allows users to ask questions to a chatbot and displays:
- The bot’s response
- The response time for each answer
- A running total of all response times (React hooks timer)

## Features

- Real‑time chat using WebSockets  
- Gemini 3.5 Flash AI responses  
- MySQL logging with transactions  
- React timer using hooks  
- Vite fast‑refresh frontend  
- Clean, modern architecture  

## Installation

### 1. Clone the repository

```git clone <your-repo-url>```

## Backend Setup
- cd backend
- npm install
-create `.env` (GEMINI_API_KEY=your_api_key_here and DB credentials...)

### Configure MySQL in `config.js` and create the database
Import `db/data.sql`

### Start backend 
- npm start
- You should get the console message: `Backend runs at: ws://localhost:4000`

## Frontend Setup
- cd frontend
- npm install
- npm run dev
- `Frontend runs at: http://localhost:5173`

## WebSocket Protokol

### Client -> Server
```{
"type": "QUESTION",
"payload": { "question": "Your question here" }
}
```
## How It Works

### Backend
- WebSocket server receives a question  
- Calls Gemini 3.5 Flash  
- Measures response time  
- Logs Q&A in MySQL using a **transaction**  
- Sends answer + duration back to client  

### Frontend
- Sends questions over WebSocket  
- Displays messages  
- Adds each response time to a **React hook timer**  
- Shows total accumulated time  






