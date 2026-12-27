import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoomFeed} from '../docs/app/room-feed.js';

// Use the production Three.js camera and video texture. Only the browser's
// video readiness, media preference and final GPU submission are simulated.
function setup(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  const motion = {matches: false};
  globalThis.matchMedia = query => {
    assert.match(query, /prefers-reduced-motion:\s*reduce/);
    return motion;
  };
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'matchMedia', previous);
    else delete globalThis.matchMedia;
  });

  const film = {readyState: 2, videoWidth: 540, videoHeight: 960};
  const feed = createRoomFeed(film);
  t.after(() => feed.dispose());
  const frames = [];
  const renderer = {
    render(scene, camera) {
      frames.push({
        texture: scene.children[0].material.map,
        position: camera.position.clone(),
        orientation: camera.quaternion.clone(),
        projection: camera.projectionMatrix.clone(),
        inverse: camera.projectionMatrixInverse.clone(),
        aspect: camera.aspect
      });
    }
  };
  const draw = (aspect = 390 / 844, gx = 0, gy = 0) =>
    feed.draw(renderer, aspect, 1 / 30, true, gx, gy);
  return {film, motion, frames, draw};
}

test('skip unavailable video frames and resume on the first drawable frame', t => {
  const {film, frames, draw} = setup(t);
  film.readyState = 1;
  assert.equal(draw(), false);
  film.readyState = 2;
  film.videoWidth = 0;
  assert.equal(draw(), false);
  assert.equal(frames.length, 0);

  film.videoWidth = 540;
  assert.equal(draw(), true);
  assert.equal(frames.length, 1);
  assert.equal(frames[0].texture.image, film);
  assert.ok(frames[0].texture.isVideoTexture);

  film.readyState = 0;
  assert.equal(draw(), false);
  assert.equal(frames.length, 1);
  film.readyState = 4;
  assert.equal(draw(), true);
  assert.equal(frames.length, 2);
  assert.equal(frames[1].texture, frames[0].texture);
});

test('rotating the phone updates both projection matrices and restores the original framing', t => {
  const {frames, draw} = setup(t);
  const aspects = [390 / 844, 844 / 390, 390 / 844];
  for (const aspect of aspects) {
    assert.equal(draw(aspect), true);
    const frame = frames.at(-1);
    assert.equal(frame.aspect, aspect);
    const product = frame.projection.clone().multiply(frame.inverse);
    const identity = product.clone().identity();
    product.elements.forEach((value, i) => {
      assert.ok(Math.abs(value - identity.elements[i]) < 1e-8);
    });
  }
  assert.ok(!frames[0].projection.equals(frames[1].projection));
  assert.ok(frames[0].projection.equals(frames[2].projection));
});

test('reduced motion stops automatic head movement while keeping view controls active', t => {
  const {frames, motion, draw} = setup(t);
  motion.matches = true;
  draw();
  draw();
  assert.ok(frames[0].position.equals(frames[1].position));
  assert.ok(frames[0].orientation.equals(frames[1].orientation));
  draw(390 / 844, 0.6, -0.2);
  assert.ok(!frames[1].orientation.equals(frames[2].orientation));
  motion.matches = false;
  draw();
  assert.ok(!frames[2].position.equals(frames[3].position));
});
