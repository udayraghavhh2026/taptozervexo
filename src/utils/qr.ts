import QRCode from 'qrcode';

export async function generateQrDataUrl(text: string, cardId: string, serialNumber: string, width = 300): Promise<string> {
  try {
    // Generate QR code as data URL
    const qrDataUrl = await QRCode.toDataURL(text, {
      width,
      margin: 2,
      color: {
        dark: '#0B1F3A',
        light: '#FFFFFF',
      },
    });

    // Create a canvas to draw the QR code + text label underneath
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return qrDataUrl;

    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = qrDataUrl;
    });

    const padding = 20;
    const footerHeight = 55;
    canvas.width = img.width + padding * 2;
    canvas.height = img.height + padding + footerHeight;

    // Background fill white
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw QR code image
    ctx.drawImage(img, padding, padding);

    // Draw text underneath
    ctx.fillStyle = '#05070A';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ID: ${cardId} (${serialNumber})`, canvas.width / 2, img.height + padding + 28);

    ctx.fillStyle = '#64748B';
    ctx.font = '12px sans-serif';
    ctx.fillText('TaptoZervexo NFC', canvas.width / 2, img.height + padding + 48);

    return canvas.toDataURL('image/png');
  } catch (err) {
    console.error('Error generating QR code with label:', err);
    return '';
  }
}
