import { apiClient } from '../lib/apiClient';
import type { RutinaDTO } from '../types/rutinas.types';

export async function getMiRutina(): Promise<RutinaDTO[]> {
  const { data } = await apiClient.get<RutinaDTO[]>('/rutinas/mi-rutina');
  return data;
}
