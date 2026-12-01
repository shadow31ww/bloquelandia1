BLOQUELANDIA MULTIJUGADOR - Render

Archivos:
- index.html: juego original con menú multijugador añadido.
- server.js: servidor de salas privadas WebSocket.
- package.json: dependencia ws y comando de inicio.
- render.yaml: configuración de Render.

DESPLIEGUE
1. Descomprime este ZIP.
2. Sube los CUATRO archivos a la raíz de un repositorio GitHub.
3. En Render elige New + > Web Service y conecta ese repositorio.
4. Render detectará render.yaml. Si pide los comandos:
   Build Command: npm install
   Start Command: npm start
5. Despliega y espera a que el servicio quede Live.
6. Abre la URL HTTPS de Render. El HTML se sirve desde el mismo servidor.

USO
1. Abre la URL en ambos equipos.
2. En el anfitrión: Jugar > selecciona un mundo > Multijugador > Crear sala con este mundo.
3. Escribe una contraseña y pulsa Crear sala con un mundo.
4. El invitado: Multijugador > escribe el código y la misma contraseña > Unirse.
5. La sala admite un anfitrión y un invitado. Si el anfitrión se desconecta, se cierra.

NOTAS IMPORTANTES
- Ambos navegadores deben tener conexión a Internet.
- Three.js se carga desde cdnjs, por lo que también requiere Internet.
- Los mundos se generan localmente con la misma semilla; se transmiten las modificaciones de bloques y posiciones de jugadores.
- Esta primera versión sincroniza bloques y posición básica. No sincroniza inventarios, criaturas, cofres, cultivos, clima ni todos los estados de supervivencia.
- El servicio gratuito de Render puede dormir tras inactividad; al reactivarse puede tardar.
