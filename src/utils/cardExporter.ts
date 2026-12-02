import { ReferenceBatch } from '../types/ebranch';
import { formatCurrency, formatTimestampId } from './formatters';

export function downloadReferenceCardPng(
  batch: ReferenceBatch,
  qrCanvasElement: HTMLCanvasElement | null
): void {
  const bniLogo = new Image();
  bniLogo.crossOrigin = 'anonymous';
  bniLogo.onload = () => renderAndDownloadCard(batch, qrCanvasElement, bniLogo);
  bniLogo.onerror = () => renderAndDownloadCard(batch, qrCanvasElement, null);
  bniLogo.src = '/logo-bni.png';
}

function renderAndDownloadCard(
  batch: ReferenceBatch,
  qrCanvasElement: HTMLCanvasElement | null,
  bniLogo: HTMLImageElement | null
): void {
  const width = 900;
  const itemPreviewCount = Math.min(batch.items.length, 4);
  const height = 1040 + itemPreviewCount * 68;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F7F8FA';
  ctx.fillRect(0, 0, width, height);

  const pad = 40;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, pad, pad, cardW, cardH, 32);
  ctx.fill();
  ctx.strokeStyle = '#E8ECEF';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Signature wondr bright turquoise header band
  ctx.save();
  roundRectTop(ctx, pad, pad, cardW, 148, 32);
  ctx.clip();
  const grad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + 148);
  grad.addColorStop(0, '#EBFDFC');
  grad.addColorStop(0.65, '#D4F7F5');
  grad.addColorStop(1, '#FFF4E8');
  ctx.fillStyle = grad;
  ctx.fillRect(pad, pad, cardW, 148);
  ctx.restore();

  // Top hairline accent
  ctx.fillStyle = '#3FD8D4';
  ctx.fillRect(pad, pad, cardW * 0.65, 6);
  ctx.fillStyle = '#FF8500';
  ctx.fillRect(pad + cardW * 0.65, pad, cardW * 0.35, 6);

  // Stacked "digibranch / by [Logo BNI]" lockup
  ctx.fillStyle = '#FF8500';
  ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('digi', pad + 40, pad + 80);
  const digiW = ctx.measureText('digi').width;
  ctx.fillStyle = '#005E6A';
  ctx.fillText('branch', pad + 40 + digiW, pad + 80);
  const fullW = digiW + ctx.measureText('branch').width;

  if (bniLogo && bniLogo.naturalWidth > 0) {
    const logoH = 26;
    const logoW = (bniLogo.naturalWidth / bniLogo.naturalHeight) * logoH;
    const logoX = pad + 40 + fullW - logoW;
    ctx.fillStyle = '#757575';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('by', logoX - 28, pad + 118);
    ctx.drawImage(bniLogo, logoX, pad + 97, logoW, logoH);
  } else {
    ctx.fillStyle = '#757575';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('by BNI', pad + 40, pad + 114);
  }

  const badgeText = batch.channel === 'wondr' ? 'WONDR BY BNI' : 'LAYANAN WEB';
  ctx.fillStyle = batch.channel === 'wondr' ? '#005E6A' : '#FF8500';
  roundRect(ctx, width - pad - 236, pad + 52, 196, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, width - pad - 138, pad + 80);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#EBFDFC';
  roundRect(ctx, pad + 40, pad + 180, cardW - 80, 134, 22);
  ctx.fill();
  ctx.strokeStyle = '#3FD8D4';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#757575';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KODE REFERENSI TRANSAKSI', width / 2, pad + 218);

  ctx.fillStyle = '#005E6A';
  ctx.font = '800 56px "JetBrains Mono", monospace';
  ctx.fillText(batch.referenceCode, width / 2, pad + 286);

  const qrSize = 250;
  const qrX = (width - qrSize) / 2;
  const qrY = pad + 344;

  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 22);
  ctx.fill();
  ctx.strokeStyle = '#E8ECEF';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (qrCanvasElement) {
    ctx.drawImage(qrCanvasElement, qrX, qrY, qrSize, qrSize);
  }

  const barY = qrY + qrSize + 44;
  const barW = 460;
  const barX = (width - barW) / 2;
  drawSimpleBarcode(ctx, batch.referenceCode, barX, barY, barW, 56);

  ctx.fillStyle = '#757575';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`*${batch.referenceCode}*`, width / 2, barY + 78);

  const metaY = barY + 106;
  ctx.fillStyle = '#FFF5EB';
  roundRect(ctx, pad + 40, metaY, cardW - 80, 68, 16);
  ctx.fill();
  ctx.strokeStyle = '#FF8500';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#C96600';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `Sekali Pakai • Berlaku 1 Jam hingga ${formatTimestampId(batch.expiresAt)}`,
    width / 2,
    metaY + 30
  );
  ctx.fillStyle = '#757575';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Draf ini belum memotong saldo. Transaksi diproses setelah verifikasi Teller di cabang.',
    width / 2,
    metaY + 54
  );

  let listY = metaY + 104;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1C1C1E';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Ringkasan Transaksi (${batch.items.length} Item)`, pad + 44, listY);

  listY += 20;
  batch.items.slice(0, itemPreviewCount).forEach((item, idx) => {
    const rowY = listY + idx * 66;
    ctx.fillStyle = '#F7F8FA';
    roundRect(ctx, pad + 40, rowY, cardW - 80, 56, 14);
    ctx.fill();
    ctx.strokeStyle = '#E8ECEF';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#005E6A';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${idx + 1}. [${item.prefix}] ${item.label}`, pad + 56, rowY + 24);

    ctx.fillStyle = '#757575';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Tujuan: ${item.targetAccountNo}`, pad + 56, rowY + 45);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1C1C1E';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(formatCurrency(item.nominal, item.currency), width - pad - 56, rowY + 35);
    ctx.textAlign = 'left';
  });

  if (batch.items.length > itemPreviewCount) {
    ctx.fillStyle = '#757575';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `+ ${batch.items.length - itemPreviewCount} transaksi lainnya dalam kode referensi ini`,
      width / 2,
      listY + itemPreviewCount * 66 + 18
    );
  }

  ctx.fillStyle = '#757575';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'digi branch by BNI • Ambil nomor antrean di cabang & tunjukkan kode ini kepada Teller',
    width / 2,
    height - pad - 24
  );

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `digi-branch-BNI-${batch.referenceCode}.png`;
  link.href = dataUrl;
  link.click();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function roundRectTop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSimpleBarcode(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const bits: number[] = [1, 0, 1, 1, 0];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    for (let b = 6; b >= 0; b--) {
      bits.push((code >> b) & 1);
    }
    bits.push(0);
  }
  bits.push(1, 1, 0, 1, 0, 1);

  const unitW = width / bits.length;
  ctx.fillStyle = '#1C1C1E';
  bits.forEach((bit, idx) => {
    if (bit === 1) {
      ctx.fillRect(x + idx * unitW, y, Math.max(1.5, unitW * 0.92), height);
    }
  });
}
