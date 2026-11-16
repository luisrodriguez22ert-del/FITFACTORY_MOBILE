import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import {
  loginService,
  registerService,
  forgotPasswordService,
  verifyCodeService,
  type ForgotPasswordPayload,
  type VerifyOtpPayload,
} from '../services/authService';
import type {
  LoginRequestDTO,
  RegisterRequestDTO,
  SessionUser,
  AuthResponseDTO,
} from '../types/auth';

/** Convierte el AuthResponseDTO del backend al SessionUser del store */
function toSessionUser(data: AuthResponseDTO): SessionUser {
  return {
    id: data.id,
    nombre: data.nombre,
    email: data.email,
    telefono: null,
    roles: data.roles,
    planMembresia: data.planMembresia,
    membresiaActiva: data.membresiaActiva,
    fotoUrl: null,
    peso: data.peso,
    altura: data.altura,
    imc: data.imc,
    objetivoFitness: data.objetivoFitness,
  };
}

/** Login: llama al backend, persiste sesión y redirige. */
export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (payload: LoginRequestDTO) => loginService(payload),
    onSuccess: async (data) => {
      await setAuth(toSessionUser(data), data.token);
      router.replace('/(tabs)/principal');
    },
  });
}

/** Registro: llama al backend, persiste sesión y redirige. */
export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (payload: RegisterRequestDTO) => registerService(payload),
    onSuccess: async (data) => {
      await setAuth(toSessionUser(data), data.token);
      router.replace('/(tabs)/principal');
    },
  });
}

/** "Olvidé mi contraseña": envía el OTP y PASA el email a la siguiente pantalla. */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => forgotPasswordService(payload),
    onSuccess: (_data, vars) => {
      router.push({ pathname: '/verificacion', params: { email: vars.email } });
    },
  });
}

/** Verifica el OTP y PASA email + código a la pantalla de nueva contraseña. */
export function useVerifyCode() {
  return useMutation({
    mutationFn: (payload: VerifyOtpPayload) => verifyCodeService(payload),
    onSuccess: (_data, vars) => {
      router.push({
        pathname: '/nuevaContrasena',
        params: { email: vars.email, codigo: vars.codigo },
      });
    },
  });
}

/** Logout: limpia sesión. */
export function useLogout() {
  return useAuthStore((s) => s.logout);
}
