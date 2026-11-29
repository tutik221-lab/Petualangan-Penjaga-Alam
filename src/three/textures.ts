import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#3b6e3c';
  ctx.fillRect(0, 0, 512, 512);

  // Organic grass blades & moss variation
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = Math.random();
    if (shade < 0.35) ctx.fillStyle = 'rgba(42, 92, 48, 0.45)';
    else if (shade < 0.7) ctx.fillStyle = 'rgba(84, 140, 68, 0.45)';
    else ctx.fillStyle = 'rgba(116, 165, 82, 0.32)';
    ctx.fillRect(x, y, 2 + Math.random() * 4, 4 + Math.random() * 7);
  }

  // Subtle soil speckles
  for (let i = 0; i < 350; i++) {
    ctx.fillStyle = 'rgba(72, 55, 38, 0.25)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWoodTexture(maxAnisotropy: number, baseHex = '#7c4d2b'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const alpha = 0.06 + Math.random() * 0.12;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(38, 20, 8, ${alpha})` : `rgba(175, 122, 74, ${alpha})`;
    ctx.fillRect(0, y, 256, 1 + Math.random() * 2);
  }

  // Plank seam lines
  ctx.fillStyle = 'rgba(28, 15, 6, 0.5)';
  ctx.fillRect(0, 62, 256, 2);
  ctx.fillRect(0, 126, 256, 2);
  ctx.fillRect(0, 190, 256, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRulerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 128);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 512, 128);

  // Subtle brushed grain
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, 0, 512, 26);

  ctx.strokeStyle = '#1e293b';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';

  // Draw 0 to 10 major cm-style ticks
  const margin = 26;
  const usable = 512 - margin * 2;
  const totalTicks = 50;
  for (let i = 0; i <= totalTicks; i++) {
    const x = margin + (i / totalTicks) * usable;
    const isMajor = i % 5 === 0;
    const h = isMajor ? 46 : 24;
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();

    if (isMajor) {
      ctx.fillText(`${(i / 5) * 0.5}m`, x, 78);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCylinderScaleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 512);
  ctx.clearRect(0, 0, 256, 512);
  ctx.fillStyle = 'rgba(226, 242, 255, 0.16)';
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#e0f2fe';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'left';

  for (let ml = 10; ml <= 100; ml += 10) {
    const y = 470 - ((ml - 10) / 90) * 410;
    ctx.lineWidth = ml % 20 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(ml % 20 === 0 ? 115 : 85, y);
    ctx.stroke();
    if (ml % 20 === 0) {
      ctx.fillText(`${ml} mL`, 125, y + 7);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSignboardTexture(
  maxAnisotropy: number,
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 256);
  // Dark slate board
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 256);

  // Border frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 236);

  // Accent top band
  ctx.fillStyle = accentHex;
  ctx.fillRect(22, 22, 468, 42);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POS PENJAGA ALAM', 256, 51);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(title, 256, 132);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px sans-serif';
  ctx.fillText(subtitle, 256, 185);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(8, 15, 24, 0.58)');
  grad.addColorStop(0.55, 'rgba(8, 15, 24, 0.24)');
  grad.addColorStop(1, 'rgba(8, 15, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
