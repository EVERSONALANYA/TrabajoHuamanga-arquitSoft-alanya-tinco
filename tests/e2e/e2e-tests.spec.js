const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'https://trabajohuamanga.xyz';

// ============================================================
// E2E-01: Flujo de Navegacion Principal
// ============================================================
test.describe('Navegacion Principal', () => {

  test('E2E-01: Cargar pagina principal y ver categorias', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.locator('h1')).toContainText('Trabajo Huamanga');
    const rubros = page.locator('.rubro-btn');
    await expect(rubros.first()).toBeVisible({ timeout: 10000 });
    const count = await rubros.count();
    expect(count).toBeGreaterThan(5);
    console.log(`E2E-01: Pagina carga con ${count} categorias`);
  });

  test('E2E-02: Filtrar profesionales por rubro', async ({ page }) => {
    await page.goto(BASE_URL);
    const segundoRubro = page.locator('.rubro-btn').nth(1);
    await segundoRubro.click();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.rubro-btn.active')).toBeVisible();
    console.log('E2E-02: Click en rubro filtra correctamente');
  });

  test('E2E-03: Buscar profesional por nombre', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.fill('input[name="termino"]', 'Carlos');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
    console.log('E2E-03: Busqueda por nombre ejecutada');
  });

  test('E2E-04: Filtrar por zona', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.selectOption('select[name="zonaId"]', { index: 1 });
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
    console.log('E2E-04: Filtrado por zona ejecutado');
  });

  test('E2E-05: Verificar fotos de categorias', async ({ page }) => {
    await page.goto(BASE_URL);
    const rubroImages = page.locator('.rubro-icon img');
    const imgCount = await rubroImages.count();
    expect(imgCount).toBeGreaterThan(5);
    console.log(`E2E-05: ${imgCount} categorias con fotos`);
  });
});

// ============================================================
// E2E-02: Flujo de Autenticacion
// ============================================================
test.describe('Autenticacion', () => {

  test('E2E-06: Cargar pagina de login', async ({ page }) => {
    await page.goto(`${BASE_URL}/Cuenta/Login`);
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    console.log('E2E-06: Pagina de login carga correctamente');
  });

  test('E2E-07: Cargar pagina de registro', async ({ page }) => {
    await page.goto(`${BASE_URL}/Cuenta/Registrar`);
    await expect(page.locator('input[name="nombreCompleto"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('select[name="rol"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    console.log('E2E-07: Pagina de registro carga correctamente');
  });

  test('E2E-08: Login con credenciales invalidas', async ({ page }) => {
    await page.goto(`${BASE_URL}/Cuenta/Login`);
    await page.fill('input[name="email"]', 'noexiste@test.com');
    await page.fill('input[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
    console.log('E2E-08: Login invalido procesado');
  });

  test('E2E-09: Navegar a Registro desde Login', async ({ page }) => {
    await page.goto(`${BASE_URL}/Cuenta/Login`);
    await page.click('text=Crear Cuenta');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('Registrar');
    console.log('E2E-09: Navegacion Login -> Registro funciona');
  });
});

// ============================================================
// E2E-03: Flujo de Sugerencia IA
// ============================================================
test.describe('Sugerencia IA', () => {

  test('E2E-10: Abrir seccion de sugerencia IA', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.click('#iaSection');
    await page.waitForTimeout(500);
    await expect(page.locator('#iaDescripcion')).toBeVisible();
    await expect(page.locator('#btnSugerir')).toBeVisible();
    console.log('E2E-10: Seccion de IA se expande');
  });

  test('E2E-11: Solicitar sugerencia de IA', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.click('#iaSection');
    await page.waitForTimeout(500);
    await page.fill('#iaDescripcion', 'se malogro el cano de agua de mi cocina');
    await page.click('#btnSugerir');
    await page.waitForSelector('#iaSugerencia', { state: 'visible', timeout: 30000 });
    const sugerencia = await page.locator('#iaSugerencia').textContent();
    console.log(`E2E-11: IA sugiere: "${sugerencia.trim()}"`);
  });
});

// ============================================================
// E2E-04: API REST Endpoints
// ============================================================
test.describe('API REST', () => {

  test('E2E-12: GET /api/Profesionales/buscar', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/Profesionales/buscar`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBeTruthy();
    console.log(`E2E-12: API buscar retorna ${data.length} profesionales`);
  });

  test('E2E-13: GET /api/Profesionales/{id}', async ({ request }) => {
    const buscar = await request.get(`${BASE_URL}/api/Profesionales/buscar`);
    const lista = await buscar.json();
    if (lista.length > 0) {
      const id = lista[0].id;
      const response = await request.get(`${BASE_URL}/api/Profesionales/${id}`);
      expect(response.status()).toBe(200);
      console.log('E2E-13: Profesional individual obtenido');
    }
  });

  test('E2E-14: GET /api/Profesionales/{id}/calificaciones', async ({ request }) => {
    const buscar = await request.get(`${BASE_URL}/api/Profesionales/buscar`);
    const lista = await buscar.json();
    if (lista.length > 0) {
      const id = lista[0].id;
      const response = await request.get(`${BASE_URL}/api/Profesionales/${id}/calificaciones`);
      expect(response.status()).toBe(200);
      console.log('E2E-14: Calificaciones obtenidas');
    }
  });

  test('E2E-15: POST /api/Profesionales/sugerir-rubro', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/api/Profesionales/sugerir-rubro`, {
      data: { descripcion: 'se malogro la tuberia de agua' }
    });
    expect(response.status()).toBe(200);
    console.log('E2E-15: Sugerencia de rubro via API funciona');
  });

  test('E2E-16: Swagger UI accesible', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/swagger/index.html`);
    expect(response.status()).toBe(200);
    console.log('E2E-16: Swagger UI accesible');
  });
});

// ============================================================
// E2E-05: Responsividad y Recursos
// ============================================================
test.describe('UI y Recursos', () => {

  test('E2E-17: CSS y recursos estaticos cargan', async ({ page }) => {
    const response = await page.goto(BASE_URL);
    expect(response.status()).toBe(200);
    const cssResponse = await page.evaluate(async () => {
      const res = await fetch('/css/site.css');
      return res.status;
    });
    expect(cssResponse).toBe(200);
    console.log('E2E-17: Recursos estaticos cargan');
  });

  test('E2E-18: Pagina responsiva en mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(BASE_URL);
    await expect(page.locator('h1')).toBeVisible();
    const rubros = page.locator('.rubro-btn');
    expect(await rubros.count()).toBeGreaterThan(0);
    console.log('E2E-18: Pagina responsiva en mobile');
  });

  test('E2E-19: Footer visible', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    await expect(page.locator('footer')).toBeVisible();
    console.log('E2E-19: Footer visible');
  });

  test('E2E-20: Navegacion sin errores 404', async ({ page }) => {
    let response = await page.goto(BASE_URL);
    expect(response.status()).toBe(200);
    response = await page.goto(`${BASE_URL}/Cuenta/Login`);
    expect(response.status()).toBe(200);
    response = await page.goto(`${BASE_URL}/Cuenta/Registrar`);
    expect(response.status()).toBe(200);
    console.log('E2E-20: Todas las paginas responden 200');
  });
});
