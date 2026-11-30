# Requerimientos — Calculadora de Métodos Numéricos

**Proyecto:** Calculadora web de métodos numéricos para sistemas de ecuaciones  
**Institución:** Politécnico Colombiano Jaime Isaza Cadavid  
**Idioma:** Español  
**Versión:** 1.0

---

## 1. Descripción general

Aplicación web estática que resuelve sistemas de ecuaciones mediante métodos
numéricos, mostrando el procedimiento completo paso a paso. El cálculo ocurre
íntegramente en el navegador (sin backend). Está orientada al estudio y la
verificación de ejercicios en clase de Métodos Numéricos.

---

## 2. Requerimientos funcionales

### RF-01 — Navegación por métodos
- El sistema presenta un selector (pestañas o menú lateral) para elegir el método.
- Métodos obligatorios: Factorización LU, Jacobi, Gauss-Seidel, Newton-Raphson.
- Método opcional: SOR (sobrerrelajación sucesiva).
- El método activo persiste mientras el usuario no lo cambie.

### RF-02 — Controles comunes a todos los métodos
- Botón **Resolver**: ejecuta el cálculo y muestra resultados.
- Botón **Cargar ejemplo**: carga los valores del caso de prueba del método.
- Botón **Limpiar**: borra entradas y resultados.
- Selector de **decimales** (1–10, por defecto 6) que afecta toda la presentación numérica.
- Botón **Exportar**: genera un PDF del procedimiento o copia el texto al portapapeles.

### RF-03 — Entrada para sistemas lineales (LU, Jacobi, Gauss-Seidel, SOR)
- Selector de tamaño n ∈ {2, 3, 4, 5, 6}.
- Cuadrícula editable para la matriz A (n×n) y vector b (n×1).
- Validación: todos los campos deben ser numéricos; la matriz debe ser cuadrada.
- Mensajes de error en español, en línea junto al campo inválido.

### RF-04 — Factorización LU (A = L·U)
- L triangular inferior con 1 en la diagonal; U triangular superior.
- Transformaciones elementales fq += λ·fp (q > p); guardar L[q][p] = −λ.
- Mostrar cada operación de fila: "f2 += 2·f1 → L₂₁ = −2".
- Mostrar L y U formateadas como matrices.
- Resolver L·y = b (sustitución hacia adelante) y U·x = y (sustitución hacia atrás),
  mostrando ambos pasos.
- Mostrar: vector y, vector x, comprobación A·x ≈ b y residuo ‖b − A·x‖.
- Calcular y mostrar det(A) = ∏ U[i][i].
- Calcular y mostrar A⁻¹ = U⁻¹·L⁻¹ (opcional, activable con un interruptor).
- Detectar pivote = 0: ofrecer pivoteo parcial (PA = LU) y mostrar la matriz de
  permutación P.

**Caso de prueba 1:**  
A = [[2,−3,1],[−4,9,2],[6,−12,−2]], b = [3,4,−2]  
Resultado esperado: L = [[1,0,0],[−2,1,0],[3,−1,1]], U = [[2,−3,1],[0,3,4],[0,0,−1]],
y = [3,10,−1], x = [4,2,1].

**Caso de prueba 2 (solo factorización):**  
A = [[−2,4,−1],[4,−5,4],[−6,−3,−14]]  
Resultado esperado: U = [[−2,4,−1],[0,3,2],[0,0,−1]], L = [[1,0,0],[−2,1,0],[3,−5,1]].

### RF-05 — Método de Jacobi
- Fórmula: Xᵢ^(k+1) = (Bᵢ − Σⱼ≠ᵢ Aᵢⱼ·Xⱼ^(k)) / Aᵢᵢ
- Entradas adicionales: vector inicial X⁰ (por defecto ceros), tolerancia, máximo
  de iteraciones.
- Verificar dominancia diagonal: |aᵢᵢ| > Σⱼ≠ᵢ|aᵢⱼ|. Si falla, mostrar advertencia
  y ofrecer botón "Intentar reordenar filas".
- Tabla de iteraciones con columnas: k, X₁, X₂, …, Xₙ, error de cada variable.
- Error relativo porcentual por variable: |xₙₑᵥₒ − xₐₙₜ| / |xₙₑᵥₒ| · 100.
- Criterio de parada: maxᵢ |xᵢ^k − xᵢ^(k-1)| ≤ ε. Selector para elegir entre
  error porcentual y tolerancia absoluta.
- Parar solo cuando **todas** las variables cumplen el criterio.

**Caso de prueba:**  
6x − 2y + z = 4.6; −2x + 5y = 8.7; x + 4z = 14.5, X⁰ = (0,0,0).  
Iteración 1 ≈ (0.7667, 1.74, 3.625); iteración 2 ≈ (0.7425, 2.0467, 3.4333).  
Solución exacta: (0.9, 2.1, 3.4).

### RF-06 — Método de Gauss-Seidel
- Fórmula: Xᵢ^(k+1) = (Bᵢ − Σⱼ<ᵢ Aᵢⱼ·Xⱼ^(k+1) − Σⱼ>ᵢ Aᵢⱼ·Xⱼ^(k)) / Aᵢᵢ
- Mismas entradas, validaciones y tabla que Jacobi.
- Modo de comparación: ejecutar Jacobi y Gauss-Seidel sobre el mismo sistema
  y mostrar cuántas iteraciones necesita cada uno.

**Caso de prueba:** mismo que Jacobi.

### RF-07 — Método SOR (opcional)
- Fórmula: Xᵢ^(k+1) = (1−ω)·Xᵢ^(k) + (ω/Aᵢᵢ)·[Bᵢ − Σⱼ<ᵢ Aᵢⱼ·Xⱼ^(k+1) − Σⱼ>ᵢ Aᵢⱼ·Xⱼ^(k)]
- Entrada: parámetro ω con validación 0 < ω < 2.
- Aviso contextual: ω = 1 → Gauss-Seidel; ω < 1 → subrelajación; ω > 1 → sobrerrelajación.
- Criterio de parada: maxᵢ |xᵢ^k − xᵢ^(k-1)| < tolerancia, con opción "exactitud
  de N decimales".

**Caso de prueba:**  
4x₁+3x₂=24; 3x₁+4x₂−x₃=30; −x₂+4x₃=−24, ω=1.25, X⁰=(1,1,1).  
Solución: (3, 4, −5).

### RF-08 — Newton-Raphson para sistemas no lineales 2×2
- El usuario escribe f₁(x,y) y f₂(x,y) como texto en la forma f(x,y) = 0.
- Aclaración en pantalla: cada ecuación debe pasarse al lado derecho (= 0).
- Funciones aceptadas: sin, cos, exp, ln, sqrt, potencias (^), operaciones básicas.
- Calcular el jacobiano simbólicamente con math.js; mostrarlo renderizado
  antes de iterar. Si el cálculo simbólico falla, usar derivadas numéricas.
- Invertir J con la fórmula 2×2: J⁻¹ = (1/det)·[[d,−b],[−c,a]].
- Si |det(J)| < ε_mach, detener y avisar "Jacobiano singular".
- Entradas adicionales: x₀, y₀, tolerancia, máximo de iteraciones, unidad
  angular (radianes / grados).
- Tabla de iteraciones con columnas: k, xₖ, yₖ, f₁, f₂, det(J), error.
- Mostrar por iteración: F(xₖ), J(xₖ), J⁻¹, paso Δx = J⁻¹·F, error max|Δx|.
- Parar cuando el error ≤ tolerancia.

**Caso de prueba principal:**  
f₁ = x² + xy − 10; f₂ = y + 3xy² − 57, X⁰ = (1.5, 3.5).  
Iteración 1: F = [−2.5, 1.625], J = [[6.5,1.5],[36.75,32.5]], x₁ ≈ (2.036, 2.844).  
Converge a (2, 3).

**Otros ejemplos precargables:**
- x²+y³−5=0 y x·sin(x)−y·cos(x)−1=0, X⁰=(1,1).
- x²+y²−4=0 y eˣ−y−1=0, X⁰=(1,1).
- 2cos(θ₁)−√2·cos(θ₂)−1=0 y 2sin(θ₁)−√2·sin(θ₂)+1=0, X⁰=(π/9, π/6).

---

## 3. Requerimientos no funcionales

### RNF-01 — Rendimiento
- El cálculo para n ≤ 6 y ≤ 1000 iteraciones debe completarse en < 1 s en
  hardware moderno.

### RNF-02 — Usabilidad
- Diseño responsivo (móvil, tablet, escritorio).
- Tipografía legible; contraste WCAG AA.
- Mensajes de error claros en español, sin jerga técnica innecesaria.
- Las matrices y vectores se renderizan con KaTeX.

### RNF-03 — Mantenibilidad
- Lógica numérica separada en `/src/methods/`; interfaz en `/src/components/`.
- Código comentado en español.
- Pruebas unitarias con Vitest para cada método (al menos el caso de prueba
  definido en estos requerimientos).

### RNF-04 — Portabilidad
- Sitio 100 % estático: desplegable en Vercel, Netlify o GitHub Pages sin
  configuración de servidor.

### RNF-05 — Manejo de errores
- División por cero en pivote o diagonal: mensaje descriptivo + sugerencia.
- Jacobiano singular: detener iteración + mensaje.
- Expresión no parseable: resaltar campo + mensaje.
- No convergencia al llegar al máximo de iteraciones: advertencia con los
  últimos valores obtenidos.
- Divergencia (‖x‖ crece sin control, p. ej. > 1e10): detener + avisar.
- Entrada vacía o no numérica: bloquear el botón Resolver.

---

## 4. Restricciones

- Sin backend: todo el cálculo ocurre en el navegador.
- Idioma de la interfaz: español.
- Stack: React 18 + Vite + TypeScript, Tailwind CSS, math.js, KaTeX, Vitest.
- Compatibilidad: últimas dos versiones de Chrome, Firefox, Edge y Safari.
