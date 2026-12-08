# Flova Front (Local + Playwright)

Interfaz web en español para el Sistema de Gestión de Citas Médicas **Flova**, conectada al backend local [Flova_back](../Flova_back).

## Ejecución Local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar entorno (opcional):**
   Copia `.env.example` a `.env` si el backend corre en otro puerto distinto a `http://localhost:3000/api`.

3. **Iniciar en desarrollo:**
   ```bash
   npm run dev
   ```

4. **Compilar:**
   ```bash
   npm run build
   ```

## Pruebas E2E con Playwright

1. **Instalar navegadores (solo la primera vez):**
   ```bash
   npx playwright install chromium firefox
   ```

2. **Ejecutar pruebas:**
   ```bash
   npm run test:e2e
   ```

3. **Ver reporte HTML:**
   ```bash
   npm run test:e2e:report
   ```
