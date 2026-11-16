/**
 * Tipos derivados del contrato de integración con el backend Spring Boot.
 * Refleja exactamente los DTOs de AuthResponse y UsuarioPerfilResponse.
 */

export type Rol = 'ROLE_CLIENTE' | 'ROLE_ADMIN' | 'ROLE_ENTRENADOR';

/**
 * Respuesta del backend en login y registro exitosos.
 * Espejo exacto de AuthResponse.java
 */
export interface AuthResponseDTO {
  token: string;
  tipo: string;       // "Bearer"
  id: number;
  nombre: string;
  email: string;
  roles: Rol[];       // lista, ej: ["ROLE_CLIENTE"]
  planMembresia: string;
  membresiaActiva: boolean;
  peso?: number;
  altura?: number;
  imc?: number;
  objetivoFitness?: string;
}

/** Payload que enviamos al backend para iniciar sesión. */
export interface LoginRequestDTO {
  email: string;
  password: string;
}

/** Payload que enviamos al backend para registrarse. */
export interface RegisterRequestDTO {
  nombre: string;
  email: string;
  password: string;
}

/** Payload para recuperar contraseña (envío de código). */
export interface ForgotPasswordRequestDTO {
  contacto: string;
}

/** Payload para verificar código OTP. */
export interface VerifyCodeRequestDTO {
  contacto: string;
  codigo: string;
}

/** Payload para establecer nueva contraseña. */
export interface ResetPasswordRequestDTO {
  contacto: string;
  codigo: string;
  nuevaPassword: string;
}

/**
 * Respuesta del endpoint GET /api/usuarios/me.
 * Espejo exacto de UsuarioPerfilResponse.java
 */
export interface UsuarioPerfilDTO {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  roles: Rol[];
  planMembresia: string;
  membresiaActiva: boolean;
  fotoUrl: string | null;
  peso?: number;
  altura?: number;
  imc?: number;
  objetivoFitness?: string;
}

/**
 * Datos del usuario que persisten en el store global (Zustand + SecureStore).
 * Incluye todos los campos necesarios para mostrar el perfil sin llamadas extra.
 */
export interface SessionUser {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  roles: Rol[];
  planMembresia: string;
  membresiaActiva: boolean;
  fotoUrl: string | null;
  peso?: number;
  altura?: number;
  imc?: number;
  objetivoFitness?: string;
}
