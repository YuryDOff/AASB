import OpenAI from 'openai';
import { TextVersion } from '../../domain/scene/TextVersion';

export interface ImageGenerationResult {
  url: string;
  revisedPrompt: string;
  createdAt: Date;
}

export class DALLEService {
  private client: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    this.client = new OpenAI({
      apiKey
    });
  }

  async generateImage(
    textVersion: TextVersion,
    style: string = 'literary fiction, atmospheric, detailed'
  ): Promise<ImageGenerationResult> {
    const prompt = this.buildImagePrompt(textVersion, style);

    const response = await this.client.images.generate({
      model: 'dall-e-3',
      prompt: prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      response_format: 'url'
    });

    const imageData = response.data?.[0];
    if (!imageData) {
      throw new Error('Не удалось сгенерировать изображение');
    }

    return {
      url: imageData.url || '',
      revisedPrompt: imageData.revised_prompt || prompt,
      createdAt: new Date()
    };
  }

  private buildImagePrompt(
    textVersion: TextVersion,
    style: string
  ): string {
    // Извлекаем ключевые визуальные элементы из текста
    const visualElements = this.extractVisualElements(textVersion.content);

    return `Create an illustration for a novel scene: ${visualElements.join(', ')}. 
Style: ${style}. 
The image should capture the mood and key visual elements of the scene.`;
  }

  private extractVisualElements(text: string): string[] {
    // Простое извлечение ключевых слов
    // Можно улучшить с помощью LLM для более точного извлечения
    const words = text.toLowerCase().match(/\b\w{4,}\b/g) || [];
    const commonWords = new Set(['это', 'было', 'был', 'была', 'были', 'который', 'которая', 'которые']);
    const uniqueWords = [...new Set(words)].filter(w => !commonWords.has(w));
    return uniqueWords.slice(0, 10);
  }
}
