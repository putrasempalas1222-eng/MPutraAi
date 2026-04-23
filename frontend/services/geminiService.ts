import { GoogleGenAI, Chat } from '@google/genai';
import { SYSTEM_INSTRUCTION } from '../constants';
import { Attachment } from '../types';

class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    // Initialize the SDK. It expects process.env.API_KEY to be available.
    // As per strict system instructions, the API key MUST be obtained exclusively from process.env.API_KEY.
    // The vertexai option MUST be set to true.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY, vertexai: true });
  }

  /**
   * Initializes a new chat session with the system instructions.
   */
  public initChat() {
    this.chatSession = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Slightly higher for more creative and natural responses
      },
    });
  }

  /**
   * Sends a message to the current chat session and returns the response text.
   * Supports text and file attachments (images, pdfs, audio, etc.)
   */
  public async sendMessage(text: string, attachments: Attachment[] = []): Promise<string> {
    if (!this.chatSession) {
      this.initChat();
    }

    try {
      let messagePayload: any = text;

      // If there are attachments, we need to send an array of parts
      if (attachments.length > 0) {
        const parts: any[] = [];
        
        // Add text part if it exists
        if (text.trim()) {
          parts.push({ text });
        }

        // Add attachment parts
        for (const att of attachments) {
          if (att.data) {
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: att.data
              }
            });
          }
        }
        
        messagePayload = parts;
      }

      const response = await this.chatSession!.sendMessage({ message: messagePayload });
      return response.text || 'I apologize, but I was unable to generate a response.';
    } catch (error) {
      console.error('Error communicating with Gemini API:', error);
      throw new Error('Failed to get a response from Putra Ai. Please try again later.');
    }
  }

  /**
   * Resets the chat session.
   */
  public resetChat() {
    this.initChat();
  }
}

// Export a singleton instance
export const geminiService = new GeminiService();
