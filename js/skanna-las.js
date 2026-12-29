/* Läser streckkoder i en egen tråd, så att kameran inte hackar. In: {id, w, h, buf}. Ut: {id, koder: [[format, text]]}.
   lib/zxing.js är zxing-wasm 2.2.4 (MIT). */
importScripts('../lib/zxing.js');
ZXingWASM.prepareZXingModule({ overrides: { locateFile: () => new URL('../lib/zxing.wasm', self.location.href).href }, fireImmediately: true }).then(() => postMessage({ redo: true }), e => postMessage({ fel: String(e) }));
onmessage = async e => {
  const { id, w, h, buf } = e.data; let koder = [];
  try { koder = (await ZXingWASM.readBarcodes(new ImageData(new Uint8ClampedArray(buf), w, h), { formats: ['ITF', 'DataMatrix', 'QRCode', 'Code128'], tryHarder: true, tryRotate: true, tryInvert: false, maxNumberOfSymbols: 4 })).map(k => [k.format, k.text]); } catch (f) { /* oläslig bild */ }
  postMessage({ id, koder });
};
