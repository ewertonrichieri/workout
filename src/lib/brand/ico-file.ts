import { InvalidInputError } from "@/lib/errors/app-errors";

/** ICO container (favicon.ico, spec 017 D9) holding PNG images, as every current browser accepts. */
export interface IcoImage {
  size: number;
  png: Uint8Array;
}

const HEADER_BYTES = 6;
const DIRECTORY_ENTRY_BYTES = 16;
const ICON_RESOURCE_TYPE = 1;
const COLOR_PLANES = 1;
const BITS_PER_PIXEL = 32;
/** The format stores width/height in one byte; 256 is written as 0. */
const MAX_ICON_SIZE = 256;

function assertValidImages(images: readonly IcoImage[]): void {
  if (images.length === 0) throw new InvalidInputError("An ICO file needs at least one image");
  const invalid = images.find((image) => !Number.isInteger(image.size) || image.size < 1 || image.size > MAX_ICON_SIZE);
  if (invalid) throw new InvalidInputError(`ICO images must be 1 to ${MAX_ICON_SIZE} px; got ${invalid.size}`);
}

function writeDirectoryEntry(view: DataView, entryOffset: number, image: IcoImage, dataOffset: number): void {
  const storedSize = image.size % MAX_ICON_SIZE;
  view.setUint8(entryOffset, storedSize);
  view.setUint8(entryOffset + 1, storedSize);
  view.setUint16(entryOffset + 4, COLOR_PLANES, true);
  view.setUint16(entryOffset + 6, BITS_PER_PIXEL, true);
  view.setUint32(entryOffset + 8, image.png.byteLength, true);
  view.setUint32(entryOffset + 12, dataOffset, true);
}

export function buildIcoFile(images: readonly IcoImage[]): Uint8Array {
  assertValidImages(images);
  const directoryBytes = HEADER_BYTES + DIRECTORY_ENTRY_BYTES * images.length;
  const totalBytes = images.reduce((total, image) => total + image.png.byteLength, directoryBytes);
  const file = new Uint8Array(totalBytes);
  const view = new DataView(file.buffer);
  view.setUint16(2, ICON_RESOURCE_TYPE, true);
  view.setUint16(4, images.length, true);
  let dataOffset = directoryBytes;
  images.forEach((image, index) => {
    writeDirectoryEntry(view, HEADER_BYTES + DIRECTORY_ENTRY_BYTES * index, image, dataOffset);
    file.set(image.png, dataOffset);
    dataOffset += image.png.byteLength;
  });
  return file;
}
