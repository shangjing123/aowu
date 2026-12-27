import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const read = name => readFileSync(new URL('../docs/app/' + name, import.meta.url))

// A missing binary or a Git LFS pointer can pass JavaScript syntax checks.
for (const file of ['assets/pet-loft.glb', 'assets/oak/apartment.glb']) {
  test(file + ' contains a complete GLB 2 file and a usable scene', () => {
    const bytes = read(file)
    assert.equal(bytes.toString('ascii', 0, 4), 'glTF')
    assert.equal(bytes.readUInt32LE(4), 2)
    assert.equal(bytes.readUInt32LE(8), bytes.length)
    const end = 20 + bytes.readUInt32LE(12)
    assert.equal(bytes.toString('ascii', 16, 20), 'JSON')
    assert.ok(end <= bytes.length)
    const scene = JSON.parse(bytes.toString('utf8', 20, end))
    assert.ok(scene.scenes[scene.scene ?? 0].nodes.length > 0)
    assert.ok(scene.meshes.length > 0)
  })
}

test('the sticker segmenter ships both WebAssembly variants and their loaders', () => {
  for (const name of ['vision_wasm_internal', 'vision_wasm_nosimd_internal']) {
    const base = 'vendor/wasm/' + name
    assert.ok(read(base + '.js').length > 0, name)
    assert.ok(WebAssembly.validate(read(base + '.wasm')), name)
  }
})

test('the sticker model has a TFLite header and an in-bounds root table', () => {
  const model = read('vendor/magic_touch.tflite')
  assert.equal(model.toString('ascii', 4, 8), 'TFL3')
  const root = model.readUInt32LE(0)
  assert.ok(root >= 8 && root + 4 <= model.length)
})
