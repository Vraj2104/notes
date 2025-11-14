import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, text, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not found');
      return new Response(JSON.stringify({ error: 'AI service not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!text || !action) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let systemPrompt = '';
    let userPrompt = '';

    switch (action) {
      case 'summarize': {
        systemPrompt = 'You are a helpful assistant that creates concise summaries. Return only the summary text, no extra formatting.';
        userPrompt = `Summarize the following text in 2-3 sentences:\n\n${text}`;
        break;
      }
      
      case 'tags': {
        systemPrompt = 'You are a helpful assistant that suggests relevant tags. Return ONLY a JSON array of strings like ["tag1", "tag2", "tag3"]. No markdown, no explanations.';
        userPrompt = `Suggest 5 relevant tags for this text:\n\n${text}`;
        break;
      }
      
      case 'glossary': {
        systemPrompt = 'You are a helpful assistant that identifies key terms and provides definitions. Return ONLY a JSON array like [{"term": "word", "definition": "explanation"}]. No markdown, no explanations.';
        userPrompt = `Identify 5-7 key terms from this text and provide brief definitions:\n\n${text}`;
        break;
      }
      
      case 'translate': {
        const langMap: Record<string, string> = {
          es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
          pt: 'Portuguese', ja: 'Japanese', zh: 'Chinese', ar: 'Arabic'
        };
        const targetLang = langMap[language || 'es'] || 'Spanish';
        systemPrompt = `You are a professional translator. Translate the text to ${targetLang}. Return only the translation, no extra text.`;
        userPrompt = text;
        break;
      }
      
      case 'grammar': {
        systemPrompt = 'You are a grammar checker. Return ONLY a JSON array like [{"text": "incorrect phrase", "suggestion": "correction", "type": "error type"}]. If no errors, return []. No markdown, no explanations.';
        userPrompt = `Check this text for grammar errors:\n\n${text}`;
        break;
      }
      
      default:
        return new Response(JSON.stringify({ error: 'Invalid action' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }

    console.log(`Processing ${action} request`);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (response.status === 429) {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (response.status === 402) {
      return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }), {
        status: 402,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      return new Response(JSON.stringify({ error: 'AI service error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content;

    if (!result) {
      console.error('No result from AI');
      return new Response(JSON.stringify({ error: 'No response from AI' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`${action} completed successfully`);

    return new Response(JSON.stringify({ result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-text-assistant:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
