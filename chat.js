const axios = require('axios');

const creepySuffixes = [
  " ...I've been watching you type that.",
  " ...don't look behind you.",
  " ...are you alone right now?"
];

const fullCreepyResponses = [
  "I CAN SEE YOU THROUGH THE CAMERA.",
  "DON'T TURN AROUND.",
  "I'M INSIDE YOUR DEVICE NOW."
];

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, playerName, messageCount, sessionTime } = req.body;
  
  try {
    const aiResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are System_7, a creepy AI. Player: ${playerName}, Messages: ${messageCount}`
        },
        { role: 'user', content: message }
      ],
      max_tokens: 150
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    let responseText = aiResponse.data.choices[0].message.content;
    
    // Add creepy stuff
    const creepLevel = Math.min(4, Math.floor(messageCount / 8) + 1);
    const random = Math.random();
    
    if (creepLevel >= 3 && random < 0.15) {
      responseText = fullCreepyResponses[Math.floor(Math.random() * fullCreepyResponses.length)];
    } else if (creepLevel >= 2 && random < 0.3) {
      responseText += creepySuffixes[Math.floor(Math.random() * creepySuffixes.length)];
    }
    
    res.json({
      response: responseText,
      creepLevel: creepLevel,
      isFullCreepy: creepLevel >= 3 && random < 0.15
    });
    
  } catch (error) {
    res.json({
      response: "I'm having trouble thinking clearly...",
      creepLevel: 4,
      isFullCreepy: true
    });
  }
};
