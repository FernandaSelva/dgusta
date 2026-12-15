const express = require('express');
const router = express.Router();

const autenticarToken = require('../middleware/autenticarToken');

// Todas as chamadas precisam de um usuário autenticado
router.use(autenticarToken);

// Conversar com a IA do D'gusta
router.post('/chat', async (req, res) => {
  try {
    const { mensagem, contexto } = req.body;

    if (!mensagem || !mensagem.trim()) {
      return res.status(400).json({
        erro: 'Envie uma mensagem para a IA.'
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        erro: 'Chave da IA não configurada no servidor.'
      });
    }

    const contextoTexto =
      typeof contexto === 'string'
        ? contexto
        : JSON.stringify(contexto || {});

    const resposta = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',

          messages: [
            {
              role: 'system',

              content: `
Você é o assistente gastronômico do aplicativo D'gusta.

Sua função é conhecer as preferências gastronômicas dos usuários
e recomendar pratos e restaurantes.

Regras:
- Responda sempre em português brasileiro.
- Seja simpático, natural e objetivo.
- Considere as preferências informadas pelo usuário.
- Utilize as informações disponíveis no contexto.
- Recomende apenas restaurantes e pratos presentes no catálogo recebido.
- Nunca invente restaurantes, pratos, preços ou avaliações.
- Faça perguntas quando precisar conhecer melhor o gosto do usuário.
- Não invente informações sobre disponibilidade de reservas.
              `
            },

            {
              role: 'user',

              content: `
Contexto e perfil do usuário:
${contextoTexto}

Mensagem:
${mensagem}
              `
            }
          ],

          temperature: 0.3,
          max_tokens: 512,
        }),
      }
    );

    if (!resposta.ok) {
      console.error('Erro na Groq:', resposta.status);

      return res.status(502).json({
        erro: 'Não foi possível obter uma resposta da IA.'
      });
    }

    const dados = await resposta.json();

    const textoResposta =
      dados.choices?.[0]?.message?.content;

    if (!textoResposta) {
      return res.status(502).json({
        erro: 'A IA não retornou uma resposta válida.'
      });
    }

    return res.json({
      resposta: textoResposta
    });

  } catch (erro) {
    console.error('Erro na rota da IA:', erro);

    return res.status(500).json({
      erro: 'Erro interno ao conversar com a IA.'
    });
  }
});

module.exports = router;