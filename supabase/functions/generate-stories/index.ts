import { GoogleGenAI, Type } from "npm:@google/genai";

// FIX: Declare Deno to satisfy TypeScript type checker in Supabase Function environment
declare const Deno: any;

const generateUserStoriesSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      storyText: {
        type: Type.STRING,
        description: "The user story, following the format: 'As a [user type], I want to [action], so that [benefit]'.",
      },
      acceptanceCriteria: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
        description: "A list of acceptance criteria for the user story.",
      },
      tags: {
        type: Type.ARRAY,
        items: {
            type: Type.STRING,
        },
        description: "A list of 3-5 relevant, one-word, lowercase tags for the user story (e.g., 'login', 'payment', 'dashboard')."
      }
    },
    required: ["storyText", "acceptanceCriteria", "tags"],
  },
};

Deno.serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  try {
    const { businessContext, nicheName } = await req.json();
    // FIX: Use API_KEY environment variable as per guidelines
    const apiKey = Deno.env.get("API_KEY");

    if (!apiKey) {
      // FIX: Update error message to reflect the correct environment variable name
      throw new Error("API_KEY is not set in environment variables.");
    }
     if (!businessContext || !nicheName) {
      throw new Error("businessContext and nicheName are required.");
    }
    
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Given the business context: "${businessContext}" for the niche "${nicheName}", generate 5 high-quality user stories.`,
      config: {
        systemInstruction: "You are an expert Senior Business Analyst specializing in creating detailed, actionable user stories following the 'As a [user type], I want to [action], so that [benefit]' format. For each story, you must also provide concise acceptance criteria and a list of relevant, one-word, lowercase tags.",
        responseMimeType: "application/json",
        responseSchema: generateUserStoriesSchema,
      },
    });
    
    const jsonText = response.text.trim();
    const generatedStories = JSON.parse(jsonText);

    return new Response(JSON.stringify(generatedStories), {
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
       },
    });
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }
});
