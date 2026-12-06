// ════════════════════════════════════════════════════════
// k6 — Prueba de estrés: API REST endpoints
// Proyecto: Trabajo Huamanga - Directorio de Profesionales
// Curso: IS-488 Arquitectura de Software - UNSCH
// Alumno: Everson Alanya Tinco
// Ejecutar: k6 run k6/api-stress-test.js
// ════════════════════════════════════════════════════════

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
    scenarios: {
        stress: {
            executor: 'ramping-vus',
            startVUs: 0,
            stages: [
                { duration: '1m', target: 20 },
                { duration: '1m', target: 40 },
                { duration: '1m', target: 50 },
                { duration: '30s', target: 0 },
            ],
        },
    },
    thresholds: {
        http_req_duration: ['p(95)<5000'],
        http_req_failed: ['rate<0.10'],
        errors: ['rate<0.10'],
    },
};

const API_URL = __ENV.API_URL || 'https://trabajohuamanga.xyz';

export default function () {
    group('Buscar por termino', () => {
        const res = http.get(`${API_URL}/api/Profesionales/buscar?termino=electricista`);
        check(res, {
            'buscar termino status 200': (r) => r.status === 200,
            'respuesta es JSON': (r) => r.headers['Content-Type']?.includes('json'),
        });
        errorRate.add(res.status !== 200);
    });

    group('Buscar por rubro', () => {
        const res = http.get(`${API_URL}/api/Profesionales/buscar?rubroId=d7731f08-b689-9fde-ad6c-9741cdb0da95`);
        check(res, {
            'buscar rubro status 200': (r) => r.status === 200,
        });
        errorRate.add(res.status !== 200);
    });

    group('Detalle profesional', () => {
        const res = http.get(`${API_URL}/api/Profesionales/74ae5912-2136-b682-f025-9d1fc11638d8`);
        check(res, {
            'detalle status 200': (r) => r.status === 200,
        });
        errorRate.add(res.status !== 200);
    });

    group('Calificaciones', () => {
        const res = http.get(`${API_URL}/api/Profesionales/74ae5912-2136-b682-f025-9d1fc11638d8/calificaciones`);
        check(res, {
            'calificaciones status 200': (r) => r.status === 200,
        });
        errorRate.add(res.status !== 200);
    });

    group('Sugerir rubro IA', () => {
        const res = http.post(
            `${API_URL}/api/Profesionales/sugerir-rubro`,
            JSON.stringify({ descripcion: 'se malogro la tuberia del bano' }),
            { headers: { 'Content-Type': 'application/json' } }
        );
        check(res, {
            'sugerir rubro status 200': (r) => r.status === 200,
        });
        errorRate.add(res.status !== 200);
    });

    sleep(1);
}
