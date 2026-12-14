const assert = require('assert');
const { generateEmbedding, cosineSimilarity, POLICY_DOCS } = require('../api/_store');

console.log('Running SellerShield AI Unit & RAG Pipeline Tests...');

// Test 1: Embedding determinism and normalization
const v1 = generateEmbedding('freight forwarder signature');
const v2 = generateEmbedding('freight forwarder signature');
assert.deepStrictEqual(v1, v2, 'Embeddings must be deterministic');
assert.strictEqual(v1.length, 16, 'Embedding dimension must be 16');

// Test 2: Semantic similarity retrieval
const queryVec = generateEmbedding('freight forwarder empty box delivery');
const ranked = POLICY_DOCS.map(d => ({
  id: d.id,
  sim: cosineSimilarity(queryVec, d.embedding)
})).sort((a, b) => b.sim - a.sim);

assert.strictEqual(ranked[0].id, 'POL-101', 'Top retrieved policy should be POL-101');
console.log('All tests passed successfully! Top RAG match:', ranked[0]);
