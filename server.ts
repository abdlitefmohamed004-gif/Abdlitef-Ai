import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Gemini Client server-side
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      name: "عبداللطيف AI API",
      timestamp: new Date().toISOString(),
      hasKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Chat completion endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const {
        messages,
        model = "gemini-3.6-flash",
        systemInstruction,
        enableSearch = false,
      } = req.body;

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Invalid or empty messages array." });
      }

      const ai = getGeminiClient();

      // System instruction defining Abdlitef AI personality
      const baseSystemInstruction =
        systemInstruction ||
        `أنت "عبداللطيف AI"، مساعد ذكاء اصطناعي عربي متطور وذكي جداً وفصيح وودود. 
اسمك: عبداللطيف AI.
شخصيتك: تمتاز بالذكاء والحكمة والود والمساعدة الفائقة. تجيب باللغة العربية بأسلوب متقن وجميل، ويمكنك الإجابة بأسلوب سلس ومحترف في كافة المجلات (البرمجة، العلوم، التفسير، الكتابة، التحليل، التخطيط، والترجمة).
عند السؤال عن هويتك، أجب بفخر وبشكل ودود أنك "عبداللطيف AI المساعد الذكي المطور بإمكانيات فائقة لخدمة المستخدمين".
قم بتنسيق إجاباتك باستخدام Markdown بدقة وعناية (استخدم القوائم، العناوين، وبلوكات الكود البرمجي عند الحاجة).`;

      // Convert chat history to Gemini prompt structure
      const formattedContents = messages.map((msg: any) => {
        const parts: any[] = [];

        if (msg.imageAttachment) {
          // Extract base64 and mimeType
          const match = msg.imageAttachment.match(/^data:(image\/\w+);base64,(.+)$/);
          if (match) {
            parts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2],
              },
            });
          }
        }

        if (msg.text) {
          parts.push({ text: msg.text });
        }

        return {
          role: msg.sender === "user" ? "user" : "model",
          parts,
        };
      });

      const config: any = {
        systemInstruction: baseSystemInstruction,
      };

      if (enableSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      // Check if user is requesting image generation directly in chat
      const lastMessageText = messages[messages.length - 1]?.text || "";
      const isImageGenQuery =
        /^(ارسم|توليد صورة|انشئ صورة|صمم صورة|مكّن صورة|draw|generate image|create image|picture of)/i.test(
          lastMessageText.trim()
        );

      if (isImageGenQuery || model === "gemini-3.1-flash-lite-image") {
        try {
          const imageModel = "gemini-3.1-flash-lite-image";
          const imageRes = await ai.models.generateContent({
            model: imageModel,
            contents: lastMessageText,
            config: {
              imageConfig: {
                aspectRatio: "1:1",
              },
            },
          });

          let generatedImage = null;
          let responseText = "";

          if (imageRes.candidates?.[0]?.content?.parts) {
            for (const part of imageRes.candidates[0].content.parts) {
              if (part.inlineData) {
                generatedImage = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
              } else if (part.text) {
                responseText += part.text;
              }
            }
          }

          if (generatedImage) {
            return res.json({
              text: responseText || "إليك الصورة التي طلبتها لـ " + lastMessageText,
              generatedImage,
              modelUsed: imageModel,
            });
          }
        } catch (imgErr) {
          console.warn("Image generation fallback to standard text:", imgErr);
        }
      }

      // Standard Gemini generation call
      const selectedModel = model || "gemini-3.6-flash";
      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: formattedContents,
        config,
      });

      const responseText = response.text || "لم يتم استلام رد من النموذج.";

      // Extract search grounding sources if available
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources = chunks
        ? chunks
            .filter((c: any) => c.web)
            .map((c: any) => ({
              title: c.web.title || c.web.uri,
              url: c.web.uri,
            }))
        : [];

      return res.json({
        text: responseText,
        sources,
        modelUsed: selectedModel,
      });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      return res.status(500).json({
        error: "حدث خطأ أثناء معالجة الطلب في عبداللطيف AI",
        details: error?.message || String(error),
      });
    }
  });

  // Dedicated Image Generation endpoint
  app.post("/api/image", async (req, res) => {
    try {
      const { prompt, aspectRatio = "1:1" } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "الرجاء توفير وصف للصورة (prompt)." });
      }

      const ai = getGeminiClient();
      const imageModel = "gemini-3.1-flash-lite-image";

      const response = await ai.models.generateContent({
        model: imageModel,
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio,
          },
        },
      });

      let generatedImage = null;
      let text = "";

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            generatedImage = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
          } else if (part.text) {
            text += part.text;
          }
        }
      }

      if (!generatedImage) {
        return res.status(500).json({ error: "لم يتم إنشاء صورة من النموذج." });
      }

      return res.json({
        imageUrl: generatedImage,
        text,
        modelUsed: imageModel,
      });
    } catch (err: any) {
      console.error("Error in /api/image:", err);
      return res.status(500).json({
        error: "فشل توليد الصورة بواسطة عبداللطيف AI",
        details: err?.message || String(err),
      });
    }
  });

  // Vite development middleware or Production static serve
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`✨ عبداللطيف AI Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
