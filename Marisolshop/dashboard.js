// --- SIMULACIÓN DE DATOS ---
// En una aplicación real, estos datos vendrían de tu base de datos (Supabase, etc.).
const productos = [
    { id: 1, nombre: 'Camisa Clásica', stock: 12, stockMinimo: 10, categoria: 'Camisas' },
    { id: 2, nombre: 'Pantalón Jean', stock: 5, stockMinimo: 8, categoria: 'Pantalones' },
    { id: 3, nombre: 'Zapatos Deportivos', stock: 25, stockMinimo: 15, categoria: 'Calzado' },
    { id: 4, nombre: 'Chaqueta de Cuero', stock: 3, stockMinimo: 5, categoria: 'Chaquetas' },
    { id: 5, nombre: 'Vestido de Verano', stock: 30, stockMinimo: 20, categoria: 'Vestidos' },
    { id: 6, nombre: 'Pantalón de Vestir', stock: 9, stockMinimo: 10, categoria: 'Pantalones' },
];

const ventasSemanales = [1250, 1980, 1530, 2100, 1850, 2400, 2050];
const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];


// --- FUNCIÓN PARA RENDERIZAR ALERTAS DE STOCK BAJO ---
function renderizarAlertas() {
    const contenedorAlertas = document.getElementById('alertas-stock-bajo');
    
    // Filtramos los productos que tienen stock bajo o igual al mínimo
    const productosConStockBajo = productos.filter(p => p.stock <= p.stockMinimo);

    if (productosConStockBajo.length === 0) {
        contenedorAlertas.innerHTML = `
            <div class="col-span-full bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md">
                <p class="font-bold">¡Todo en orden!</p>
                <p>No hay productos con stock bajo.</p>
            </div>
        `;
        return;
    }

    // Creamos el HTML para cada alerta
    contenedorAlertas.innerHTML = productosConStockBajo.map(producto => `
        <div class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-sm">
            <p class="font-bold">${producto.nombre}</p>
            <p>Quedan solo <strong>${producto.stock}</strong> unidades. (Mínimo: ${producto.stockMinimo})</p>
        </div>
    `).join('');
}


// --- LÓGICA PARA INICIALIZAR LOS GRÁFICOS ---
document.addEventListener('DOMContentLoaded', () => {
    
    // --- Gráfico de Ventas (Lineal) ---
    const ctxSales = document.getElementById('salesChart').getContext('2d');
    new Chart(ctxSales, {
        type: 'line',
        data: {
            labels: diasSemana,
            datasets: [{
                label: 'Ventas ($)',
                data: ventasSemanales,
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 2,
                tension: 0.3, // Suaviza la línea
                fill: true,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // --- Gráfico de Stock (Dona) ---
    // Primero, procesamos los datos para agrupar el stock por categoría
    const stockPorCategoria = productos.reduce((acc, producto) => {
        acc[producto.categoria] = (acc[producto.categoria] || 0) + producto.stock;
        return acc;
    }, {});
    
    const ctxStock = document.getElementById('stockChart').getContext('2d');
    new Chart(ctxStock, {
        type: 'doughnut',
        data: {
            labels: Object.keys(stockPorCategoria),
            datasets: [{
                label: 'Unidades en Stock',
                data: Object.values(stockPorCategoria),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)',
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
        }
    });
    
    // --- INICIALIZACIÓN Y ACTUALIZACIÓN EN TIEMPO REAL ---
    // Mostramos las alertas al cargar la página
    renderizarAlertas();
    
    // Simulamos una actualización "en tiempo real" revisando el stock cada 5 segundos
    setInterval(renderizarAlertas, 5000);
});