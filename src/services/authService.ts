import { apiClient } from '../lib/apiClient';
import type {
  AuthResponseDTO,
  LoginRequestDTO,
  RegisterRequestDTO,
  UsuarioPerfilDTO,
} from '../types/auth';

export interface ActualizarPerfilRequest {
  nombre: string;
  telefono: string | null;
  peso: number | null;
  altura: number | null;
  objetivoFitness: string | null;
}

// Contratos EXACTOS del backend (AuthController):
//   forgot-password → { email }
//   verify-otp      → { email, codigo }
//   reset-password  → { email, codigo, nuevaPassword }
export interface ForgotPasswordPayload { email: string }
export interface VerifyOtpPayload { email: string; codigo: string }
export interface ResetPasswordPayload { email: string; codigo: string; nuevaPassword: string }

/** POST /api/auth/login */
export async function loginService(payload: LoginRequestDTO): Promise<AuthResponseDTO> {
  const { data } = await apiClient.post<AuthResponseDTO>('/auth/login', payload);
  return data;
}

/** POST /api/auth/register */
export async function registerService(payload: RegisterRequestDTO): Promise<AuthResponseDTO> {
  const { data } = await apiClient.post<AuthResponseDTO>('/auth/register', payload);
  return data;
}

/**
 * GET /api/usuarios/me
 * OJO: este endpoint NO existía en el backend original (ver backend/PARCHES_BACKEND.md).
 * Hoy ninguna pantalla lo usa.
 */
export async function getMiPerfil(): Promise<UsuarioPerfilDTO> {
  const { data } = await apiClient.get<UsuarioPerfilDTO>('/usuarios/me');
  return data;
}

/** POST /api/auth/forgot-password — envía OTP de 6 dígitos al correo */
export async function forgotPasswordService(payload: ForgotPasswordPayload): Promise<void> {
  await apiClient.post('/auth/forgot-password', payload);
}

/** POST /api/auth/verify-otp — valida el OTP sin cambiar la contraseña */
export async function verifyCodeService(payload: VerifyOtpPayload): Promise<void> {
  await apiClient.post('/auth/verify-otp', payload);
}

/** POST /api/auth/reset-password — valida OTP y cambia la contraseña */
export async function resetPasswordService(payload: ResetPasswordPayload): Promise<void> {
  await apiClient.post('/auth/reset-password', payload);
}

/** PUT /api/usuarios/perfil */
export async function actualizarPerfil(payload: ActualizarPerfilRequest): Promise<UsuarioPerfilDTO> {
  const { data } = await apiClient.put<UsuarioPerfilDTO>('/usuarios/perfil', payload);
  return data;
}

/** @deprecated Usa las funciones nombradas. */
export const authService = {
  login: loginService,
  register: registerService,
  getMiPerfil,
  getProfile: getMiPerfil,
};
