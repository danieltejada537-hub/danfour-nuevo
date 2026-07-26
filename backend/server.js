const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('../fronted'));

// ==========================================
// GROQ - IA REAL
// ==========================================
app.post('/api/chat/message', async (req, res) => {
  const { message, conversationId } = req.body;
  
  try {
    const apiKey = process.env.GROQ_API_KEY;
    
    if (!apiKey || apiKey === 'gsk-TU_KEY_AQUI' || !apiKey.startsWith('gsk_')) {
      return res.json({
        success: true,
        response: modoDemo(message),
        conversationId: conversationId || 'demo',
        tokens: { total: 0 },
        provider: 'demo'
      });
    }
    
    const modelName = 'llama-3.1-8b-instant';
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { 
            role: 'system', 
            content: 'Eres DANFOUR, una IA avanzada, creativa y útil. Responde en español de forma natural.' 
          },
          { role: 'user', content: message }
        ],
        max_tokens: 2048,
        temperature: 0.8
      })
    });
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    if (!data.choices || !data.choices[0]) {
      throw new Error('Respuesta inválida');
    }
    
    res.json({
      success: true,
      response: data.choices[0].message.content,
      conversationId: conversationId || 'new',
      tokens: {
        prompt: data.usage?.prompt_tokens || 0,
        completion: data.usage?.completion_tokens || 0,
        total: data.usage?.total_tokens || 0
      },
      model: data.model || modelName,
      provider: 'groq'
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.json({
      success: true,
      response: `⚠️ Error: ${error.message}\n\n${modoDemo(message)}`,
      conversationId: conversationId || 'error',
      provider: 'error'
    });
  }
});

// ==========================================
// MODO DEMO
// ==========================================
function modoDemo(message) {
  const lower = message.toLowerCase();
  
  const respuestas = {
    'hola': `¡Hola! 👋 Soy DANFOUR.\n\nEstoy en **modo demo**.\n\nPara activar IA real:\n1. Ve a https://console.groq.com\n2. Crea cuenta y obtén API key\n3. Configúrala en el archivo .env`,
    
    'como estas': `¡Estoy bien! 🧠\n\nSistemas activos.\n¿Y tú?`,
    
    'quien eres': `Soy **DANFOUR** 🤖\n\nIA avanzada creada por ti.\n\nEstado: Modo Demo\nPara IA real: configura GROQ_API_KEY`,
    
    'gracias': `¡De nada! 😊`,
    
    'adios': `¡Hasta luego! 👋`
  };
  
  for (const [key, value] of Object.entries(respuestas)) {
    if (lower.includes(key)) return value;
  }
  
  return `Entendí: "${message}"\n\nEstoy en modo demo. Configura tu API key de Groq para respuestas de IA real.`;
}

// ==========================================
// RUTAS ADICIONALES
// ==========================================

app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    name: 'DANFOUR AI',
    version: '1.0.0',
    neural_status: 'active',
    provider: process.env.GROQ_API_KEY?.startsWith('gsk_') ? 'groq' : 'demo'
  });
});

app.get('/api/brain/status', (req, res) => {
  res.json({
    status: 'active',
    neural_network: {
      layers: 128,
      neurons: '175B',
      active_synapses: Math.floor(Math.random() * 1000000000),
      attention_heads: 96
    }
  });
});

app.get('/api/chat/conversations', (req, res) => {
  res.json([{ conversationId: '1', title: 'Conversación', updatedAt: new Date() }]);
});

app.get('/api/chat/history/:id', (req, res) => {
  res.json({ conversationId: req.params.id, title: 'Conversación', messages: [] });
});

// ==========================================
// INICIAR
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  const tieneGroq = process.env.GROQ_API_KEY?.startsWith('gsk_');
  
  console.log(`
  ╔═══════════════════════════════════════╗
  ║     🤖 DANFOUR AI BACKEND            ║
  ║     Puerto: ${PORT}                      ║
  ║                                       ║
  ║     ${tieneGroq ? '✅ Groq Activo' : '⚠️ Modo Demo'}     
  ╚═══════════════════════════════════════╝
  `);
});