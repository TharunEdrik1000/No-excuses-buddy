import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables - try multiple locations
const envPaths = [
  path.join(__dirname, '../../.env'),           // from dist/backend/ai → dist/.env
  path.join(__dirname, '../../../../.env'),      // from dist/backend/ai → project root
  path.join(process.cwd(), '.env'),              // current working directory
];
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}

const FALLBACK_SCOLDINGS = [
  "Bro. Back to work. Now.",
  "That tab isn't helping your future.",
  "Even Duo is disappointed in you right now 🦉",
  "Focus mode means focus mode! Close it 😭",
  "Is this what 'getting locked in' looks like?",
  "Your streak is crying. Please go back!",
  "I am literally tracking you. Back to work!",
  "Procrastinating again? What would your future self say?",
  "You're one notification away from making me very angry.",
  "Are you building your future or scrolling your life away?",
  "No excuses. Close that tab immediately!",
  "My disappointment is immeasurable, and my day is ruined.",
  "Did I stutter? Focus! 🦉",
  "Go back to your allowed websites before I send another toast!",
  "You're losing focus XP! Go back!"
];

const FALLBACK_PRAISES = [
  "Locked in! Keep it up 🔥",
  "Focus streak maintained! Duo is proud 🦉",
  "Good job staying on track. You've got this!",
  "Ah, back to business. Wise choice!",
  "XP earned! Focus level increasing.",
  "On-track and crushing it! 🚀",
  "Excellent self-control. Keep going!",
  "Focus state restored. Let's build your future!"
];

export class GeminiAIService {
  private apiKey: string;
  private model = 'gemini-2.5-flash';

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || '';
    if (!this.apiKey) {
      console.warn("DuoFocusBuddy AI: GEMINI_API_KEY is not defined in environment variables. Using local fallback captions.");
    }
  }

  /**
   * Generates a Duolingo-style scolding caption for a distracting website.
   * @param url The distracting URL or website name.
   */
  public async getScoldingMessage(url: string): Promise<string> {
    const domain = this.extractDomain(url);
    if (!this.apiKey) {
      return this.getRandomFallback(FALLBACK_SCOLDINGS).replace('{WEBSITE}', domain);
    }

    const prompt = `Write a short, cheeky, passive-aggressive Duolingo-style scolding message to a user who is procrastinating on '${domain}' instead of doing focus work. Keep it under 65 characters, funny, and motivating. Use emojis. Do not wrap in quotes.`;

    try {
      const response = await this.callGeminiAPI(prompt);
      if (response && response.trim()) {
        return response.trim().replace(/^["']|["']$/g, ''); // strip any wrapping quotes
      }
    } catch (error) {
      console.error("DuoFocusBuddy AI: Gemini API error, falling back to local database:", error);
    }

    return this.getRandomFallback(FALLBACK_SCOLDINGS).replace('{WEBSITE}', domain);
  }

  /**
   * Generates a Duolingo-style praise caption when returning to work.
   */
  public async getPraiseMessage(): Promise<string> {
    if (!this.apiKey) {
      return this.getRandomFallback(FALLBACK_PRAISES);
    }

    const prompt = `Write a short, high-energy, positive Duolingo-style praise message to a user who just returned to their allowed focus website. Keep it under 65 characters, enthusiastic, and use emojis like fire or owl. Do not wrap in quotes.`;

    try {
      const response = await this.callGeminiAPI(prompt);
      if (response && response.trim()) {
        return response.trim().replace(/^["']|["']$/g, '');
      }
    } catch (error) {
      console.error("DuoFocusBuddy AI: Gemini API error, falling back to local database:", error);
    }

    return this.getRandomFallback(FALLBACK_PRAISES);
  }

  private extractDomain(url: string): string {
    try {
      const parsed = new URL(url);
      let hostname = parsed.hostname;
      if (hostname.startsWith('www.')) {
        hostname = hostname.substring(4);
      }
      return hostname;
    } catch {
      return url; // fallback to raw string if parsing fails
    }
  }

  private getRandomFallback(list: string[]): string {
    const idx = Math.floor(Math.random() * list.length);
    return list[idx];
  }

  private async callGeminiAPI(prompt: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    
    const requestBody = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        maxOutputTokens: 50,
        temperature: 0.8
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }
}

export default GeminiAIService;
