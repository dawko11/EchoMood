const API_KEY = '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';

export const transcribeAudio = async (uri) => {
  const formData = new FormData();
  formData.append('file', {
    uri: uri,
    type: 'audio/m4a',
    name: 'recording.m4a',
  });
  formData.append('model', 'whisper-1');

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.text;
};

export const analyzeMood = async (text) => {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { 
          role: "system", 
          content: "Analizuj nastrój. Zwróć WYŁĄCZNIE JSON: { \"color\": \"HEX\", \"emoji\": \"\", \"advice\": \"\" }." 
        },
        { role: "user", content: text }
      ],
      response_format: { type: "json_object" }
    }),
  });

  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return JSON.parse(data.choices[0].message.content);
};