// Shared by offline training and browser inference so feature extraction cannot drift.
const stopWords = new Set('a an the i me my you your he his she her it its is are was were do does did can could would please to of for with and or in on at be tell about'.split(' '));
export function intentFeatures(input: string): string[] {
  const words = input.normalize('NFKC').toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  const content = words.filter(word => !stopWords.has(word));
  const features = content.map(word => `w:${word}`);
  for (let index = 1; index < words.length; index++) features.push(`b:${words[index - 1]} ${words[index]}`);
  for (const word of content) if (word.length >= 4) {
    const bounded = `^${word}$`;
    for (let index = 0; index < bounded.length - 2; index++) features.push(`c:${bounded.slice(index, index + 3)}`);
  }
  return [...new Set(features)];
}
