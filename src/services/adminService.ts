import { apiClient } from '../lib/apiClient';

export interface UsuarioAdminDTO {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  roles: string[];
  estadoActivo: boolean;
  membresiaActiva?: boolean;
  planMembresia?: string;
  fechaCreacion: string;
}

export async function listarUsuariosAdmin(): Promise<UsuarioAdminDTO[]> {
  // El backend devuelve Page<UsuarioAdminResponse> (objeto con .content), no un array.
  const { data } = await apiClient.get<any>('/admin/usuarios', {
    params: { size: 200, sort: 'id,desc' },
  });
  return Array.isArray(data) ? data : (data?.content ?? []);
}

export async function toggleEstadoUsuario(id: number): Promise<void> {
  await apiClient.patch(`/admin/usuarios/${id}/toggle-estado`);
}

export async function actualizarRolUsuario(id: number, rol: string): Promise<void> {
  await apiClient.put(`/admin/usuarios/${id}/rol`, { rol });
}

/** PATCH /api/admin/usuarios/{id}/toggle-membresia — activa o desactiva la membresía */
export async function toggleMembresiaUsuario(id: number, plan?: string): Promise<void> {
  await apiClient.patch(`/admin/usuarios/${id}/toggle-membresia`, null, {
    params: plan ? { plan } : undefined,
  });
}
