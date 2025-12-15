import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({ apiKey });
};

export interface GeneratedItem {
  name: string;
  description: string;
  imageUrl?: string;
}

export const generateRankItems = async (topic: string, count: number): Promise<GeneratedItem[]> => {
  const ai = getClient();

  // 限制数量在 3 到 100 之间 (根据用户需求扩展)
  const safeCount = Math.min(Math.max(count, 3), 100);

  // 极简 Prompt，追求速度
  const prompt = `
    Generate a list of exactly ${safeCount} distinct items for a tier list ranking about: "${topic}".
    
    Rules:
    1. Return ONLY the names of the items.
    2. No numbering, no descriptions, no extra text.
    3. Output Format: A raw JSON array of strings.
    
    Example output:
    \`\`\`json
    ["Item A", "Item B", "Item C"]
    \`\`\`
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      // 移除 googleSearch 工具，利用模型自身知识库实现秒级生成
      // 除非是非常生僻的内容，Flash 模型本身足以覆盖绝大多数榜单需求
    });

    const text = response.text;
    if (!text) return [];

    // Extract JSON
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    const jsonString = jsonMatch ? jsonMatch[1] : text;

    try {
      const parsed = JSON.parse(jsonString);
      
      let names: string[] = [];
      if (Array.isArray(parsed)) {
        // Handle ["Name1", "Name2"]
        if (typeof parsed[0] === 'string') {
          names = parsed;
        } 
        // Handle [{ "name": "Name1" }]
        else if (typeof parsed[0] === 'object' && parsed[0].name) {
          names = parsed.map((p: any) => p.name);
        }
      } else if (parsed.items && Array.isArray(parsed.items)) {
         names = parsed.items.map((p: any) => typeof p === 'string' ? p : p.name);
      }

      return names.map(name => ({
        name: name,
        description: "",
        imageUrl: "" // 显式留空，UI层会识别为纯文字模式
      }));

    } catch (parseError) {
      console.warn("Failed to parse JSON:", text);
      return []; 
    }
  } catch (error) {
    console.error("Error generating items:", error);
    throw error;
  }
};