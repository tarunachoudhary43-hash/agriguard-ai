// src/services/ai.js

export const getApiKey = () => localStorage.getItem('agriguard_api_key') || '';
export const setApiKey = (key) => localStorage.setItem('agriguard_api_key', key);
export const getModel = () => localStorage.getItem('agriguard_model') || 'Qwen/Qwen2.5-72B-Instruct';
export const setModel = (model) => localStorage.setItem('agriguard_model', model);

/**
 * Analyzes fruit quality, diseases, and ripeness using AI.
 */
export async function analyzeFruitQuality(imageBase64, description) {
  const apiKey = getApiKey();
  if (!apiKey) throw new new Error("API Key missing");

  // In a real application, you would send the imageBase64 and description
  // to your AI backend (e.g., Featherless.ai API) for analysis.
  // This is a mock response for demonstration.
  const lowerDescription = description.toLowerCase();
  let mockResult;

  if (lowerDescription.includes('mango')) {
    mockResult = {
      condition_name: "Raw Mango (Unripe)",
      severity: "Low",
      confidence: "95%",
      symptoms: ["Firm texture", "Green skin", "Slightly sour taste"],
      causes: ["Harvested early", "Natural growth stage"],
      treatment: {
        immediate: ["Store at room temperature to ripen"],
        organic: ["Place in a paper bag with an apple or banana to speed ripening"],
        chemical: ["N/A"]
      },
      prevention: ["N/A"],
      additional_notes: "Best for pickles or chutneys in this stage. Will ripen in 3-5 days at room temperature."
    };
  } else if (lowerDescription.includes('banana')) {
    mockResult = {
      condition_name: "Ripe Banana",
      severity: "None",
      confidence: "98%",
      symptoms: ["Yellow skin with brown spots", "Soft to touch", "Sweet aroma"],
      causes: ["Natural ripening process"],
      treatment: {
        immediate: ["Consume now or refrigerate to slow ripening"],
        organic: ["Use in smoothies or baking if overripe"],
        chemical: ["N/A"]
      },
      prevention: ["N/A"],
      additional_notes: "Peak sweetness and flavor. Great for a quick snack or dessert."
    };
  } else {
    // Default to a generic fruit or apple if no specific fruit is mentioned
    mockResult = {
      condition_name: "Slight Bruising (Apple)",
      severity: "Low",
      confidence: "90%",
      symptoms: ["Small brown spots", "Slightly soft to touch"],
      causes: ["Impact during handling or transport"],
      treatment: {
        immediate: ["Consume within 1-2 days", "Cut out bruised parts"],
        organic: ["Store separately to prevent spread", "Use in pies or sauces"],
        chemical: ["N/A"]
      },
      prevention: ["Handle with care", "Store in a cool, dry place"],
      additional_notes: "Still perfectly safe to eat. Bruising does not affect nutritional value significantly."
    };
  }

  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockResult);
    }, 2000);
  });

  /*
  // Example of a real API call (uncomment and adapt if needed)
  const prompt = `
    Analyze this fruit image and provide a detailed quality assessment in JSON format:
    {
      "condition_name": "Name of the fruit and its condition (e.g., Ripe Apple, Bruised Pear)",
      "severity": "Low/Medium/High/Critical",
      "confidence": "Percentage",
      "symptoms": ["List of physical observations like skin texture, color spots, or softness"],
      "causes": ["Possible reasons for the condition or ripeness stage"],
      "treatment": {
        "immediate": ["What to do now (e.g., wash, eat immediately, discard)"],
        "organic": ["Natural preservation or storage tips"],
        "chemical": ["Safety or washing recommendations"]
      },
      "prevention": ["How to store better next time"],
      "additional_notes": "Culinary suggestions or nutritional peak info"
    }
    Description: ${description}
  `;

  const response = await fetch('https://api.featherless.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: getModel(),
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: imageBase64 } }
          ]
        }
      ],
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) throw new Error('AI Analysis failed. Check your API key.');
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
  */
}

/**
 * Gets fruit recommendations based on environment and user input.
 */
export async function getFruitRecommendations(formData) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");

  // This is a mock response for demonstration. Replace with actual AI call.
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        recommendations: [
          { fruit_name: "Strawberries", emoji: "🍓", suitability_score: 92, expected_yield: "High", investment_level: "Medium", water_needs: "Moderate", growth_duration: "3-4 months", climate_resilience: "Good", tips: ["Ensure good drainage", "Protect from birds", "Harvest regularly"] },
          { fruit_name: "Blueberries", emoji: "🫐", suitability_score: 88, expected_yield: "Medium", investment_level: "High", water_needs: "High", growth_duration: "5-6 months", climate_resilience: "Moderate", tips: ["Requires acidic soil", "Mulch heavily", "Prune annually"] },
          { fruit_name: "Raspberries", emoji: " framboise", suitability_score: 85, expected_yield: "Medium", investment_level: "Medium", water_needs: "Moderate", growth_duration: "4-5 months", climate_resilience: "Good", tips: ["Provide trellis support", "Prune old canes", "Protect from pests"] }
        ],
        general_advice: "Consider local market demand and your specific microclimate for best results. Soil testing is highly recommended."
      });
    }, 2500);
  });
}

// You might also have streamChat here, if it's used in FarmChat.jsx
export async function* streamChat(messages) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");

  // Mock streaming response
  const mockResponse = "Hello! I am your AI Fruit Assistant. How can I help you with your fruits today? For example, I can give you tips on storage, ripeness, or recipes!";
  for (let i = 0; i < mockResponse.length; i++) {
    await new Promise(resolve => setTimeout(resolve, 20)); // Simulate typing delay
    yield mockResponse[i];
  }
}