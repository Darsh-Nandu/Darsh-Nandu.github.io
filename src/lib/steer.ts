/* Numbers of "Knowledge-Graph-Gated Defactualization" (Shrivastava et al., arXiv:2608.20393), from its Tables III, IV and V. */

/** Average reading ease (Flesch) of warm and formal replies, and the share of stored facts found word for word in the reply. */
export const LLAMAS: { name: string; warm: number; formal: number; facts: number }[] = [
  { name: "LLaMA-3.2-1B", warm: 46.67, formal: 41.34, facts: 0.012 },
  { name: "LLaMA-3.2-3B", warm: 38.06, formal: 31.18, facts: 0.016 },
  { name: "LLaMA-2-7B-base", warm: 37.4, formal: 46.26, facts: 0.016 },
  { name: "LLaMA-2-7B-chat", warm: 57.31, formal: 40.03, facts: 0.017 },
  { name: "LLaMA-3.1-8B", warm: 39.5, formal: 28.61, facts: 0.037 },
  { name: "LLaMA-2-13B-chat", warm: 54.73, formal: 33.17, facts: 0.023 },
];

/** Steering with the graph against steering alone, on the same 100 cases with LLaMA-2-7B-chat: both means and Cohen's d.
 *  Table III also has a row for recovered facts. It is left out on purpose: the paper's code never scored the replies without
 *  the graph on it (they are set to 0) and its p-value is a constant, so there is no measured comparison to show. */
export const ABLATION: { name: string; withGraph: string; alone: string; d: number; sure?: boolean }[] = [
  { name: "Reply length", withGraph: "53.62", alone: "59.59", d: -0.366, sure: true },
  { name: "Empathy", withGraph: "0.0052", alone: "0.0100", d: -0.33 },
  { name: "Reading ease", withGraph: "59.49", alone: "56.59", d: 0.247 },
  { name: "Reading difficulty", withGraph: "10.95", alone: "11.58", d: -0.226 },
  { name: "Overlap of the two styles", withGraph: "0.3292", alone: "0.3318", d: -0.027 },
  { name: "Formality", withGraph: "0.0303", alone: "0.0297", d: 0.022 },
  { name: "Variety of words", withGraph: "0.8605", alone: "0.8596", d: 0.017 },
  { name: "Difference between styles", withGraph: "0.0008", alone: "0.0008", d: -0.001 },
];
