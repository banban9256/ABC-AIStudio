import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { booksData } from "./src/data/books";
import { Book } from "./src/types";

dotenv.config();

// Ensure the Gemini API Key is present
const geminiApiKey = process.env.GEMINI_API_KEY;

// Initialize Gemini Client with correct User-Agent for AI Studio Build telemetry
const ai = new GoogleGenAI({
  apiKey: geminiApiKey || "MOCK_KEY_FOR_DEV_IF_NONE",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

app.use(express.json());

// Simple helper to calculate text-matching relevance for RAG
function performRAG(query: string): { sources: Book[]; contextString: string } {
  if (!query) {
    return { sources: [], contextString: "" };
  }

  // Normalize and tokenize query
  const queryLower = query.toLowerCase();
  const keywords = queryLower.split(/\s+/).filter(k => k.length > 0);

  const scoredBooks = booksData.map(book => {
    let score = 0;
    
    keywords.forEach(keyword => {
      // Precise keyword matching
      if (book.title.toLowerCase().includes(keyword)) score += 10;
      if (book.author.toLowerCase().includes(keyword)) score += 5;
      if (book.publisher.toLowerCase().includes(keyword)) score += 3;
      
      const tagMatch = book.tags.filter(tag => tag.toLowerCase().includes(keyword)).length;
      score += tagMatch * 4;
    });

    return { book, score };
  });

  // Sort and retrieve top scored books
  // We'll take any book with a score > 0, up to a limit of 4
  const filteredAndSorted = scoredBooks
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const topSources = filteredAndSorted.map(item => item.book).slice(0, 4);

  // If no books match, supply some default recommended books as fallback context
  const finalSources = topSources.length > 0 ? topSources : booksData.slice(0, 3);

  // Construct readable context for the Gemini model
  const contextString = finalSources.map((book, idx) => {
    return `[도서 #${idx + 1}]
제목: ${book.title}
저자: ${book.author}
출판사: ${book.publisher}
가격: ${book.priceString}
주요 키워드: ${book.tags.join(", ")}
---`;
  }).join("\n");

  return { sources: topSources, contextString };
}

// Chat API for RAG Bot
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets."
      });
    }

    // 1. Perform RAG (retrieve relevant books based on the current user query)
    const { sources, contextString } = performRAG(message);

    // 2. Prepare the Prompt with Context
    const systemPrompt = `너는 도서 추천 및 정보 안내를 담당하는 도서관의 지적이고 친절한 RAG(검색 증강 생성) 전문 AI 사서이다.
사용자의 질문에 부합하는 도서를 제공하는 데이터베이스를 기반으로 정확하게 분석하고 한국어로 친절하게 답변해 줘.

[데이터베이스에서 검색된 추천 후보 도서 목록]
${contextString}

[답변 작성 가이드]
1. 사용자가 특정 도서나 주제(예: '클로드', '파이썬', '교사', '에듀테크')를 물어볼 경우, '검색된 추천 후보 도서 목록'에 포함된 도서들을 중심으로 설명해라.
2. 답변에 언급하는 도서들의 정보(제목, 저자, 출판사, 가격 등)는 제공된 목록의 데이터와 완벽하게 일치해야 한다. 허구의 정보를 지어내지 말라.
3. 책을 추천할 때는 그 책의 핵심 가치(예: "에이전틱 코딩 입문에 제격", "교사를 위한 실전 에듀테크 구성" 등)를 살려 다정다감하고 정중한 어조로 설명해 줘.
4. 만약 검색된 추천 도서가 사용자가 찾는 주제와 무관해 보인다면, 데이터베이스에 완전히 일치하는 책은 없음을 안내하고, 검색된 후보 중 가장 가깝거나 유용한 도서를 대안으로 설명해라.
5. 마지막에는 사용자에게 추가로 궁금한 점이 있는지 정중하게 물어보라.`;

    // Prepare previous messages for context
    const previousTurns = history.map((h: any) => {
      return h.role === 'user' ? `User: ${h.content}` : `AI: ${h.content}`;
    }).join("\n");

    const fullPrompt = `${previousTurns}
User: ${message}
AI 사서:`;

    // 3. Call Gemini API
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "죄송합니다. 답변을 생성하지 못했습니다.";

    res.json({
      role: "model",
      content: replyText,
      sources, // Return retrieved sources so the frontend can highlight them
    });

  } catch (error: any) {
    console.error("Error in chat endpoint:", error);
    res.status(500).json({ error: error?.message || "서버 통신 중 오류가 발생했습니다." });
  }
});

// App metrics / summaries endpoint (optional helper, but good for separation)
app.get("/api/books", (req, res) => {
  res.json(booksData);
});

// Vite Middleware & Static Serving setup
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite middleware for development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static assets in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch(err => {
  console.error("Failed to start server:", err);
});
