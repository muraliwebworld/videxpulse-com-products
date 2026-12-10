import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const qrCore = require('./qr-core.cjs') as {
  generateQrSvg: (text: string, opts?: { pixelSize?: number }) => string;
};

export function generateQrSvg(text: string, pixelSize = 220): string {
  return qrCore.generateQrSvg(text, { pixelSize });
}
