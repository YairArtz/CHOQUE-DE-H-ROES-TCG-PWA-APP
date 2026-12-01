# Academia Heróica · Distrito Convergente (R19B)

Módulo independiente de la Academia Heróica de la aplicación principal.

- `servicio-r19.js`: adaptador al ciclo de suspensión, retorno y guardado de la aventura.
- `academia-r19.js`: lógica y presentación de la trivia (carga bajo demanda).
- `academia-r19.css`: estilos aislados, no modifica CSS global.
- `preguntas-r19.json`: banco de preguntas del reglamento estándar. Cada entrada tiene `id` único, `pregunta`, cuatro `opciones` distintas, `correcta` (índice de 0 a 3) y `explicacion`. El orden de opciones se baraja al iniciar.

El banco se puede editar sin reconstruir el PCK. Con cada publicación, mantener los marcadores de versión coherentes en el cargador, los recursos del módulo y el service worker para no mezclar copias antiguas. No cambiar el campo `correcta` sin verificar el orden de opciones. Fuente: `reglamento.html`.

Una prueba completa con recompensa por fecha real de Ciudad de México y ranura de aventura. Las repeticiones son prácticas sin premios. La recompensa se guarda con la moneda de aventura mediante una escritura local; se intenta la sincronización normal de la partida si corresponde. No hay un sistema de economía autoritativa nuevo en Firebase. Los archivos no deben contener scripts de otras academias.
