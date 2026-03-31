import fs from 'node:fs';
import http from 'node:http';
import { URL } from 'node:url';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const MODEL_PATH = new URL('./model.json', import.meta.url);

let trainedModel = null;
try {
  trainedModel = JSON.parse(fs.readFileSync(MODEL_PATH, 'utf8'));
  console.log('Loaded model from', MODEL_PATH.pathname);
} catch (error) {
  console.warn('No trained model found. Using heuristic scoring.');
}

const FUNCTION_WORDS = [
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'than', 'that', 'this', 'these', 'those',
  'to', 'of', 'in', 'on', 'for', 'with', 'as', 'by', 'from', 'at', 'into', 'over', 'under',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'it', 'its', 'their', 'they', 'them',
  'we', 'our', 'you', 'your', 'i', 'my', 'me', 'he', 'she', 'his', 'her',
  'not', 'no', 'nor', 'can', 'could', 'will', 'would', 'should', 'may', 'might', 'must'
];

const TRANSITIONS = [
  'however', 'therefore', 'thus', 'moreover', 'furthermore', 'additionally', 'consequently',
  'nevertheless', 'meanwhile', 'instead', 'otherwise', 'similarly', 'likewise', 'overall',
  'in', 'summary', 'first', 'second', 'finally', 'next', 'then'
];

const IDF_WEIGHTS = Object.fromEntries(
  FUNCTION_WORDS.map((word) => [word, word.length <= 3 ? 0.6 : 1.2])
);

const AI_STYLE_VECTOR = Object.fromEntries(
  FUNCTION_WORDS.map((word) => {
    const base = word.length <= 3 ? 0.035 : 0.018;
    const boost = ['therefore', 'thus', 'moreover', 'additionally', 'however'].includes(word) ? 0.01 : 0;
    return [word, base + boost];
  })
);

const HUMAN_STYLE_VECTOR = Object.fromEntries(
  FUNCTION_WORDS.map((word) => {
    const base = word.length <= 3 ? 0.028 : 0.015;
    const boost = ['i', 'my', 'we', 'our', 'you', 'your'].includes(word) ? 0.008 : 0;
    return [word, base + boost];
  })
);

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function mean(values) {
  if (values.length === 0) return 0;
  const total = values.reduce((sum, val) => sum + val, 0);
  return total / values.length;
}

function stddev(values) {
  if (values.length === 0) return 0;
  const avg = mean(values);
  const variance = mean(values.map((val) => (val - avg) ** 2));
  return Math.sqrt(variance);
}

function tokenizeWords(text) {
  return text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? [];
}

function splitSentences(text) {
  return text
    .split(/[.!?]+/g)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function countMatches(text, regex) {
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

function toPercent(value) {
  return Math.round(value * 100);
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const key of Object.keys(a)) {
    const av = a[key] ?? 0;
    const bv = b[key] ?? 0;
    dot += av * bv;
    magA += av * av;
    magB += bv * bv;
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function buildStyleVector(words) {
  const counts = new Map();
  for (const word of words) {
    const lower = word.toLowerCase();
    if (FUNCTION_WORDS.includes(lower)) {
      counts.set(lower, (counts.get(lower) ?? 0) + 1);
    }
  }

  const total = words.length || 1;
  const vector = {};

  for (const word of FUNCTION_WORDS) {
    const tf = (counts.get(word) ?? 0) / total;
    const idf = IDF_WEIGHTS[word] ?? 1;
    vector[word] = tf * idf;
  }

  return vector;
}

function sigmoid(value) {
  return 1 / (1 + Math.exp(-value));
}

function tokenizeForTfidf(text) {
  return text.toLowerCase().match(/[A-Za-z0-9_]{2,}/g) ?? [];
}

function predictAiProbability(text) {
  if (!trainedModel || trainedModel.type !== 'tfidf_logreg') {
    return null;
  }

  const tokens = tokenizeForTfidf(text);
  if (tokens.length === 0) return 0.5;

  const vocab = trainedModel.vocab;
  const idf = trainedModel.idf;
  const coef = trainedModel.coef;
  const intercept = trainedModel.intercept;

  const counts = new Map();

  for (let i = 0; i < tokens.length; i += 1) {
    const unigram = tokens[i];
    counts.set(unigram, (counts.get(unigram) ?? 0) + 1);
    if (i < tokens.length - 1) {
      const bigram = `${unigram} ${tokens[i + 1]}`;
      counts.set(bigram, (counts.get(bigram) ?? 0) + 1);
    }
  }

  let norm = 0;
  const features = [];

  for (const [term, count] of counts.entries()) {
    const index = vocab[term];
    if (index === undefined) continue;
    const value = count * idf[index];
    features.push([index, value]);
    norm += value * value;
  }

  if (norm === 0) return 0.5;
  const invNorm = 1 / Math.sqrt(norm);

  let score = intercept;
  for (const [index, value] of features) {
    score += (value * invNorm) * coef[index];
  }

  return sigmoid(score);
}

function analyzeText(text, baselineCount = 0) {
  const raw = text.trim();
  const words = tokenizeWords(raw);
  const sentences = splitSentences(raw);

  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const uniqueWords = new Set(words.map((word) => word.toLowerCase())).size;
  const ttr = wordCount > 0 ? uniqueWords / wordCount : 0;

  const sentenceLengths = sentences.map((sentence) => tokenizeWords(sentence).length).filter(Boolean);
  const avgSentenceLength = mean(sentenceLengths);
  const sentenceStd = stddev(sentenceLengths);

  const punctuationCount = countMatches(raw, /[,:;()\-]/g);
  const transitionCount = countMatches(raw.toLowerCase(), new RegExp(`\\b(${TRANSITIONS.join('|')})\\b`, 'g'));
  const passiveCount = countMatches(raw.toLowerCase(), /\\b(am|is|are|was|were|be|been|being)\\b\\s+\\w+(ed|en)\\b/g);
  const activeVerbCount = countMatches(raw.toLowerCase(), /\\b\\w+(ing|ed|s)\\b/g);

  const starterWords = sentences
    .map((sentence) => tokenizeWords(sentence)[0]?.toLowerCase())
    .filter(Boolean);
  const starterDiversity = starterWords.length > 0
    ? new Set(starterWords).size / starterWords.length
    : 0;

  const variabilityScore = clamp(toPercent(avgSentenceLength === 0 ? 0 : sentenceStd / avgSentenceLength), 10, 95);
  const punctuationScore = clamp(toPercent(wordCount === 0 ? 0 : punctuationCount / wordCount * 2), 15, 95);
  const passiveScore = clamp(toPercent(activeVerbCount === 0 ? 0 : passiveCount / activeVerbCount * 1.5), 15, 95);
  const richnessScore = clamp(toPercent(ttr), 15, 95);
  const transitionScore = clamp(toPercent(wordCount === 0 ? 0 : transitionCount / wordCount * 3), 10, 95);
  const starterScore = clamp(toPercent(starterDiversity), 10, 95);

  const styleVector = buildStyleVector(words);
  const aiSimilarity = cosineSimilarity(styleVector, AI_STYLE_VECTOR);
  const humanSimilarity = cosineSimilarity(styleVector, HUMAN_STYLE_VECTOR);
  const heuristicMatch = clamp(Math.round((aiSimilarity - humanSimilarity + 0.5) * 100), 5, 95);

  const modelProb = predictAiProbability(raw);
  const aiMatch = modelProb === null ? heuristicMatch : clamp(Math.round(modelProb * 100), 1, 99);

  const confidence = clamp(wordCount / 900, 0.2, 1);
  const confidenceLabel = confidence >= 0.75 ? 'High' : confidence >= 0.45 ? 'Medium' : 'Low';

  const overallAnalysis = aiMatch >= 70
    ? 'Strong alignment with known AI generation patterns. Sentence structure and transition usage are consistent with model outputs.'
    : aiMatch >= 40
      ? 'Mixed stylometric signals. Some markers match AI patterns, while vocabulary and punctuation vary more like human writing.'
      : 'Stylometric markers align more closely with human-authored writing. AI pattern alignment is limited.';

  return {
    id: `analysis_${Date.now()}`,
    createdAt: new Date().toISOString(),
    input: {
      characters: raw.length,
      words: wordCount,
      sentences: sentenceCount
    },
    score: {
      value: aiMatch,
      label: 'AI Pattern Match',
      confidence: confidenceLabel,
      confidenceScore: Math.round(confidence * 100),
      description: trainedModel ? 'Model-backed AI likelihood score' : 'Heuristic AI likelihood score'
    },
    markers: [
      {
        key: 'sentence_variability',
        label: 'Sentence Length Variability',
        description: variabilityScore >= 60 ? 'Matches ChatGPT pattern' : 'Human-like variation',
        value: variabilityScore,
        color: '#8b5cf6'
      },
      {
        key: 'punctuation_signature',
        label: 'Punctuation Signature (commas, semicolons)',
        description: punctuationScore >= 60 ? 'Average Human' : 'Low punctuation density',
        value: punctuationScore,
        color: '#10b981'
      },
      {
        key: 'voice_ratio',
        label: 'Active vs. Passive Voice Ratio',
        description: passiveScore >= 60 ? 'Slightly AI-skewed' : 'Mostly active voice',
        value: passiveScore,
        color: '#f59e0b'
      },
      {
        key: 'vocab_richness',
        label: 'Vocabulary Richness (Type-Token Ratio)',
        description: richnessScore >= 70 ? 'High human pattern' : 'Limited lexical variety',
        value: richnessScore,
        color: '#14b8a6'
      },
      {
        key: 'transition_frequency',
        label: 'Transition Word Frequency',
        description: transitionScore >= 60 ? 'Typical AI overuse detected' : 'Natural transition usage',
        value: transitionScore,
        color: '#ef4444'
      },
      {
        key: 'starter_diversity',
        label: 'Sentence Starter Diversity',
        description: starterScore >= 60 ? 'Balanced starts' : 'Below human average',
        value: starterScore,
        color: '#f59e0b'
      }
    ],
    baseline: {
      count: baselineCount
    },
    overallAnalysis
  };
}

function extractTextFromPdf(buffer) {
  const raw = buffer.toString('latin1');
  const matches = raw.match(/\(([^()]|\\\(|\\\))*\)/g) ?? [];
  const cleaned = matches
    .map((chunk) =>
      chunk
        .slice(1, -1)
        .replace(/\\n/g, ' ')
        .replace(/\\r/g, ' ')
        .replace(/\\t/g, ' ')
        .replace(/\\\(/g, '(')
        .replace(/\\\)/g, ')')
        .replace(/\\\\/g, '\\')
    )
    .join(' ');
  return cleaned.replace(/\s+/g, ' ').trim();
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function parseJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 25_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url ?? '/', `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && requestUrl.pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', time: new Date().toISOString() });
    return;
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/analyze') {
    try {
      const body = await parseJson(req);
      const text = typeof body.text === 'string' ? body.text : '';
      const baselineCount = Number.isFinite(body.baselineCount) ? body.baselineCount : 0;

      if (!text || text.trim().length < 40) {
        sendJson(res, 400, { error: 'Text is required (minimum 40 characters).' });
        return;
      }

      const result = analyzeText(text, baselineCount);
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 400, { error: error.message ?? 'Invalid JSON payload.' });
    }
    return;
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/analyze-file') {
    try {
      const body = await parseJson(req);
      const fileName = typeof body.fileName === 'string' ? body.fileName : 'upload';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType : '';
      const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';

      if (!dataBase64) {
        sendJson(res, 400, { error: 'File data is required.' });
        return;
      }

      const buffer = Buffer.from(dataBase64, 'base64');
      let extractedText = '';

      if (mimeType === 'text/plain' || fileName.toLowerCase().endsWith('.txt')) {
        extractedText = buffer.toString('utf8');
      } else if (mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
        extractedText = extractTextFromPdf(buffer);
      } else {
        sendJson(res, 400, { error: 'Unsupported file type. Please upload a PDF or TXT file.' });
        return;
      }

      if (!extractedText || extractedText.trim().length < 40) {
        sendJson(res, 400, { error: 'Extracted text is too short for analysis.' });
        return;
      }

      const result = analyzeText(extractedText);
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 400, { error: error.message ?? 'Invalid JSON payload.' });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found.' });
});

server.listen(PORT, () => {
  console.log(`Stylometry API running on http://localhost:${PORT}`);
});
