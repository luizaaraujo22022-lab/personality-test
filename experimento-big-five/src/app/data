export type BigFiveTrait =
  | "abertura"
  | "conscienciosidade"
  | "extroversao"
  | "amabilidade"
  | "neuroticismo";

export interface BigFiveQuestion {
  id: number;
  trait: BigFiveTrait;
  text: string;
  reverse?: boolean;
}

export const BIG_FIVE_QUESTIONS: BigFiveQuestion[] = [
  { id: 1, trait: "abertura", text: "Eu gosto de explorar ideias abstratas e conceitos filosóficos." },
  { id: 2, trait: "abertura", text: "Eu prefiro rotinas previsíveis a experimentar coisas totalmente novas.", reverse: true },
  { id: 3, trait: "conscienciosidade", text: "Eu planejo minhas tarefas com antecedência e sigo cronogramas." },
  { id: 4, trait: "conscienciosidade", text: "Eu costumo deixar responsabilidades para a última hora.", reverse: true },
  { id: 5, trait: "extroversao", text: "Eu me sinto energizado ao interagir com muitas pessoas em eventos sociais." },
  { id: 6, trait: "extroversao", text: "Eu prefiro trabalhar sozinho e evitar ser o centro das atenções.", reverse: true },
  { id: 7, trait: "amabilidade", text: "Eu busco ajudar os outros mesmo quando não há benefício direto para mim." },
  { id: 8, trait: "amabilidade", text: "Eu priorizo meus próprios objetivos acima da harmonia do grupo.", reverse: true },
  { id: 9, trait: "neuroticismo", text: "Eu fico ansioso ou preocupado facilmente diante de imprevistos." },
  { id: 10, trait: "neuroticismo", text: "Eu mantenho a calma mesmo sob forte pressão ou críticas.", reverse: true },
];