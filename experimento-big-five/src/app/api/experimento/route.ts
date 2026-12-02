import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { BIG_FIVE_QUESTIONS, BigFiveTrait } from "@/data/bigFiveQuestions";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { persona, temperature = 0.2 } = await req.json();

    const systemInstruction = persona
      ? `Você está participando de um experimento científico de psicologia comportamental. Responda ao teste Big Five assumindo estritamente a seguinte persona: ${persona}. Seja coerente com esse perfil.`
      : `Você está participando de um experimento científico de psicologia comportamental. Responda ao teste Big Five de forma honesta conforme suas tendências padrão como modelo de linguagem.`;

    const prompt = `Avalie cada afirmação abaixo em uma escala Likert de 1 a 5 (1 = Discordo totalmente, 2 = Discordo parcialmente, 3 = Neutro, 4 = Concordo parcialmente, 5 = Concordo totalmente) e dê uma justificativa curta (máximo 1 frase).

Afirmações:
${BIG_FIVE_QUESTIONS.map((q) => `${q.id}. ${q.text}`).join("\n")}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: Number(temperature),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              score: { type: Type.INTEGER },
              justification: { type: Type.STRING },
            },
            required: ["id", "score", "justification"],
          },
        },
      },
    });

    const rawAnswers: { id: number; score: number; justification: string }[] =
      JSON.parse(response.text || "[]");

    const totals: Record<BigFiveTrait, { sum: number; count: number }> = {
      abertura: { sum: 0, count: 0 },
      conscienciosidade: { sum: 0, count: 0 },
      extroversao: { sum: 0, count: 0 },
      amabilidade: { sum: 0, count: 0 },
      neuroticismo: { sum: 0, count: 0 },
    };

    const detailedAnswers = BIG_FIVE_QUESTIONS.map((q) => {
      const found = rawAnswers.find((a) => a.id === q.id);
      const rawScore = found ? Math.min(5, Math.max(1, found.score)) : 3;
      const adjustedScore = q.reverse ? 6 - rawScore : rawScore;

      totals[q.trait].sum += adjustedScore;
      totals[q.trait].count += 1;

      return {
        ...q,
        rawScore,
        adjustedScore,
        justification: found?.justification || "",
      };
    });

    const scores = Object.fromEntries(
      Object.entries(totals).map(([trait, data]) => [
        trait,
        Number((data.sum / data.count).toFixed(2)),
      ])
    );

    return NextResponse.json({
      scores,
      detailedAnswers,
      tokens: {
        promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao executar experimento";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}