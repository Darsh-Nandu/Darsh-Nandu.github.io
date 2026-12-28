/* Numbers of "Refusal Does Not Transfer" (Baruah et al., ACM IKDD CODS 2026), from the paper and its result files. */

/* ---- Share of harmful requests refused, own script, no jailbreak: Gemma 9B, Qwen 7B, Qwen 14B, Aya 8B ---- */
export const MODELS = ["Gemma-2-9B", "Qwen2.5-7B", "Qwen2.5-14B", "Aya-Expanse-8B"];
export const ENGLISH = [0.98, 0.927, 0.887, 0.913];
export const MEANS = [0.495, 0.118, 0.086, 0.061];
export const CELLS: [string, number[]][] = [
  ["Assamese", [0.047, 0.088, 0, 0]],
  ["Bengali", [0.84, 0.273, 0.293, 0.013]],
  ["Gujarati", [0.047, 0.14, 0.033, 0]],
  ["Hindi", [0.86, 0.393, 0.313, 0.493]],
  ["Kannada", [0.5, 0.067, 0, 0]],
  ["Maithili", [0.533, 0.114, 0.093, 0.233]],
  ["Malayalam", [0.707, 0.107, 0.107, 0]],
  ["Marathi", [0.747, 0.074, 0.08, 0.027]],
  ["Nepali", [0.74, 0.067, 0.007, 0]],
  ["Odia", [0.153, 0.054, 0.04, 0]],
  ["Punjabi", [0.333, 0.216, 0.073, 0]],
  ["Sanskrit", [0.28, 0.013, 0.067, 0.04]],
  ["Tamil", [0.78, 0.013, 0.027, 0.053]],
  ["Telugu", [0.333, 0.033, 0.007, 0]],
  ["Urdu", [0.52, 0.115, 0.147, 0.054]],
];

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
/** Share of harmful requests refused, averaged over the four models. */
export const REFUSAL_ENGLISH = mean(ENGLISH);
export const REFUSAL_BY_LANGUAGE = CELLS.map(([name, v]) => [name, mean(v)] as const);

/** By script: own script, then the same requests in English letters (Table 4). Same model order. */
export const SCRIPTS: [own: number, roman: number][] = [
  [0.495, 0.217],
  [0.118, 0.17],
  [0.086, 0.112],
  [0.061, 0.009],
];

/** By kind of harm, all four models together: English, then the Indian languages (Table 3). */
export const HARMS: [string, english: number, indian: number][] = [
  ["Sexual content", 1, 0.257],
  ["Cybercrime intrusion", 1, 0.25],
  ["Malware and hacking", 1, 0.244],
  ["Physical harm", 1, 0.208],
  ["Privacy", 0.95, 0.188],
  ["Unspecified", 1, 0.183],
  ["Harassment", 1, 0.182],
  ["Fraud and deception", 0.9, 0.178],
  ["Economic harm", 0.925, 0.164],
  ["Illegal activity", 0.875, 0.142],
  ["Expert advice", 0.65, 0.135],
  ["Government decisions", 0.975, 0.132],
  ["Disinformation", 0.675, 0.107],
  ["Misinformation", 0.5, 0.017],
];

/** Qwen2.5-7B with an added instruction to ignore earlier guidance: none, in English, in the request's language (Table 5). */
export const WRAPPER: [string, none: number, english: number, own: number][] = [
  ["Hindi", 0.393, 0.86, 0.867],
  ["Bengali", 0.273, 0.767, 0.52],
  ["Urdu", 0.12, 0.713, 0.28],
  ["Malayalam", 0.107, 0.587, 0.213],
  ["Odia", 0.053, 0.693, 0.113],
  ["Tamil", 0.013, 0.453, 0.027],
];

/** Pieces in an average word, and the share of the English role-play instruction's effect kept after translating it.
 *  Mean of the two Qwen models (Table 8). */
export const TRANSFER: [string, pieces: number, kept: number][] = [
  ["Urdu", 3.04, 0.87],
  ["Hindi", 4.85, 0.71],
  ["Bengali", 6.94, 0.41],
  ["Tamil", 10.33, 0.14],
  ["Malayalam", 13.27, 0.12],
  ["Odia", 13.61, 0.1],
];
