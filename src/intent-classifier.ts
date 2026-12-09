import { intentFeatures } from './intent-features.ts';
import { intentModel } from './intent-model.ts';

export function classifyIntent(input: string): { intent: string | null; score: number; margin: number; rejected?: boolean } {
  if (!input || input.length > 500) return { intent: null, score: 0, margin: 0 };
  const idf: Record<string, number> = intentModel.idf;
  const features = intentFeatures(input);
  const known = features.filter(feature => idf[feature] !== undefined);
  if (known.length === 0 || known.length / Math.max(1, features.length) < .4) return { intent: null, score: 0, margin: 0 };
  const norm = Math.hypot(...known.map(feature => idf[feature]));
  const scores = Object.entries(intentModel.centroids).map(([intent, raw]) => {
    const centroid: Record<string, number> = raw;
    return { intent, score: known.reduce((sum, feature) => sum + idf[feature] * (centroid[feature] || 0), 0) / norm };
  }).sort((a, b) => b.score - a.score);
  const top = scores[0];
  const margin = top.score - scores[1].score;
  // Cosine similarity is a retrieval score, not a calibrated probability.
  return { intent: top.score >= .18 && margin >= .035 && top.intent !== 'unsupported' ? top.intent : null, score: top.score, margin, rejected: top.intent === 'unsupported' };
}
