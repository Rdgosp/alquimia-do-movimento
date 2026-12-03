"""
Recria a versão "fundo verde" de um take a partir do vídeo original + recorte da pessoa (Video Background Remover).
Máscara = pixels onde recorte ≈ original; buracos internos (boca, olhos, sombras escuras) são preenchidos pelo
contorno externo da silhueta; só a maior região é mantida (remove manchas do fundo). Borda suavizada.
Uso: python scripts/chroma-composite.py original.mp4 recorte.mp4 saida.mp4
"""
import sys, subprocess
import cv2, numpy as np

orig_p, matte_p, out_p = sys.argv[1:4]
a, b = cv2.VideoCapture(orig_p), cv2.VideoCapture(matte_p)
W, H = int(a.get(3)), int(a.get(4)); fps = a.get(5) or 24

# fundo: verde de estúdio com queda de luz nas bordas + marcas de rastreamento
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H * 0.45) / (H / 2)) ** 2)
fall = np.clip(1.05 - 0.38 * r ** 1.6, 0.45, 1.0)[..., None]
bg = (np.array([74, 184, 54], np.float32)[None, None, :] * fall)  # BGR
for gy, y in enumerate(range(int(H * 0.13), int(H * 0.95), int(H * 0.24))):
    for x in range(int(W * 0.09) + (gy % 2) * int(W * 0.08), int(W * 0.95), int(W * 0.16)):
        cv2.rectangle(bg, (x - 14, y - 3), (x + 14, y + 3), (225, 240, 225), -1)
        cv2.rectangle(bg, (x - 3, y - 14), (x + 3, y + 14), (225, 240, 225), -1)

ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                       '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', out_p], stdin=subprocess.PIPE)
k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
n = 0
while True:
    ok1, fa = a.read(); ok2, fb = b.read()
    if not (ok1 and ok2): break
    if fb.shape != fa.shape: fb = cv2.resize(fb, (W, H))
    diff = cv2.cvtColor(cv2.absdiff(fa, fb), cv2.COLOR_BGR2GRAY)
    lum = cv2.cvtColor(fb, cv2.COLOR_BGR2GRAY)
    base = ((diff < 30) & (lum > 6)).astype(np.uint8) * 255
    base = cv2.morphologyEx(base, cv2.MORPH_OPEN, k3)
    cnts, _ = cv2.findContours(base, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    mask = np.zeros_like(base)
    if cnts:
        big = max(cnts, key=cv2.contourArea)
        cv2.drawContours(mask, [big], -1, 255, -1)  # preenche boca/olhos/sombras internas
        # partes encostadas na borda inferior/lateral (mãos) que formam contornos separados grandes
        for c in cnts:
            if c is not big and cv2.contourArea(c) > 0.004 * W * H:
                cv2.drawContours(mask, [c], -1, 255, -1)
    mask = cv2.erode(mask, k3, iterations=1)
    alpha = cv2.GaussianBlur(mask, (0, 0), 1.6).astype(np.float32)[..., None] / 255.0
    out = fa.astype(np.float32) * alpha + bg * (1 - alpha)
    ff.stdin.write(out.astype(np.uint8).tobytes()); n += 1
ff.stdin.close(); ff.wait()
print('quadros:', n)
