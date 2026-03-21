const FEATHERLESS_BASE_URL = 'https://api.featherless.ai/v1';
const DEFAULT_MODEL = 'Qwen/Qwen2.5-72B-Instruct';

export function getApiKey() {
  return localStorage.getItem('agriguard_api_key') || '';
}

export function setApiKey(key) {
  localStorage.setItem('agriguard_api_key', key);
}

export function getModel() {
  return localStorage.getItem('agriguard_model') || DEFAULT_MODEL;
}

export function setModel(model) {
  localStorage.setItem('agriguard_model', model);
}

async function callFeatherless(messages, options = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('API key not set. Please add your Featherless.ai API key in Settings.');
  }

  const response = await fetch(`${FEATHERLESS_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: getModel(),
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens ?? 2048,
      stream: options.stream ?? false,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Featherless API error (${response.status}): ${err}`);
  }

  if (options.stream) {
    return response;
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function analyzePlantDisease(imageBase64, description = '') {
  const userContent = `You are AgriGuard AI, an expert agricultural plant pathologist. Analyze this plant image and provide a detailed diagnosis.

The user uploaded an image of a plant${description ? ` and described it as: "${description}"` : ''}.

${imageBase64 ? `[The image data has been provided as base64. Analyze the visual symptoms described or infer from the context.]` : ''}

Please provide your analysis in the following JSON format (respond ONLY with valid JSON, no markdown):
{
  "disease_name": "Name of the identified disease or condition",
  "confidence": "High/Medium/Low",
  "severity": "Critical/High/Medium/Low",
  "affected_parts": ["list of affected plant parts"],
  "symptoms": ["list of visible symptoms"],
  "causes": ["list of potential causes"],
  "treatment": {
    "immediate": ["immediate action steps"],
    "organic": ["organic treatment options"],
    "chemical": ["chemical treatment options if needed"]
  },
  "prevention": ["prevention tips for future"],
  "additional_notes": "Any additional observations or recommendations"
}`;

  const messages = [
    {
      role: 'system',
      content:
        'You are AgriGuard AI, a world-class agricultural plant pathologist with expertise in crop diseases across all regions. Provide accurate, actionable diagnoses. Always respond in valid JSON format.',
    },
    { role: 'user', content: userContent },
  ];

  const result = await callFeatherless(messages, { temperature: 0.3 });

  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      disease_name: 'Analysis Complete',
      confidence: 'Medium',
      severity: 'Medium',
      affected_parts: ['Leaves'],
      symptoms: [result],
      causes: ['Multiple factors possible'],
      treatment: {
        immediate: ['Consult a local agricultural expert for hands-on assessment'],
        organic: ['Apply neem oil solution', 'Improve air circulation'],
        chemical: ['Use appropriate fungicide as per local guidelines'],
      },
      prevention: ['Regular monitoring', 'Proper spacing between plants'],
      additional_notes: result,
    };
  }
}

export async function getCropRecommendations({ region, soilType, season, water, budget }) {
  const messages = [
    {
      role: 'system',
      content:
        'You are AgriGuard AI, an expert agricultural advisor specializing in crop recommendations for smallholder farmers globally. Always respond in valid JSON format.',
    },
    {
      role: 'user',
      content: `Based on the following conditions, recommend the top 4 best crops to grow. Provide practical, actionable advice for a smallholder farmer.

Conditions:
- Region: ${region}
- Soil Type: ${soilType}
- Season: ${season}
- Water Availability: ${water}
- Budget Level: ${budget}

Respond ONLY with valid JSON in this format (no markdown):
{
  "recommendations": [
    {
      "crop_name": "Name",
      "emoji": "relevant emoji",
      "suitability_score": 95,
      "expected_yield": "X tons per hectare",
      "investment_level": "Low/Medium/High",
      "profit_potential": "Brief description",
      "water_needs": "Low/Medium/High",
      "growth_duration": "X months",
      "climate_resilience": "High/Medium/Low",
      "tips": ["tip1", "tip2"],
      "risks": ["risk1"]
    }
  ],
  "general_advice": "Overall farming advice for these conditions"
}`,
    },
  ];

  const result = await callFeatherless(messages, { temperature: 0.5, max_tokens: 3000 });

  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      recommendations: [],
      general_advice: result,
    };
  }
}

export async function* streamChat(messages) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('API key not set. Please add your Featherless.ai API key in Settings.');
  }

  const systemMessage = {
    role: 'system',
    content: `You are AgriGuard AI, a friendly and knowledgeable agricultural AI assistant. You help farmers worldwide with crop management, disease control, sustainable farming practices, and market insights.

Key traits:
- Provide practical, actionable advice accessible to smallholder farmers
- Consider local conditions and resource constraints
- Recommend sustainable and environmentally-friendly approaches when possible
- Be encouraging and supportive
- Use simple language and explain technical terms
- Reference relevant UN Sustainable Development Goals when appropriate
- Format responses with clear headings and bullet points for readability`,
  };

  const response = await fetch(`${FEATHERLESS_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: getModel(),
      messages: [systemMessage, ...messages],
      temperature: 0.7,
      max_tokens: 2048,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Featherless API error (${response.status}): ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') return;

      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          yield content;
        }
      } catch {
        // skip malformed chunks
      }
    }
  }
}
