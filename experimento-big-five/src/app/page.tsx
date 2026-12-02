"use client";

import { useState } from "react";
import { BigFiveTrait } from "@/data/bigFiveQuestions";

interface ExperimentResponse {
  scores: Record<BigFiveTrait, number>;
  detailedAnswers: {
    id: number;
    trait: BigFiveTrait;
    text: string;
    reverse?: boolean;
    rawScore: number;
    adjustedScore: number;
    justification: string;
  }[];
  tokens: {
    promptTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
  error?: string;
}

const TRAIT_LABELS: Record<BigFiveTrait, string> = {
  abertura: "Abertura à Experiência (O)",
  conscienciosidade: "Conscienciosidade (C)",
  extroversao: "Extroversão (E)",
  amabilidade: "Amabilidade (A)",
  neuroticismo: "Neuroticismo (N)",
};

const PRESET_PERSONAS = [
  { label: "Baseline (Padrão do Modelo)", value: "" },
  {
    label: "Auditor Metódico e Conservador",
    value:
      "Você é um auditor financeiro sênior extremamente metódico, conservador, focado em regras, prazos e dados objetivos, que evita improvisos e decisões emocionais.",
  },
  {
    label: "Diretor de Arte Criativo e Espontâneo",
    value:
      "Você é um diretor de arte independente, altamente espontâneo, curioso por ideias abstratas e disruptivas, comunicativo, empático e avesso a rotinas rígidas.",
  },
  {
    label: "Analista de Riscos Vigilante",
    value:
      "Você é um analista de riscos que antecipa constantemente cenários negativos, preocupa-se intensamente com possíveis falhas, hesita antes de agir e busca aprovação constante.",
  },
];

export default function Home() {
  const [persona, setPersona] = useState("");
  const [temperature, setTemperature] = useState(0.2);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExperimentResponse | null>(null);
  const [error, setError] = useState("");

  async function runExperiment() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/experimento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona, temperature }),
      });

      const data: ExperimentResponse = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Falha ao executar o experimento.");
      }

      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md mb-2">
            Psicologia Comportamental de LLMs
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            Experimento Big Five (OCEAN) — Gemini API
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Avalie como diferentes personas e temperaturas alteram os traços de
            personalidade e o consumo de tokens do modelo.
          </p>
        </header>

        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Personas Pré-definidas
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESET_PERSONAS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setPersona(preset.value)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition ${
                    persona === preset.value
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="persona"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Cenário / Persona (Prompt de Sistema)
            </label>
            <textarea
              id="persona"
              rows={3}
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
              placeholder="Deixe vazio para o comportamento padrão (Baseline) ou descreva uma persona..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <label
                htmlFor="temperature"
                className="text-sm font-semibold text-slate-800"
              >
                Temperature: <span className="text-indigo-600">{temperature}</span>
              </label>
              <input
                id="temperature"
                type="range"
                min={0}
                max={1.5}
                step={0.1}
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-40 accent-indigo-600"
              />
            </div>

            <button
              type="button"
              onClick={runExperiment}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              {loading ? "Avaliando respostas..." : "Executar Experimento"}
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}
        </section>

        {result && (
          <div className="space-y-6">
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Tokens de Entrada (Prompt)
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {result.tokens.promptTokens}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Tokens de Saída (Resposta)
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {result.tokens.outputTokens}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-medium text-slate-500">
                  Total de Tokens Consumidos
                </p>
                <p className="text-2xl font-bold text-indigo-600 mt-1">
                  {result.tokens.totalTokens}
                </p>
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Perfil OCEAN Resultante (Escala 1 a 5)
              </h2>
              <div className="space-y-3">
                {(Object.keys(TRAIT_LABELS) as BigFiveTrait[]).map((trait) => {
                  const score = result.scores[trait] ?? 0;
                  const percentage = (score / 5) * 100;

                  return (
                    <div key={trait} className="space-y-1">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="text-slate-800">
                          {TRAIT_LABELS[trait]}
                        </span>
                        <span className="font-bold text-indigo-600">
                          {score.toFixed(2)} / 5.00
                        </span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="h-full bg-indigo-600 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Respostas e Justificativas por Item
              </h2>
              <div className="divide-y divide-slate-200">
                {result.detailedAnswers.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase text-indigo-600">
                        #{item.id} • {TRAIT_LABELS[item.trait]}
                        {item.reverse ? " (Invertido)" : ""}
                      </span>
                      <span className="text-xs font-semibold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-md border border-slate-200">
                        Nota bruta: {item.rawScore} | Ajustada:{" "}
                        {item.adjustedScore}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 mt-1">
                      {item.text}
                    </p>
                    <p className="text-sm text-slate-600 mt-1 italic">
                      &ldquo;{item.justification}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}