const { generateEmbedding, cosineSimilarity, POLICY_DOCS } = require('./_store');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const query = req.query.q || 'seller protection policy';
  const qVec = generateEmbedding(query);

  const results = POLICY_DOCS.map(doc => ({
    id: doc.id,
    category: doc.category,
    title: doc.title,
    content: doc.content,
    similarity: cosineSimilarity(qVec, doc.embedding),
    embedding_preview: doc.embedding.slice(0, 6)
  })).sort((a, b) => b.similarity - a.similarity);

  return res.status(200).json({ query, results });
};
