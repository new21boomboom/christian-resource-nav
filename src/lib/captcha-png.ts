import { deflateSync, crc32 } from "node:zlib";

const width = 180;
const height = 54;
const speckCount = 34;
const digits = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const segments: Record<string, [number, number, number, number]> = {
  a: [4, 2, 16, 2], b: [18, 4, 18, 14], c: [18, 20, 18, 30], d: [4, 32, 16, 32],
  e: [2, 20, 2, 30], f: [2, 4, 2, 14], g: [4, 17, 16, 17],
};

function chunk(type: string, data: Buffer) {
  const output = Buffer.alloc(data.length + 12);
  output.writeUInt32BE(data.length);
  output.write(type, 4, "ascii");
  data.copy(output, 8);
  output.writeUInt32BE(crc32(output.subarray(4, -4)), output.length - 4);
  return output;
}

export function captchaPng(answer: string) {
  // One secure random draw supplies the noise, line positions and digit offsets.
  const entropy = crypto.getRandomValues(new Uint16Array(speckCount * 3 + 4 + answer.length * 2));
  let offset = 0;
  function visualInt(min: number, max: number) {
    return min + Math.floor(entropy[offset++] * (max - min) / 65536);
  }

  // The first byte of each grayscale scanline selects the PNG filter.
  const pixels = Buffer.alloc((width + 1) * height, 245);
  for (let y = 0; y < height; y++) pixels[y * (width + 1)] = 0;

  function dot(x: number, y: number, shade: number, radius: number) {
    const centerX = Math.round(x);
    const centerY = Math.round(y);
    const left = Math.max(0, centerX - radius);
    const right = Math.min(width - 1, centerX + radius);
    const top = Math.max(0, centerY - radius);
    const bottom = Math.min(height - 1, centerY + radius);
    for (let row = top; row <= bottom; row++) {
      const rowStart = row * (width + 1) + 1;
      for (let col = left; col <= right; col++) pixels[rowStart + col] = shade;
    }
  }

  for (let i = 0; i < speckCount; i++) dot(visualInt(0, width), visualInt(0, height), 199, visualInt(1, 3));
  for (const lineY of [visualInt(14, 23), visualInt(31, 40)]) {
    const phase = visualInt(0, 30) / 10;
    for (let x = 0; x < width; x++) dot(x, lineY + 7 * Math.sin(x / 30 + phase), 145, 0);
  }
  Array.from(answer).forEach((digit, index) => {
    const x = 10 + index * 28;
    const y = visualInt(8, 15);
    const slant = visualInt(-4, 5) / 16;
    for (const segment of digits[Number(digit)]) {
      const [startX, startY, endX, endY] = segments[segment];
      const steps = Math.max(endX - startX, endY - startY);
      for (let step = 0; step <= steps; step++) {
        const localY = startY + (endY - startY) * step / steps;
        dot(x + startX + (endX - startX) * step / steps + (localY - 16) * slant, y + localY, 45, 1);
      }
    }
  });

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header), chunk("IDAT", deflateSync(pixels, { level: 1 })), chunk("IEND", Buffer.alloc(0)),
  ]);
}
