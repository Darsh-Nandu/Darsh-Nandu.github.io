/* The numbers behind the pictures on the Projects page. All of them come from the
   projects' own repositories: saved outputs, recorded runs and READMEs. */

/** Blog Writing Agent: the recorded run of 26 December 2026, in seconds. "stop" is where it waits for you. */
export const RUN = [
  { name: "Plan the searches", s: 15.4, squares: 2 },
  { stop: "It waits here, so you can change the searches." },
  { name: "Read the sources", s: 31, squares: 3 },
  { name: "Write the outline", s: 144.6, squares: 14 },
  { stop: "It waits here, so you can change the outline." },
  { name: "Write four sections", s: 288.4, squares: 29 },
  { name: "Copy edit", s: 178.4, squares: 18 },
] as const;
/** Its outline: the part of each title before the colon. */
export const POST = { title: "Upgrade to Python 3.15", parts: ["Why Upgrade Now", "New Built-in Types", "Language Evolution", "Migration Path"] };

/** AI Failover: the order in which its example model "fast" tries the providers. */
export const PROVIDERS = ["Groq", "OpenAI", "Gemini", "Anthropic", "Ollama"];

/** MiniGPT: a sample after 2,000 steps on Tiny Shakespeare, with the small config (it looks back 128 letters). */
export const SAMPLE = "Which thert is to to the denamperects thie,\nIt with honour untraiship like your and to him.\nCit deather:\nOne, brous to too not he witneesent the in's";
export const LOOKBACK = 128;
/** LoRA: wrong answers for each digit on the 10,000 MNIST test images. */
export const DIGITS = {
  off: [31, 17, 46, 74, 29, 7, 36, 80, 25, 116],
  on: [412, 438, 633, 830, 671, 467, 68, 871, 727, 0],
};

/** Knowledge distillation: accuracy in percent for the mean and for each of the five test folds. */
export const FOLDS = [
  { name: "Average", teacher: 66.63, student: 64.13, twin: 58.31 },
  { name: "1", teacher: 67.81, student: 55, twin: 58.44 },
  { name: "2", teacher: 67.81, student: 66.87, twin: 58.75 },
  { name: "3", teacher: 65.62, student: 68.44, twin: 60.94 },
  { name: "4", teacher: 63.13, student: 59.69, twin: 54.69 },
  { name: "5", teacher: 68.75, student: 70.63, twin: 58.75 },
];

/** Corrective RAG: the two limits in its code. */
export const LIMITS = { good: 0.7, bad: 0.3 };

/** Neural Network Debugger: GPT-2 small read out after each of its 12 layers. */
export const LENS = {
  tokens: ["The", "E", "iff", "el", "Tower", "is", "in", "the", "city", "of"],
  guess: [
    ["\\n", "E", "iff", "el", "Tower", "not", "the", "same", "scape", "the"],
    ["the", "Z", "ness", "ter", "Tower", "not", "order", "same", "scape", "the"],
    ["the", "leg", "ness", "ter", "Tower", "now", "order", "same", "scape", "the"],
    ["the", "leg", "ness", "stra", "Tower", "also", "the", "same", "hall", "the"],
    ["the", "leg", "ness", "horn", "Tower", "also", "front", "same", "scape", "the"],
    ["the", "FP", "ler", "Tower", "Towers", "also", "the", "same", "scape", "the"],
    ["the", "FP", "ler", "Tower", "Tower", "also", "front", "midst", "scape", "East"],
    ["the", "FP", "ler", "Tower", "Tower", "located", "front", "midst", "centre", "Ing"],
    ["the", "TS", "ler", "Tower", "Tower", "located", "front", "midst", "centre", "Rome"],
    ["the", "FP", "el", "Tower", "tower", "located", "London", "midst", "centre", "London"],
    ["the", "nerg", "el", "Tower", "is", "located", "the", "midst", "'s", "Paris"],
    ["\\n", "-", "el", "Tower", "is", "a", "the", "middle", "centre", "Paris"],
  ],
  sure: [
    [0.025, 0.121, 0.79, 0.278, 0.998, 0.324, 0.415, 0.752, 0.545, 0.69],
    [0.047, 0.085, 0.348, 0.569, 0.984, 0.264, 0.687, 0.845, 0.606, 0.813],
    [0.026, 0.31, 0.704, 0.221, 0.918, 0.349, 0.637, 0.95, 0.585, 0.72],
    [0.026, 0.384, 0.504, 0.259, 0.625, 0.385, 0.28, 0.972, 0.276, 0.688],
    [0.026, 0.301, 0.212, 0.184, 0.736, 0.487, 0.378, 0.96, 0.414, 0.414],
    [0.026, 0.135, 0.261, 0.271, 0.73, 0.389, 0.394, 0.672, 0.298, 0.058],
    [0.025, 0.204, 0.543, 0.738, 0.372, 0.433, 0.398, 0.625, 0.187, 0.057],
    [0.025, 0.211, 0.703, 0.991, 0.236, 0.4, 0.463, 0.764, 0.241, 0.136],
    [0.025, 0.117, 0.446, 0.997, 0.146, 0.636, 0.193, 0.848, 0.397, 0.192],
    [0.025, 0.065, 0.815, 0.998, 0.253, 0.649, 0.135, 0.69, 0.644, 0.285],
    [0.026, 0.044, 0.903, 0.994, 0.166, 0.199, 0.19, 0.253, 0.356, 0.183],
    [0.014, 0.047, 0.996, 0.97, 0.094, 0.131, 0.24, 0.115, 0.185, 0.07],
  ],
};

/** DataQualityKit: its sample of 2,400 shop orders. One digit is 50 rows, from 0 (clean) to 9 (all wrong). */
export const FAULTS = [
  { column: "order_id", rows: 60, map: "000000000000000000000000000000000092000000000000", what: "The order counter was reset, so 60 numbers were given out twice." },
  { column: "ordered_at", rows: 0, map: "000000000000000000000000000000000000000000000000", what: "Nothing wrong here." },
  { column: "country", rows: 120, map: "112110111111111111111111111011111120211111111111", what: "Someone typed the country by hand: “germany” and “Germany” are the same place." },
  { column: "product", rows: 0, map: "000000000000000000000000000000000000000000000000", what: "Nothing wrong here." },
  { column: "quantity", rows: 48, map: "111111101100111110111101100111110101011100111100", what: "Returns were booked as orders of minus one." },
  { column: "unit_price", rows: 90, map: "000000000000000000000098000000000000000000000000", what: "One shop sent its prices in cents for a few days." },
  { column: "delivery_days", rows: 461, map: "000000999999999200000000000000000000000000000000", what: "Delivery tracking was down for three weeks, so 461 rows are empty." },
  { column: "payment", rows: 72, map: "011100101111111111101101011011101011111100011111", what: "A “?” stands where the payment method should be." },
];

/** ts-auth-jwt: what its three role routes answer, from src/routes/role.ts and its two checks. */
export type Who = "nobody" | "user" | "admin";
export const ROUTES: { path: string; for: string; says: string; lets: Who[] }[] = [
  { path: "/protected", for: "Anyone signed in", says: "You are authenticated", lets: ["user", "admin"] },
  { path: "/user", for: "Users", says: "Welcome, user!", lets: ["user"] },
  { path: "/admin", for: "Admins", says: "Welcome, admin!", lets: ["admin"] },
];
export const answer = (r: (typeof ROUTES)[number], who: Who) =>
  who === "nobody" ? { code: 401, text: "No token provided" } : r.lets.includes(who) ? { code: 200, text: r.says } : { code: 403, text: "Forbidden: Insufficient permissions" };
