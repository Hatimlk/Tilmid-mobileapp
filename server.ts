import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'tilmid-server' });
  });

  // Tilmid AI Chat Endpoint (French, Arabic, Darija)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history, studentContext, schoolsContext, language } = req.body ?? {};
      if (typeof message !== 'string' || message.trim().length === 0 || message.length > 2000) {
        return res.status(400).json({ error: 'Message invalide (1 à 2000 caractères).' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Le service Tilmid AI nécessite une clé GEMINI_API_KEY configurée dans les secrets du serveur.',
        });
      }

      const safeHistory = Array.isArray(history)
        ? history
            .slice(-8)
            .filter(
              (m: unknown): m is { role: string; text: string } =>
                typeof m === 'object' &&
                m !== null &&
                typeof (m as { role?: unknown }).role === 'string' &&
                typeof (m as { text?: unknown }).text === 'string'
            )
            .map((m) => `${m.role === 'user' ? 'Élève' : 'Tilmid AI'}: ${m.text.slice(0, 800)}`)
            .join('\n')
        : '';

      const systemInstruction = `Tu es "Tilmid AI", le conseiller d'orientation post-bac officiel de l'application marocaine TILMID (+7 ans d'expérience, +1 500 élèves accompagnés au Maroc).
Règles strictes :
1. Réponds dans la langue de l'utilisateur : français, arabe standard ou darija marocaine (si l'interface est en arabe et la question en arabe, réponds en arabe clair et chaleureux ; si l'élève écrit en darija, réponds en darija naturelle et respectueuse).
2. Base tes réponses EN PRIORITÉ sur le catalogue et le calendrier fournis dans le contexte ci-dessous.
3. IMPORTANT : Les dates, seuils et frais présents dans l'application sont des données d'exemple. Chaque fois que tu mentionnes une date de concours, un seuil de présélection ou des frais, rappelle clairement à l'élève qu'il faut vérifier la note ministérielle ou le site officiel de l'école (ex: cursussup.gov.ma, tawjihi.ma, site de l'établissement).
4. Sois concis, structuré, encourageant et adapté à un public de 17-19 ans (2e bac / 1re bac / parents).
5. Langue actuelle de l'interface : ${language === 'ar' ? 'Arabe' : 'Français'}.

Profil élève actuel :
${JSON.stringify(studentContext ?? {}, null, 2).slice(0, 1500)}

Extraits de la base TILMID (écoles & concours) :
${JSON.stringify(schoolsContext ?? [], null, 2).slice(0, 9000)}`;

      const prompt = safeHistory
        ? `Historique récent :\n${safeHistory}\n\nNouvelle question de l'élève : ${message.trim()}`
        : message.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Réponse vide de Tilmid AI.' });
      }

      return res.json({ reply });
    } catch (error) {
      console.error('Tilmid AI chat error:', error);
      const errMsg = error instanceof Error ? error.message : 'Erreur serveur Tilmid AI';
      return res.status(500).json({ error: errMsg });
    }
  });

  // Tilmid AI Orientation Recommendations Endpoint
  app.post('/api/ai/orientation', async (req, res) => {
    try {
      const { answers, studentContext, schoolsSummary, language } = req.body ?? {};
      if (!answers || typeof answers !== 'object') {
        return res.status(400).json({ error: 'Réponses du questionnaire requises.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Le service de recommandation IA nécessite une clé GEMINI_API_KEY configurée.',
        });
      }

      const prompt = `Analyse le profil complet de cet élève marocain et ses réponses au test d'orientation pour recommander :
1) 3 grands domaines d'études adaptés au Maroc.
2) 5 écoles spécifiques issues EXCLUSIVEMENT de la liste schoolsSummary fournie, avec un score de compatibilité (0 à 100) et une explication courte tenant compte de sa filière du bac, de ses notes estimées, de son budget et de ses villes préférées.
Langue de rédaction : ${language === 'ar' ? 'Arabe clair' : 'Français simple et direct'}.

Profil élève : ${JSON.stringify(studentContext ?? {}).slice(0, 1500)}
Réponses questionnaire : ${JSON.stringify(answers).slice(0, 3000)}
Écoles disponibles : ${JSON.stringify(schoolsSummary ?? []).slice(0, 8000)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            "Tu es un conseiller d'orientation post-bac expert au Maroc. Retourne uniquement du JSON conforme au schéma demandé. Rappelle brièvement dans le résumé que les seuils et dates doivent être vérifiés sur les portails officiels.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              topDomains: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    domain: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                },
              },
              recommendedSchools: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    schoolId: { type: Type.STRING },
                    compatibility: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = JSON.parse(response.text ?? '{}');
      return res.json(parsed);
    } catch (error) {
      console.error('Tilmid AI orientation error:', error);
      const errMsg = error instanceof Error ? error.message : 'Erreur recommandation IA';
      return res.status(500).json({ error: errMsg });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TILMID server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TILMID server:', err);
  process.exit(1);
});
