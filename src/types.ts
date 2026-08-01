export interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  imageAttachment?: string; // base64 string or url
  sources?: { title: string; url: string }[];
  modelUsed?: string;
  isThinking?: boolean;
  status?: "sending" | "success" | "error";
  generatedImage?: string;
  errorDetails?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: string;
  systemPrompt?: string;
  pinned?: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  description: string;
  badge: string;
  iconName: string;
}

export interface SuggestedPrompt {
  id: string;
  title: string;
  subtitle: string;
  category: "write" | "code" | "think" | "image" | "translate";
  promptText: string;
  icon: string;
}
