export class TextDecoder {
  decode(bytes) {
    const data = new Uint8Array(bytes.buffer || bytes, bytes.byteOffset || 0, bytes.byteLength);
    const chunks = [];
    for (let offset = 0; offset < data.length; offset += 8192) {
      chunks.push(String.fromCharCode(...data.subarray(offset, offset + 8192)));
    }
    const text = chunks.join('');
    return /[^\x00-\x7f]/.test(text)
      ? decodeURIComponent(text.replace(/[\s\S]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')))
      : text;
  }
}
