import { http } from './client';

export const emailApi = {
  sendTestAttachment: (body) => http.post('/test-email', body),
};

// Reads a File into the base64 string ASP.NET expects for a byte[] body field.
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
