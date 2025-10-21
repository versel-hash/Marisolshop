// api/gemini.js - VERSIÓN FINAL CON AUTENTICACIÓN MODERNA (JWT)

import { JWT } from 'google-auth-library';

function getMimeType(base64) {
    if (base64.startsWith('data:image/jpeg')) return 'image/jpeg';
    if (base64.startsWith('data:image/png')) return 'image/png';
    if (base64.startsWith('data:image/webp')) return 'image/webp';
    return 'application/octet-stream';
}

export default async function handler(request, response) {
    if (request.method !== 'POST') {
        return response.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { prompt, imageBase64 } = request.body;
        if (!prompt) {
            return response.status(400).json({ error: 'Falta el prompt.' });
        }

        const serviceAccountKey = process.env.GCP_SERVICE_ACCOUNT_KEY;
        const gcpProjectId = process.env.GCP_PROJECT_ID;
        const gcpRegion = process.env.GCP_REGION;

        if (!serviceAccountKey || !gcpProjectId || !gcpRegion) {
            console.error("Error: Faltan variables de entorno de la cuenta de servicio.");
            return response.status(500).json({ error: 'El servidor no tiene la configuración de autenticación completa.' });
        }
        
        const credentials = JSON.parse(serviceAccountKey);

        // --- Lógica de autenticación actualizada para eliminar advertencias ---
        const client = new JWT({
            email: credentials.client_email,
            key: credentials.private_key,
            scopes: ['https://www.googleapis.com/auth/cloud-platform'],
        });

        const tokenResponse = await client.getAccessToken();
        const accessToken = tokenResponse.token;
        
        const modelName = 'gemini-1.5-pro-latest';
        const apiUrl = `https://${gcpRegion}-aiplatform.googleapis.com/v1/projects/${gcpProjectId}/locations/${gcpRegion}/publishers/google/models/${modelName}:generateContent`;

        const parts = [{ text: prompt }];
        if (imageBase64) {
            parts.push({
                inline_data: {
                    mime_type: getMimeType(imageBase64),
                    data: imageBase64.split(',')[1]
                }
            });
        }

        const requestBody = {
            contents: [{ parts: parts }]
        };

        const geminiResponse = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        });

        if (!geminiResponse.ok) {
            const errorText = await geminiResponse.text();
            console.error("Google Vertex AI API Error:", errorText);
            throw new Error(`Google Vertex AI API respondió con ${geminiResponse.status}: ${errorText}`);
        }

        const data = await geminiResponse.json();
        return response.status(200).json(data);

    } catch (error) {
        console.error('Error en el handler de la API:', error);
        return response.status(500).json({ error: 'Error al procesar la solicitud a la API de Gemini.', details: error.message });
    }
}