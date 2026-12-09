// Draws a 1080x1350 share image (Instagram/WhatsApp status size) in Qasid's colours and shares it with the
// phone's share sheet, or downloads it where sharing files isn't supported.
const W = 1080, H = 1350;
const NAVY = "#0F1638", RED = "#DC2626", GREEN = "#22C55E", WHITE = "#FFFFFF", MUTED = "#A9B0CF";
const FONT = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';

// Wraps text into lines that fit maxWidth, at most maxLines (the last one gets an ellipsis)
function wrap(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) { line = test; continue; }
    if (line) lines.push(line);
    line = w;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s*\S*$/, "")}…`;
  }
  return lines;
}

function logo(ctx, x, y, size) {
  ctx.save();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, size * 0.28);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = `800 ${size * 0.62}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Q", x + size / 2, y + size / 2 + size * 0.03);
  ctx.restore();
}

/**
 * card: { eyebrow, title, big, bigTone: "gain" | "loss" | "neutral", lines: [string], footer }
 * -> Promise<Blob> (PNG)
 */
export async function drawShareCard({ eyebrow, title, big, bigTone = "gain", lines = [], footer = "Check yours free · qasid.thevellora.co.in" }) {
  await document.fonts?.ready?.catch?.(() => {});
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#151D4A"); bg.addColorStop(1, NAVY);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // Soft glow
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.12, 0, W * 0.85, H * 0.12, 520);
  glow.addColorStop(0, bigTone === "loss" ? "rgba(220,38,38,.35)" : "rgba(34,197,94,.30)"); glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  logo(ctx, 80, 80, 96);
  ctx.fillStyle = WHITE;
  ctx.font = `800 52px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText("Qasid", 200, 130);

  let y = 330;
  ctx.textBaseline = "alphabetic";
  if (eyebrow) {
    ctx.fillStyle = MUTED;
    ctx.font = `700 40px ${FONT}`;
    ctx.fillText(eyebrow.toUpperCase(), 80, y);
    y += 90;
  }
  ctx.fillStyle = WHITE;
  ctx.font = `800 76px ${FONT}`;
  for (const l of wrap(ctx, title, W - 160, 3)) { ctx.fillText(l, 80, y); y += 92; }

  y += 70;
  ctx.fillStyle = bigTone === "loss" ? "#F87171" : bigTone === "neutral" ? WHITE : GREEN;
  ctx.font = `800 150px ${FONT}`;
  for (const l of wrap(ctx, big, W - 160, 2)) { ctx.fillText(l, 76, y + 60); y += 170; }

  y += 40;
  ctx.fillStyle = "#E4E7F5";
  ctx.font = `600 44px ${FONT}`;
  for (const line of lines.slice(0, 4)) {
    for (const l of wrap(ctx, line, W - 160, 2)) { ctx.fillText(l, 80, y); y += 60; }
    y += 10;
  }

  ctx.fillStyle = RED;
  ctx.fillRect(0, H - 130, W, 130);
  ctx.fillStyle = WHITE;
  ctx.font = `700 40px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(footer, W / 2, H - 52);

  return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
}

// Share sheet with the image (Android, iPhone, Windows), else download it. Returns "shared" | "downloaded" | "cancelled".
export async function shareCard(card, { filename = "qasid.png", text = "" } = {}) {
  const blob = await drawShareCard(card);
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: text ? `${text}\nhttps://qasid.thevellora.co.in` : undefined });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "cancelled";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "downloaded";
}
