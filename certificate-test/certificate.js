async function createCertificateImage(name, date) {
  const logo = new Image();
  // Embedded logo bytes also work in the local file preview without tainting the canvas.
  logo.src = window.CERTIFICATE_LOGO_DATA;
  await logo.decode();

  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  const center = canvas.width / 2;
  const green = "#1d4f44";
  const ink = "#263530";
  const gold = "#a38149";
  const lightGold = "#d4bd8d";

  function line(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function diamond(x, y, radius, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + radius, y);
    ctx.lineTo(x, y + radius);
    ctx.lineTo(x - radius, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function centered(text, baseline, size, weight, color, maxWidth = 1100) {
    const family = '"Apple SD Gothic Neo", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
    ctx.font = `${weight} ${size}px ${family}`;
    const textWidth = ctx.measureText(text).width;
    if (textWidth > maxWidth) ctx.font = `${weight} ${Math.floor(size * maxWidth / textWidth)}px ${family}`;
    ctx.fillStyle = color;
    ctx.fillText(text, center, baseline);
  }

  ctx.fillStyle = "#fffdfa";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = green;
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 72, 1296, 1776);
  ctx.strokeStyle = lightGold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(92, 92, 1256, 1736);

  for (const [x, dx] of [[104, 1], [1336, -1]]) {
    for (const [y, dy] of [[104, 1], [1816, -1]]) {
      line([[x, y + 72 * dy], [x, y], [x + 72 * dx, y]], green, 2.5);
      diamond(x + 17 * dx, y + 17 * dy, 4, gold);
    }
  }

  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(center, 359);
    ctx.quadraticCurveTo(center + 23 * side, 343, center + 53 * side, 347);
    ctx.lineTo(center + 53 * side, 292);
    ctx.quadraticCurveTo(center + 23 * side, 286, center, 306);
    ctx.lineTo(center, 359);
  }
  ctx.lineJoin = "round";
  ctx.strokeStyle = green;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  diamond(center, 265, 7, gold);

  ctx.textAlign = "center";
  centered("2026 단.단.단 성경통독", 496, 46, 600, green);
  centered("완독증서", 673, 151, 700, green);
  line([[620, 760], [704, 760]], gold, 1.5);
  line([[736, 760], [820, 760]], gold, 1.5);
  diamond(center, 760, 6, gold);

  centered(`${name} 님`, 959, 82, 600, ink, 1060);
  line([[516, 1006], [924, 1006]], lightGold, 1.5);
  centered("2026년 단.단.단 성경통독에 참여하여", 1163, 44, 400, ink);
  centered("창세기부터 요한계시록까지 성경을 완독하셨기에", 1241, 44, 400, ink);
  centered("기쁜 마음으로 이 증서를 드립니다.", 1319, 44, 400, ink);
  centered(date, 1521, 35, 600, green);
  centered("테스트용", 1738, 52, 700, "#8b3c2e");

  const logoWidth = 532;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(logo, center - logoWidth / 2, 1570, logoWidth, logoWidth * logo.height / logo.width);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not render certificate"));
    }, "image/png");
  });
}
