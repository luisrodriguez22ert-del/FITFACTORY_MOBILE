import { Redirect } from 'expo-router';

export default function Index() {
  // Cambia '/presentacion' por la ruta de la pantalla que debe verse primero
  return <Redirect href="/presentacion" />;
}