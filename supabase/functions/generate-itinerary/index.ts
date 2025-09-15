const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey, x-client-info",
};

// --- Interfaces (No changes needed here) ---
interface RequestBody {
  tripId: string;
  destination: string;
  duration: number;
  interests: string[];
  budget: string;
}

interface GeminiResponse {
  candidates: Array<{ content: { parts: Array<{ text: string }> } }>;
}

interface ItineraryDay {
  day: number;
  title: string;
  activities: Array<{
    time: string;
    activity: string;
    description: string;
    location?: string;
    cost?: string;
    tips?: string;
  }>;
}

interface ItineraryResponse {
  destination: string;
  duration: number;
  budget: string;
  overview: string;
  bestTimeToVisit: string;
  days: ItineraryDay[];
  tips: {
    transportation: string[];
    accommodation: string[];
    general: string[];
  };
}

// --- Main Server Logic ---
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const requestData: RequestBody = await req.json();
    const { tripId, destination, duration, interests, budget } = requestData;

    if (!tripId || !destination || !duration || !interests || !budget) {
      return new Response(JSON.stringify({ success: false, error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiApiKey) {
      throw new Error("AI service configuration error: GEMINI_API_KEY not found.");
    }

    console.log('Generating itinerary with Gemini...');
    const itineraryJson = await generateItineraryWithGemini(
      destination,
      duration,
      interests,
      budget,
      geminiApiKey
    );

    // **NEW STEP: Format the JSON object into a readable string**
    const formattedItineraryText = formatItineraryForDisplay(itineraryJson);

    console.log('Generated and formatted itinerary successfully.');

    // **UPDATED RESPONSE: Send the formatted text**
    return new Response(
      JSON.stringify({ 
        success: true, 
        // We still send a JSON payload, but the main content is the formatted string
        itinerary: formattedItineraryText 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json", // Keeping as JSON to maintain a consistent success/itinerary structure
          ...corsHeaders,
        },
      }
    );

  } catch (error) {
    console.error('Error in main server function:', error);
    return new Response(JSON.stringify({ success: false, error: error.message || "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});

// --- Gemini Itinerary Generation (Returns a structured object) ---
async function generateItineraryWithGemini(
  destination: string,
  duration: number,
  interests: string[],
  budget: string,
  apiKey: string
): Promise<ItineraryResponse> {
  const budgetDescription = getBudgetDescription(budget);
  const interestsText = interests.join(', ');

  const prompt = `
You are an expert travel planner with access to up-to-date information. Create a highly detailed, practical, and inspiring ${duration}-day itinerary for a trip to ${destination}.

The traveler's details are:
- Budget: ${budgetDescription}
- Interests: ${interestsText}

**CRITICAL INSTRUCTIONS:**
1.  **CURRENCY:** All cost estimates MUST be in Indian Rupees (INR, ₹).
2.  **RESPONSE FORMAT:** Respond ONLY with a single, valid JSON object. Do not include any other text, markdown, or explanations.
3.  **REALISM:** Provide specific, real-world examples for hotels and restaurants. Leverage your knowledge to provide realistic price estimates.
4.  **BEST TIME TO VISIT:** Include a section explaining the best time to visit ${destination}, considering weather, crowds, and local events.

**JSON Structure Specification:**
{
  "destination": "${destination}",
  "duration": ${duration},
  "budget": "${budget}",
  "overview": "A brief, engaging overview of the trip (2-3 sentences).",
  "bestTimeToVisit": "Detailed explanation of the best months to visit and why.",
  "days": [
    {
      "day": 1,
      "title": "A creative title for the day's theme",
      "activities": [
        {
          "time": "e.g., 9:00 AM",
          "activity": "Specific activity name (e.g., 'Visit the Government Botanical Garden')",
          "description": "A detailed, helpful description of the activity.",
          "location": "Specific location, address, or area.",
          "cost": "Estimated cost in INR (e.g., '₹100 per person' or 'Free')",
          "tips": "A practical tip for this specific activity."
        }
      ]
    }
  ],
  "tips": {
    "transportation": [
      "Provide practical transportation tips for getting around ${destination}."
    ],
    "accommodation": [
      "Suggest 2-3 specific, real hotel examples that fit the ${budgetDescription} budget, including an estimated price range in INR per night (e.g., 'Hotel Example - approx. ₹3000-₹4000/night')."
    ],
    "general": [
      "Provide essential general travel tips for ${destination}."
    ]
  }
}
`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      })
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Gemini API Error Response:', errorBody);
    throw new Error(`Gemini API request failed with status ${response.status}`);
  }

  const data: GeminiResponse = await response.json();
  if (!data.candidates?.length) {
    throw new Error('Invalid or empty response from Gemini API');
  }
  return JSON.parse(data.candidates[0].content.parts[0].text);
}


// **NEW FUNCTION: To format the JSON object into a readable string**
function formatItineraryForDisplay(itinerary: ItineraryResponse): string {
  let formatted = `✈️ Your ${itinerary.duration}-Day Trip to ${itinerary.destination} ✈️\n`;
  formatted += `================================================\n\n`;
  
  formatted += `✨ OVERVIEW\n`;
  formatted += `${itinerary.overview}\n\n`;

  formatted += `☀️ BEST TIME TO VISIT\n`;
  formatted += `${itinerary.bestTimeToVisit}\n\n`;
  formatted += `------------------------------------------------\n\n`;

  for (const day of itinerary.days) {
    formatted += `📌 DAY ${day.day}: ${day.title}\n\n`;
    for (const activity of day.activities) {
      formatted += `  🕒 ${activity.time}: ${activity.activity}\n`;
      formatted += `     ${activity.description}\n`;
      if (activity.location) formatted += `     📍 Location: ${activity.location}\n`;
      if (activity.cost) formatted += `     💰 Cost: ${activity.cost}\n`;
      if (activity.tips) formatted += `     💡 Tip: ${activity.tips}\n`;
      formatted += `\n`;
    }
    formatted += `------------------------------------------------\n\n`;
  }

  formatted += `📝 GENERAL TRAVEL TIPS\n\n`;
  
  formatted += `  🚌 Transportation:\n`;
  for (const tip of itinerary.tips.transportation) {
    formatted += `     • ${tip}\n`;
  }
  formatted += `\n`;

  formatted += `  🏨 Accommodation:\n`;
  for (const tip of itinerary.tips.accommodation) {
    formatted += `     • ${tip}\n`;
  }
  formatted += `\n`;

  formatted += `  🌏 General:\n`;
  for (const tip of itinerary.tips.general) {
    formatted += `     • ${tip}\n`;
  }

  return formatted;
}


// Helper function for budget description
function getBudgetDescription(budget: string): string {
  switch (budget) {
    case 'budget': return 'budget-friendly (e.g., roughly ₹1500-₹3000 per day)';
    case 'medium': return 'mid-range (e.g., roughly ₹4000-₹8000 per day)';
    case 'luxury': return 'luxury (e.g., ₹10000+ per day)';
    default: return 'mid-range';
  }
}