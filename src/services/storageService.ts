import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../config/firebase';
import { compressImage } from '../utils/imageProcessor';

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read photograph data.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadComplaintPhotographs(
  complaintId: string,
  files: File[]
): Promise<string[]> {
  if (files.length === 0) return [];

  const urls: string[] = [];
  for (let idx = 0; idx < files.length; idx += 1) {
    const file = files[idx];
    const isAlreadyCompactJpeg =
      file.type === 'image/jpeg' && file.size > 0 && file.size <= 350 * 1024;

    const uploadBlob: Blob = isAlreadyCompactJpeg
      ? file
      : (await compressImage(file, 800, 0.7)).blob;
    const filename = `photo_${idx + 1}_${Date.now()}.jpg`;

    try {
      const storageRef = ref(storage, `complaints/${complaintId}/${filename}`);
      await uploadBytes(storageRef, uploadBlob, {
        contentType: 'image/jpeg',
      });
      const downloadUrl = await getDownloadURL(storageRef);
      urls.push(downloadUrl);
      continue;
    } catch (storageErr) {
      console.warn('Firebase Storage upload unavailable, trying fallback:', storageErr);
    }

    // Try backend /api/uploads only if a Node.js backend is active (returns JSON, not SPA HTML)
    try {
      const dataUrl = await fileToDataUrl(uploadBlob);
      const response = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, complaintId }),
      });
      const contentType = response.headers.get('content-type') || '';

      if (response.ok && contentType.includes('application/json')) {
        const payload = (await response.json()) as { url?: string };
        if (payload.url) {
          urls.push(payload.url);
          continue;
        }
      }
    } catch {
      // Static hosting (e.g. Vercel) has no /api/uploads backend; fall through to compact data URL
    }

    // Final fallback for static deployments: compact thumbnail data URL stored with the complaint
    const compact = await compressImage(file, 480, 0.55);
    urls.push(compact.dataUrl);
  }

  return urls;
}
