import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Guarda un CSV en la caché y abre el menú de compartir de Android (Drive, correo, Archivos…).
 * Devuelve false si el móvil no puede compartir archivos.
 */
export async function shareCsv(name: string, content: string): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Exportar historial' });
  return true;
}
