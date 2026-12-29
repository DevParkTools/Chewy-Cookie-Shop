'use strict';
const Look = (() => {
  const blur = GFX.radial(renderer);
  const ao = GFX.ssao(renderer, scene, 0.5, 1.5);
  GFX.triplanar(cookieMat, 0.55, 0.3, true);
  GFX.triplanar(doughMat, 0.4, 0.16);
  GFX.triplanar(pawMat, 0.9, 0.3);
  GFX.triplanar(pawWhite, 0.9, 0.14);
  GFX.triplanar(pawStripe, 0.9, 0.3);
  GFX.triplanar(custBodyMat, 0.8, 0.22, true);
  const cloth = GFX.heightMap(32, 271, 3);
  const g = GFX.terrain(14, 14, 32, 32, (x, z) => -Math.max(0, cloth(x / 7, z / 7) - 0.3) * 0.7 * THREE.MathUtils.smoothstep(Math.hypot(x, z), 2.9, 4.6));
  g.rotateX(Math.PI / 2);
  table.geometry.dispose();
  table.geometry = g;
  return {
    kick(v) { blur.kick(v); },
    post(dt) {
      ao.draw(camera);
      blur.step(dt);
      blur.full(blur.k, 0.5, 0.5);
    }
  };
})();
