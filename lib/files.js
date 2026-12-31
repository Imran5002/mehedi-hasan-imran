import { local } from './content';

// Hands a file to the visitor: a normal download, or Claude's own save window in a preview there.
export async function saveFile(blob, filename) {
  if (globalThis.claude?.use) { const d = await globalThis.claude.use('downloads'); if (!d) throw new Error('unavailable'); return d.save({ filename, data: blob }); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const read = (b) => new Promise((done, no) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = no; r.readAsDataURL(b); });
// Shrinks a chosen picture and gives it an address on the site. It is uploaded with the next save.
export async function takePicture(file) {
  const pic = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(pic.width, pic.height)), cv = document.createElement('canvas'); cv.width = Math.round(pic.width * k); cv.height = Math.round(pic.height * k); cv.getContext('2d').drawImage(pic, 0, 0, cv.width, cv.height);
  const blob = await new Promise((done) => cv.toBlob(done, 'image/webp', .85)), url = await read(blob), ext = blob.type === 'image/png' ? 'png' : 'webp';
  const path = `/uploads/${file.name.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'picture'}-${Date.now().toString(36)}.${ext}`;
  local[path] = url; return { path, data: url.split(',')[1] };
}
