// api/bcv.js - VERSIÓN FINAL CON API FUNCIONAL
export default async function handler(request, response) {
  try {
    // 1. CAMBIO DE API: Usamos una fuente de datos alternativa y estable.
    const apiResponse = await fetch('https://api.monitordolarvenezuela.com/last');
    
    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      throw new Error(`La API externa no respondió correctamente. Status: ${apiResponse.status}. Mensaje: ${errorText}`);
    }
    
    const data = await apiResponse.json();

    // 2. AJUSTE DE LECTURA: La nueva API tiene una estructura ligeramente diferente.
    // Buscamos el objeto BCV directamente en la respuesta.
    const bcvData = data.BCV;

    if (!bcvData || !bcvData.price) {
        throw new Error("La nueva API no devolvió el formato esperado para BCV.");
    }

    // Devolvemos solo la información que necesita nuestro frontend para ser más eficientes.
    const responseData = {
        monitors: {
            BCV: {
                price: bcvData.price
            }
        }
    };

    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate'); // 1 hora de caché
    response.status(200).json(responseData);
    
  } catch (error) {
    console.error('ERROR DETALLADO EN LA FUNCIÓN SERVERLESS:', error); 
    
    response.status(500).json({ 
        message: 'Error al obtener los datos de la API externa.',
        errorDetails: error.message 
    });
  }
}