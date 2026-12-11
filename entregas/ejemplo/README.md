# Proyecto de ejemplo · Aprendizaje Autónomo 1 → Aprendizaje Autónomo 2 → Evaluación en Contacto con el Docente

**Prácticas y Herramientas de Big Data** · Ejemplo de referencia de los tres trabajos del curso, hecho con un mismo dataset.

> **Úsalo para comparar, no para copiar.** Este ejemplo muestra qué se espera en cada criterio de la rúbrica. Tu trabajo se hace con **tu** dataset, y la reflexión se califica por cuánto habla de **tus** resultados: una respuesta que valdría para cualquier dataset baja de nivel.

## El dataset

*Auto MPG* (Quinlan, 1993; repositorio UCI, licencia CC BY 4.0). Tiene 398 modelos de autos vendidos entre 1970 y 1982. Cumple lo que pide la guía del Aprendizaje Autónomo 1:
- **Una variable categórica con pocas clases**: el origen (Estados Unidos, Europa, Japón). Se usa para KNN.
- **Dos variables numéricas relacionadas**: el peso y el rendimiento de combustible (km/L). Se usan para la regresión.

## Archivos

| Trabajo | Notebook | PDF | Qué muestra |
|---|---|---|---|
| Aprendizaje Autónomo 1 | [aa1-autos.ipynb](https://github.com/carlosandresat/uide-big-data-online/blob/main/entregas/ejemplo/aa1-autos.ipynb) | [aa1-autos.pdf](https://carlosandresat.github.io/uide-big-data-online/entregas/ejemplo/aa1-autos.pdf) | Series, DataFrames, carga y exploración, `.loc` e `.iloc`, las 5 preguntas |
| Aprendizaje Autónomo 2 | [aa2-autos.ipynb](https://github.com/carlosandresat/uide-big-data-online/blob/main/entregas/ejemplo/aa2-autos.ipynb) | [aa2-autos.pdf](https://carlosandresat.github.io/uide-big-data-online/entregas/ejemplo/aa2-autos.pdf) | KNN (`k` = 3, 74,5 % en prueba) y regresión (R² = 0,668), las 4 preguntas y un registro de correcciones |
| Evaluación en Contacto con el Docente | [ecd-autos.ipynb](https://github.com/carlosandresat/uide-big-data-online/blob/main/entregas/ejemplo/ecd-autos.ipynb) | [informe-ecd.pdf](https://carlosandresat.github.io/uide-big-data-online/entregas/ejemplo/informe-ecd.pdf) (4 páginas) | `df_final`, carga en MongoDB, 4 consultas, reflexión y referencias |
| JSON insertado (opcional) | [autos_predicciones.json](https://carlosandresat.github.io/uide-big-data-online/entregas/ejemplo/autos_predicciones.json) | — | Los 392 documentos que se cargan en MongoDB |

Cada notebook tiene un botón **«Abrir en Colab»** y corre de principio a fin.

**Sobre MongoDB:** las salidas publicadas de la Evaluación en Contacto con el Docente salen de un *cluster* gratuito de MongoDB Atlas (M0). La contraseña nunca estuvo en el notebook. Sin URI, el notebook usa `mongomock`, un simulador que sirve solo para practicar: **en tu trabajo, la conexión tiene que ser a un MongoDB real** (Atlas o local). Pega tu URI en la celda de la sección 4; el resto del código no cambia.

## Dónde se cumple cada criterio de la rúbrica

### Aprendizaje Autónomo 1

| Criterio | Dónde |
|---|---|
| Configuración del entorno | Sección 1: importaciones y versiones; el notebook corre completo |
| Series y DataFrames | Secciones 2 y 3: Series con etiquetas y sus cuatro atributos; DataFrame desde la Series, desde un diccionario y desde un *array* |
| Carga y exploración del CSV | Sección 4: `read_csv`, `.head()`, `.info()`, `.shape`, `.describe()`, revisión de faltantes y el párrafo que describe el dataset |
| Selección y filtrado | Secciones 5 y 6: columna como Series y como DataFrame, varias columnas, filtros con `&` y `\|` usando `.loc`, `.iloc` con *slicing* |
| Documento y respuestas | PDF exportado del notebook; las 5 respuestas usan ejemplos del propio dataset |

### Aprendizaje Autónomo 2

| Criterio | Dónde |
|---|---|
| Implementación de modelos | `k` elegido con validación cruzada (1.4); exactitud y matriz de confusión en prueba (1.5); ecuación, R² y correlación (parte 2) |
| Preparación y limpieza | Sección 1: faltantes tratados y justificados; variables justificadas (1.1); separación estratificada (1.2); escalado ajustado solo con entrenamiento (1.3) |
| Visualización e interpretación | Curva de `k`, matriz, dispersión por clase y `regplot`, con ejes rotulados y un párrafo de lectura con cifras cada uno |
| Reflexión crítica | Las 4 respuestas citan los resultados propios: `k` = 3, 74,5 %, Europa 47 %, R² 0,668, 1,40 km/L |
| Presentación | Ordenado por partes, comentado, ejecutado y exportado a PDF |

### Evaluación en Contacto con el Docente

| Criterio | Dónde |
|---|---|
| Preparación y consolidación | Sección 2: un solo `df_final` con originales, predicción KNN, predicción y residuo de la regresión; sin nulos; métricas globales en una colección aparte |
| Carga en MongoDB | Sección 4: contraseña con `getpass`, colección vaciada antes de insertar, conteo igual a las filas |
| Consultas e interpretación | Sección 5: total, filtro por clase predicha, umbral de residuo y una agregación; cada una con su utilidad |
| Calidad del código | Funciones (`cargar_autos`, `entrenar_knn`, `entrenar_regresion`, `mostrar`), secciones numeradas y comentarios |
| Reflexión crítica | Sección 6 e informe: cada respuesta usa lo que pasó en este proyecto |
| Presentación del notebook e informe | Informe de 4 páginas con introducción, desarrollo técnico, resultados con capturas, reflexión y referencias |
| Referencias APA y entrega completa | Referencias APA 7 en los tres trabajos; anexos (Aprendizaje Autónomo 1 y 2 corregidos) y JSON |
