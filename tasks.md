# Plan de tareas — Calculadora de Métodos Numéricos

**Convención de estado:** ⬜ pendiente · 🔄 en progreso · ✅ hecho

---

## Fase 0 — Scaffolding del proyecto

| # | Tarea | Estado |
|---|-------|--------|
| 0.1 | Inicializar proyecto con `npm create vite@latest` (React + TypeScript) | ⬜ |
| 0.2 | Instalar dependencias: `mathjs`, `react-katex`, `katex`, `jspdf`, `tailwindcss`, `vitest`, `@testing-library/react` | ⬜ |
| 0.3 | Configurar Tailwind CSS (`tailwind.config.ts`, `index.css`) | ⬜ |
| 0.4 | Configurar Vitest (`vite.config.ts`) | ⬜ |
| 0.5 | Crear estructura de directorios (`/src/methods`, `/src/components`, `/src/utils`, `/tests`) | ⬜ |
| 0.6 | Escribir `README.md` con instrucciones de uso local y despliegue | ⬜ |

---

## Fase 1 — Tipos y utilidades compartidas

| # | Tarea | Estado |
|---|-------|--------|
| 1.1 | Definir todos los tipos en `src/methods/types.ts` | ⬜ |
| 1.2 | Implementar `src/utils/matrixOps.ts`: multiplicación, inversión 2×2, norma infinita | ⬜ |
| 1.3 | Implementar `src/utils/format.ts`: `fmtNum(n, decimals)`, `matrixToLatex(M, decimals)`, `vectorToLatex(v, decimals)` | ⬜ |
| 1.4 | Implementar `src/utils/export.ts`: `exportToPDF(elementId)` y `copyToClipboard(text)` | ⬜ |

---

## Fase 2 — Lógica numérica (métodos puros)

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 2.1 | Implementar `src/methods/lu.ts`: factorización, sustitución, det, A⁻¹, pivoteo | 1.1, 1.2 | ⬜ |
| 2.2 | Implementar `src/methods/jacobi.ts`: iteración, error, dominancia diagonal, reordenamiento | 1.1, 1.2 | ⬜ |
| 2.3 | Implementar `src/methods/gaussSeidel.ts` | 1.1, 1.2 | ⬜ |
| 2.4 | Implementar `src/methods/sor.ts` | 1.1, 1.2 | ⬜ |
| 2.5 | Implementar `src/methods/newtonRaphson.ts`: parse, Jacobiano simbólico, iteración NR | 1.1, 1.2 | ⬜ |

---

## Fase 3 — Pruebas unitarias

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 3.1 | `tests/lu.test.ts`: caso de prueba 1 (solución), caso de prueba 2 (factorización), pivote cero | 2.1 | ⬜ |
| 3.2 | `tests/jacobi.test.ts`: caso de prueba del enunciado, advertencia dominancia, reordenamiento | 2.2 | ⬜ |
| 3.3 | `tests/gaussSeidel.test.ts`: mismo caso de prueba, comparar iteraciones con Jacobi | 2.3 | ⬜ |
| 3.4 | `tests/sor.test.ts`: caso de prueba ω=1.25 | 2.4 | ⬜ |
| 3.5 | `tests/newtonRaphson.test.ts`: caso principal (converge a (2,3)), Jacobiano singular | 2.5 | ⬜ |

---

## Fase 4 — Componentes comunes de UI

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 4.1 | `components/Layout/Header.tsx` y `TabBar.tsx` | 0.3 | ⬜ |
| 4.2 | `components/common/MatrixInput.tsx`: cuadrícula n×n editable | 0.3 | ⬜ |
| 4.3 | `components/common/VectorInput.tsx` | 0.3 | ⬜ |
| 4.4 | `components/common/MatrixDisplay.tsx`: render KaTeX de matrices y vectores | 0.3 | ⬜ |
| 4.5 | `components/common/StepTable.tsx`: tabla de iteraciones con scroll | 0.3 | ⬜ |
| 4.6 | `components/common/ErrorMessage.tsx` y `WarningMessage.tsx` | 0.3 | ⬜ |
| 4.7 | `components/common/DecimalSelector.tsx` | 0.3 | ⬜ |
| 4.8 | `components/common/ExportButton.tsx` | 1.4 | ⬜ |

---

## Fase 5 — Componentes por método

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 5.1 | `components/LU/LUForm.tsx`: formulario con selector n, cuadrícula, opciones (pivoteo, mostrar A⁻¹) | 4.2, 4.3 | ⬜ |
| 5.2 | `components/LU/LUResult.tsx`: pasos, matrices L/U, vectores y/x, det, residuo, A⁻¹, P | 4.4, 4.5 | ⬜ |
| 5.3 | `components/Jacobi/JacobiForm.tsx`: formulario + botón reordenar | 4.2, 4.3 | ⬜ |
| 5.4 | `components/Jacobi/JacobiResult.tsx`: tabla de iteraciones + advertencia dominancia | 4.5, 4.6 | ⬜ |
| 5.5 | `components/GaussSeidel/GaussSeidelForm.tsx` | 4.2, 4.3 | ⬜ |
| 5.6 | `components/GaussSeidel/GaussSeidelResult.tsx`: tabla + modo comparación con Jacobi | 4.5 | ⬜ |
| 5.7 | `components/SOR/SORForm.tsx`: formulario + campo ω + aviso contextual | 4.2, 4.3 | ⬜ |
| 5.8 | `components/SOR/SORResult.tsx` | 4.5 | ⬜ |
| 5.9 | `components/NewtonRaphson/NRForm.tsx`: campos de texto f₁/f₂, x₀/y₀, unidad angular | 0.3 | ⬜ |
| 5.10 | `components/NewtonRaphson/NRResult.tsx`: Jacobiano renderizado, tabla detallada | 4.4, 4.5 | ⬜ |

---

## Fase 6 — Integración en App

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 6.1 | `App.tsx`: estado `activeTab`, `decimals`; renderizar el formulario/resultado según pestaña activa | 4.1, 5.1–5.10 | ⬜ |
| 6.2 | Pasar `decimals` globalmente a todos los componentes de resultado | 6.1 | ⬜ |
| 6.3 | Verificar navegación entre pestañas sin pérdida de estado (usar `display:none` en lugar de desmontar) | 6.1 | ⬜ |

---

## Fase 7 — Pulido y validación final

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 7.1 | Responsividad: probar en 375 px (móvil), 768 px (tablet), 1280 px (escritorio) | 6.1 | ⬜ |
| 7.2 | Verificar contraste de colores (WCAG AA) | 6.1 | ⬜ |
| 7.3 | Cargar todos los ejemplos precargados y verificar resultados contra los casos del enunciado | 6.1 | ⬜ |
| 7.4 | Probar escenarios de error: pivote 0, Jacobiano singular, expresión inválida, no convergencia | 6.1 | ⬜ |
| 7.5 | Ejecutar `npm run test` y confirmar que todos los tests pasan | 3.1–3.5 | ⬜ |
| 7.6 | Ejecutar `npm run build` y verificar que el bundle estático funciona | 6.1 | ⬜ |

---

## Fase 8 — Despliegue

| # | Tarea | Dependencias | Estado |
|---|-------|-------------|--------|
| 8.1 | Crear repositorio en GitHub y hacer push inicial | 7.6 | ⬜ |
| 8.2 | Configurar despliegue en Vercel (o Netlify / GitHub Pages según preferencia) | 8.1 | ⬜ |
| 8.3 | Verificar que el sitio en producción carga correctamente | 8.2 | ⬜ |

---

## Notas de orden de implementación

La secuencia recomendada es **Fase 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8**.

Las fases 2 y 3 (lógica + tests) deben completarse antes de las fases 5 y 6
(componentes de resultado) para que los tests sirvan como contrato de la API
de cada función. Los componentes comunes de la Fase 4 son independientes y
pueden desarrollarse en paralelo con las Fases 2–3.
