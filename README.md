# FitFactory Mobile

App móvil de **FitFactory Fitness Club** (Los Olivos, Lima) para gestionar reservas de clases, pase de acceso por QR,
rutinas y asistencias. Forma parte del proyecto *Transformación Digital del Proceso de Citas y Reservas mediante
Cloud Computing* (curso Innovación y Transformación Digital, UTP).

La app y el **panel web** de recepción comparten el mismo backend y la misma base de datos.

## Funcionalidades

| Rol | Qué puede hacer |
|---|---|
| **Cliente** | Registrarse e iniciar sesión · ver clases y reservar/cancelar · calendario de reservas · pase de acceso con QR renovable · rutinas y sesiones de entrenamiento · historial de asistencias · editar perfil (peso, altura, IMC, objetivo) · recordatorios de clase · recuperar contraseña con código OTP por correo |
| **Entrenador** | Escanear el QR de acceso · asignar y ver rutinas |
| **Admin** | Escanear el QR de acceso · listar usuarios · activar/desactivar cuentas · activar/desactivar membresías |

## Tecnologías

Expo (React Native) + TypeScript · Expo Router · TanStack Query · Zustand · Axios · expo-secure-store ·
expo-camera · expo-notifications · react-native-qrcode-svg.
Backend: Spring Boot 3 (Java 21) + MySQL, desplegado en Render. Seguridad con JWT.

## Estructura

```
app/        Pantallas (Expo Router). (tabs)/ = pantallas con sesión iniciada
components/ Componentes reutilizables (pase QR, tarjetas, etc.)
services/   Llamadas a la API (auth, reservas, accesos, rutinas, entrenamientos, admin)
hooks/      Hooks de autenticación y tema
store/      Estado global de sesión (Zustand)
lib/        Cliente HTTP (apiClient), almacenamiento seguro, manejo de errores y alertas
types/      Tipos TypeScript de los DTO del backend
```

## Puesta en marcha

```bash
git clone <URL-DEL-REPOSITORIO>
cd fitfactory-mobile
npm install
cp .env.example .env        # en Windows: copy .env.example .env
npx expo start -c
```

- Escanea el QR de la terminal con **Expo Go** (celular y PC en la misma red Wi-Fi).
  Si no conecta, usa `npx expo start --tunnel`.
- Presiona `w` para abrirla en el navegador (la cámara del escáner funciona mejor en el celular).

### Variables de entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | URL base del backend (debe terminar en `/api`) | `https://fitfactorybackend.onrender.com/api` |

> El backend está en el plan gratuito de Render: la primera petición tras un rato de inactividad
> puede tardar hasta un minuto en responder mientras el servidor despierta.

## Generar el APK (Android)

Requiere una cuenta gratuita en [expo.dev](https://expo.dev).

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Al terminar (10–20 min), EAS entrega un enlace para descargar el `.apk`. Instálalo en el celular
habilitando "instalar apps de orígenes desconocidos". El perfil `preview` de `eas.json` ya apunta al backend de Render.

Antes del primer build verifica en `app.json`:

```json
{
  "expo": {
    "name": "FitFactory",
    "slug": "fitfactory-mobile",
    "android": { "package": "com.fitfactory.mobile" }
  }
}
```

## Pruebas rápidas del flujo completo

1. Crear cuenta (marcar el consentimiento de datos) → entra a la pantalla principal.
2. Abrir **Tu Acceso QR** → un admin lo escanea desde la pestaña Escáner → *Acceso denegado: membresía inactiva*.
3. Un admin activa la membresía en la pestaña **Usuarios** → el cliente vuelve a iniciar sesión → *Acceso permitido*.
4. **Reservas**: reservar y cancelar una clase (creada antes desde el panel web) · **Calendario**: ver la reserva en su día.
5. **Asistencias**: aparece el ingreso registrado.

## Protección de datos

El registro exige consentimiento expreso para el tratamiento de datos personales (Ley N.° 29733).
Las contraseñas se guardan con hash en el backend, la sesión del celular en almacenamiento seguro y el acceso a
rutas privadas requiere JWT.

## Equipo

- Rodríguez Tapullima, Luis Enrique — U18208103
- Sánchez Hermenegildo, Gabriel — U23214430
- Sánchez Ruiz, Manuel — U22323717

Docente: Richard Enrique Camán Sánchez · Universidad Tecnológica del Perú · 2026
