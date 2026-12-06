// k6 — Prueba de carga: Búsqueda de profesionales
// Proyecto: Trabajo Huamanga - Directorio de Profesionales
// Curso: IS-488 Arquitectura de Software - UNSCH
// Alumno: Everson Alanya Tinco
// Ejecutar: k6 run k6/busqueda-load-test.js
// ════════════════════════════════════════════════════════

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas personalizadas
const errorRate = new Rate('errors');
const busquedaDuration = new Trend('busqueda_duration');

// Configuración de escenarios
export const options = {
    scenarios: {
        // Escenario 1: Carga gradual (ramp-up)
        carga_gradual: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '30s', target: 10 },   // Subir a 10 usuarios en 30s
                { duration: '1m', target: 25 },    // Subir a 25 usuarios en 1 min
                { duration: '2m', target: 50 },    // Subir a 50 usuarios en 2 min
                { duration: '1m', target: 50 },    // Pico: 50 usuarios concurrentes
                { duration: '30s', target: 0 },    // Bajar a 0
            ],
        },
    },
    thresholds: {
        // Criterios de éxito
        http_req_duration: ['p(95)<5000'],  // 95% de requests < 5s
        http_req_failed: ['rate<0.10'],     // Menos del 10% de errores
        errors: ['rate<0.10'],
        busqueda_duration: ['p(95)<5000'],
    },
};

const BASE_URL = __ENV.BASE_URL || 'https://trabajohuamanga.xyz';

// Datos de prueba
const rubros = ['electricista', 'gasfitero', 'carpintero', 'pintor', 'soldador', 'mecanico'];

export default function () {
    // ─── Escenario: Usuario busca profesionales ───

    // 1. Cargar página principal
    let res = http.get(`${BASE_URL}/`);
    check(res, {
        'pagina principal carga': (r) => r.status === 200,
    });
    errorRate.add(res.status !== 200);

    sleep(1); // Simular lectura del usuario

    // 2. Buscar por término aleatorio via web
    const termino = rubros[Math.floor(Math.random() * rubros.length)];
    const startBusqueda = Date.now();

    res = http.get(`${BASE_URL}/?termino=${termino}`);
    busquedaDuration.add(Date.now() - startBusqueda);

    check(res, {
        'busqueda web OK': (r) => r.status === 200,
    });
    errorRate.add(res.status !== 200);

    sleep(2); // Simular lectura de resultados

    // 3. Buscar vía API REST
    res = http.get(`${BASE_URL}/api/Profesionales/buscar?termino=${termino}`);
    check(res, {
        'API busqueda OK': (r) => r.status === 200,
        'respuesta es JSON': (r) => r.headers['Content-Type']?.includes('json'),
    });
    errorRate.add(res.status !== 200);

    sleep(1);
}

export function handleSummary(data) {
    const metrics = data.metrics;
    const resumen = `
╔══════════════════════════════════════════════════════╗
║       RESULTADOS - Prueba de Carga Busqueda         ║
║       Trabajo Huamanga - Everson Alanya Tinco        ║
╠══════════════════════════════════════════════════════╣
║ VUs maximos:        ${metrics.vus?.values?.max || 'N/A'}
║ Requests totales:   ${metrics.http_reqs?.values?.count || 'N/A'}
║
║ Tiempo respuesta:
║   p50: ${metrics.http_req_duration?.values?.med?.toFixed(2) || 'N/A'}ms
║   p95: ${metrics.http_req_duration?.values?.['p(95)']?.toFixed(2) || 'N/A'}ms
║   p99: ${metrics.http_req_duration?.values?.['p(99)']?.toFixed(2) || 'N/A'}ms
║
║ Tasa de error:      ${((metrics.http_req_failed?.values?.rate || 0) * 100).toFixed(2)}%
║
║ Busqueda p95:       ${metrics.busqueda_duration?.values?.['p(95)']?.toFixed(2) || 'N/A'}ms
╚══════════════════════════════════════════════════════╝
`;
    console.log(resumen);

    return {
        'k6/resultados/busqueda-summary.json': JSON.stringify(data, null, 2),
        stdout: resumen,
    };
}
