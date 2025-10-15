import { GoogleGenAI, Type } from "@google/genai";
import type { Recipe, GetRecipesResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const apiResponseSchema = {
    type: Type.OBJECT,
    properties: {
        recipes: {
            type: Type.ARRAY,
            description: "Oluşturulan tariflerin listesi. Malzemeler belirsizse bu alan boş bırakılmalıdır.",
            items: {
              type: Type.OBJECT,
              properties: {
                recipeName: {
                  type: Type.STRING,
                  description: 'Yemeğin adı.',
                },
                description: {
                  type: Type.STRING,
                  description: 'Yemek hakkında kısa ve çekici bir açıklama.',
                },
                ingredients: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.STRING,
                  },
                  description: "Tarif için kullanılan malzemelerin listesi. HER MALZEMENİN MİKTARI BELİRTİLMELİDİR (örn: '1 su bardağı un').",
                },
                instructions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.STRING,
                  },
                  description: 'Yemeği hazırlamak için adım adım talimatlar.',
                },
                prepTime: {
                    type: Type.STRING,
                    description: 'Yemeğin tahmini hazırlanma süresi (örneğin "15 dakika").'
                },
                 servings: {
                    type: Type.STRING,
                    description: 'Tarifin kaç kişilik olduğu (örneğin "2 kişilik").'
                },
                calories: {
                    type: Type.STRING,
                    description: 'Yemeğin porsiyon başına tahmini kalori değeri (örneğin "Yaklaşık 450 kcal").'
                },
                nutrition: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Temel besin değerlerinin listesi (örneğin "Protein: 20g", "Karbonhidrat: 35g").'
                },
                benefits: {
                    type: Type.STRING,
                    description: 'Yemeğin veya içindeki ana malzemelerin sağlık açısından faydalarını anlatan kısa ve ilgi çekici bir metin.'
                }
              },
              required: ["recipeName", "description", "ingredients", "instructions", "prepTime", "servings", "calories", "nutrition", "benefits"],
            },
        },
        clarificationNeeded: {
            type: Type.STRING,
            description: "Kullanıcının malzeme listesi belirsizse (örneğin 'birkaç çeşit baharat'), tarif oluşturmak yerine kullanıcıya daha spesifik olması için sorulacak dostane bir soru. Örneğin: 'Listede 'birkaç farklı baharat' olduğunu görüyorum. Harika tarifler bulabilmem için hangileri olduğunu söyleyebilir misiniz? Örneğin: kekik, pul biber, nane.' Malzemeler yeterince açıksa bu alan boş bırakılmalıdır."
        }
    }
};

export async function getRecipesFromIngredients(ingredients: string, existingRecipeNames: string[] = []): Promise<GetRecipesResponse> {
    const exclusionPrompt = existingRecipeNames.length > 0 
        ? `ÖNEMLİ: Lütfen şu tarifleri TEKRARLAMA ve bana tamamen FARKLI tarifler üret: ${existingRecipeNames.join(', ')}.`
        : '';

    const prompt = `
    Bana yalnızca şu malzemelerle yapılabilecek, acemi bir aşçı için bile çok basit ve hızlı tarifler ver: ${ingredients}.
    
    ${exclusionPrompt}

    Analiz:
    1. Önce sağlanan malzeme listesini dikkatlice incele.
    2. Eğer liste 'birkaç çeşit baharat', 'mevsim yeşillikleri', 'karışık sebze' gibi genel ve belirsiz ifadeler içeriyorsa, tarif oluşturma. Bunun yerine, 'clarificationNeeded' alanını kullanarak kullanıcıdan bu malzemeleri netleştirmesini iste. Sorun dostane ve yol gösterici olmalı, örnekler içermeli.
    3. Eğer malzemeler yeterince spesifik ve açıksa, 'recipes' dizisi içinde tarifler oluştur.
    
    Tarif Oluşturma Kuralları:
    - HER TARİF 2 KİŞİLİK PORSİYON İÇİN OLMALIDIR. 'servings' alanında bunu belirt.
    - MALZEMELER LİSTESİNDEKİ HER BİR BİLEŞEN İÇİN MUTLAKA ÖLÇÜ BELİRTİLMELİDİR (örneğin '1 su bardağı un', '2 yemek kaşığı sıvı yağ', '1 çay kaşığı tuz'). Asla sadece 'un' veya 'tuz' gibi ölçüsüz malzeme listeleme. Bu kural çok önemlidir.
    - Kullanıcı tarafından listelenmeyen hiçbir ek malzeme (tuz, karabiber, yağ, su dahil) önerme.
    - Tarifler, acemi bir aşçının bile kolayca yapabileceği kadar basit, adım adım ve anlaşılır olmalı.
    - Her tarif için tahmini kalori, besin değerleri (protein, karbonhidrat, yağ gibi) ve yemeğin faydaları hakkında kısa bilgiler ekle.
    - Cevabı, tanımlanan şemaya uygun bir JSON nesnesi olarak döndür.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: apiResponseSchema,
      },
    });
    
    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText) as { recipes?: Recipe[], clarificationNeeded?: string };
    
    return {
        recipes: result.recipes || [],
        clarificationNeeded: result.clarificationNeeded || null
    };

  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Failed to fetch recipes from Gemini API.");
  }
}

export async function getIngredientsFromImage(imageData: string, mimeType: string): Promise<string> {
    const prompt = "Bu resimdeki tüm yiyecek malzemelerini tanımla ve virgülle ayrılmış tek bir metin satırı olarak döndür. Sadece malzeme adlarını listele. Örneğin: 'domates, soğan, peynir'. Başka hiçbir açıklama ekleme.";

    try {
        const imagePart = {
            inlineData: {
                data: imageData,
                mimeType: mimeType,
            },
        };

        const textPart = {
            text: prompt,
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        const ingredientsText = response.text.trim();
        return ingredientsText;
    } catch (error) {
        console.error("Gemini API call for image analysis failed:", error);
        throw new Error("Failed to get ingredients from image.");
    }
}