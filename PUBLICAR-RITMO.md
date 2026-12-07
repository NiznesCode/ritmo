# Publicar Ritmo con Firebase y GitHub Pages

El proyecto `ritmo-79f83` está en el plan Spark. Se registró la aplicación «Ritmo Web y Android», se habilitó el acceso con correo y contraseña y se creó Firestore Standard en Madrid. Las reglas de acceso por propietario están publicadas. La preparación local usa la configuración pública de esa aplicación desde `.env`.

## Preparar el proyecto Firebase

1. Crea un proyecto en el plan Spark y añade una aplicación web en la configuración del proyecto.
2. En Authentication, activa Correo electrónico/contraseña. En las plantillas, revisa los mensajes de verificación y recuperación. En Dominios autorizados, añade el dominio de GitHub Pages, por ejemplo `niznescode.github.io`.
3. Crea una base Cloud Firestore en modo nativo. Publica [firestore.rules](firestore.rules) y [firestore.indexes.json](firestore.indexes.json) con `npx firebase-tools deploy --only firestore --project ID_DEL_PROYECTO`. Ejecuta antes `npx firebase-tools login` si la CLI solicita autenticarte. La app solo puede leer y escribir el documento de Gimnasio de su propia cuenta con el correo verificado.
4. Copia de la configuración de la aplicación web los campos públicos `apiKey`, `authDomain`, `projectId` y `appId`. Usa estos mismos valores en web y Android. El archivo `.env.example` muestra el formato.

Guías oficiales de [inicio con Firebase para web](https://firebase.google.com/docs/web/setup), [acceso por correo y contraseña](https://firebase.google.com/docs/auth/web/password-auth) y [reglas de Firestore](https://firebase.google.com/docs/firestore/security/get-started).

## Publicar la web

En un repositorio público, GitHub Pages está disponible con GitHub Free. En Settings → Pages, selecciona GitHub Actions. En Settings → Secrets and variables → Actions → Variables, crea `RITMO_FIREBASE_CONFIG` con los cuatro campos públicos en un objeto JSON. Ejecuta el flujo **Publicar Ritmo** desde Actions. Este flujo publica solo `dist/pages` y comprueba que la configuración de Firebase esté presente. [Guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Para preparar la web localmente, ejecuta `npm ci` y `npm run build:pages`. Una compilación local sin configuración de Firebase permite utilizar Ritmo en el navegador sin cuenta.

## Preparar Android y comprobar el acceso

Con `RITMO_FIREBASE_CONFIG` en el archivo `.env` local, ejecuta `npm run android:prepare`. El parche de `dist/android-patch` contiene la misma configuración y el mismo código de Gimnasio que la web. Aplícalo y compila el APK con el procedimiento del proyecto Android.

Para comprobar la beta, crea una cuenta de prueba desde la web, verifica el correo, registra una sesión de Gimnasio y abre Ritmo en Android con la misma cuenta. Prueba también el cierre de sesión y la recuperación de contraseña. El alias se usa como nombre visible de la cuenta y el correo para entrar.

La prueba local de Firebase se ejecuta con `npx firebase-tools emulators:exec --only auth,firestore --project demo-ritmo "node tests/firebase-emulator.js"`. Comprueba la verificación simulada, la recuperación de datos en otra sesión, el control de revisiones y el aislamiento entre cuentas.

La primera versión sincroniza un documento de hasta 800.000 bytes por cuenta. Si se alcanza el límite, las series pueden seguir guardándose en el dispositivo y exportarse desde Gimnasio. El correo semanal pertenece al servicio anterior y queda pendiente de conectar a Firebase.
