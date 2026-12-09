import { describe, expect, it } from "vitest";
import { InvalidInputError } from "@/lib/errors/app-errors";
import { buildIcoFile } from "./ico-file";

const SMALL_PNG = new Uint8Array([1, 2, 3]);
const LARGE_PNG = new Uint8Array([4, 5, 6, 7, 8]);

function readUint16(bytes: Uint8Array, offset: number): number {
  return new DataView(bytes.buffer, bytes.byteOffset).getUint16(offset, true);
}

function readUint32(bytes: Uint8Array, offset: number): number {
  return new DataView(bytes.buffer, bytes.byteOffset).getUint32(offset, true);
}

describe("buildIcoFile", () => {
  const ico = buildIcoFile([{ size: 16, png: SMALL_PNG }, { size: 32, png: LARGE_PNG }]);

  it("writes the icon header with the image count", () => {
    expect([readUint16(ico, 0), readUint16(ico, 2), readUint16(ico, 4)]).toEqual([0, 1, 2]);
  });

  it("writes one directory entry per image pointing at its PNG data", () => {
    const firstEntry = 6;
    const secondEntry = 22;
    expect([ico[firstEntry], ico[firstEntry + 1], readUint16(ico, firstEntry + 6), readUint32(ico, firstEntry + 8), readUint32(ico, firstEntry + 12)]).toEqual([16, 16, 32, 3, 38]);
    expect([ico[secondEntry], ico[secondEntry + 1], readUint32(ico, secondEntry + 8), readUint32(ico, secondEntry + 12)]).toEqual([32, 32, 5, 41]);
  });

  it("appends the PNG data after the directory", () => {
    expect(Array.from(ico.slice(38))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("stores 256 px as 0, as the format requires", () => {
    expect(buildIcoFile([{ size: 256, png: SMALL_PNG }])[6]).toBe(0);
  });

  it("rejects an empty list and sizes the format cannot hold", () => {
    expect(() => buildIcoFile([])).toThrow(InvalidInputError);
    expect(() => buildIcoFile([{ size: 512, png: SMALL_PNG }])).toThrow(InvalidInputError);
    expect(() => buildIcoFile([{ size: 0, png: SMALL_PNG }])).toThrow(InvalidInputError);
  });
});
