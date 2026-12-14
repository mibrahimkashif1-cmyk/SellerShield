// Shared Vector Store, Database & Telemetry State for Vercel Serverless Functions
const crypto = require('crypto');

// Deterministic lightweight embedding generator (16-dim normalized vector for cosine similarity)
function generateEmbedding(text) {
  const vec = new Array(16).fill(0);
  const tokens = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    const hash = crypto.createHash('sha256').update(token).digest();
    for (let i = 0; i < 16; i++) {
      vec[i] += (hash[i] - 128) / 128;
    }
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map(v => Number((v / norm).toFixed(4)));
}

function cosineSimilarity(a, b) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return Math.max(0, Math.min(1, Number(((dot + 1) / 2).toFixed(4))));
}

const POLICY_DOCS = [
  {
    id: 'POL-101',
    category: 'Shipping & Freight Forwarders',
    title: 'Freight Forwarder & Third-Party Redirect Liability Exclusion',
    content: 'Under Seller Protection Section 4.2, once a package is delivered with carrier weight verification to a buyer-designated freight forwarder, seller liability for subsequent loss or empty-box claims terminates.'
  },
  {
    id: 'POL-102',
    category: 'High-Value Order Verification',
    title: 'Signature Confirmation Threshold ($750+)',
    content: 'Orders exceeding $750.00 require signature confirmation upon delivery. Signed carrier proof overrides Item Not Received (INR) chargebacks automatically.'
  },
  {
    id: 'POL-103',
    category: 'Account & Velocity Risk',
    title: 'New Account High-Ticket Anomaly Protocol',
    content: 'Accounts younger than 7 days placing orders above $500 with mismatched billing/shipping countries trigger mandatory hold and identity verification before fulfillment.'
  },
  {
    id: 'POL-104',
    category: 'Standard Returns & Exchanges',
    title: 'Verified Repeat Buyer Exchange Policy',
    content: 'Repeat buyers in good standing (>180 days tenure, zero prior disputes) qualify for instant size/variant exchange approval without manual hold.'
  }
].map(doc => ({
  ...doc,
  embedding: generateEmbedding(`${doc.title} ${doc.category} ${doc.content}`)
}));

// Global state persisted across warm Vercel invocations
if (!global.__SELLERSHIELD_DB__) {
  global.__SELLERSHIELD_DB__ = {
    orders: [
      {
        order_id: 'ORD-88310-UK',
        amount: 620.00,
        risk_score: 82,
        decision: 'CONTEST CHARGEBACK (POL-101)',
        created_at: new Date(Date.now() - 86400000).toISOString()
      },
      {
        order_id: 'ORD-77104-US',
        amount: 94.00,
        risk_score: 14,
        decision: 'AUTO-APPROVE EXCHANGE (POL-104)',
        created_at: new Date(Date.now() - 43200000).toISOString()
      }
    ],
    traces: [
      {
        trace_id: 'tr_init_9081a',
        order_id: 'ORD-88310-UK',
        total_latency_ms: 312,
        steps: [
          { step: '1_INGEST_AND_VALIDATE', detail: 'Parsed order telemetry & buyer velocity features', duration_ms: 14 },
          { step: '2_VECTOR_EMBEDDING', detail: 'Generated 16-dim semantic vector for claim text', duration_ms: 28 },
          { step: '3_RAG_RETRIEVAL', detail: 'Matched POL-101 (cosine similarity: 0.914)', duration_ms: 42 },
          { step: '4_AGENT_SYNTHESIS', detail: 'Computed risk score 82/100 and drafted chargeback rebuttal', duration_ms: 228 }
        ]
      }
    ]
  };
}

module.exports = {
  generateEmbedding,
  cosineSimilarity,
  POLICY_DOCS,
  db: global.__SELLERSHIELD_DB__
};
