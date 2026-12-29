/* Ljus och bildkvalitet. Medan något rör sig ritas en snabb bild. När det står still läggs många bilder ihop:
   solen flyttas lite varje gång (mjuka skuggor), himlen lyser från ett nytt håll varje gång (mörkare i hörn och springor)
   och kameran flyttas en bråkdel av en bildpunkt (jämna kanter). Klarar enheten inte det stannar den vid den snabba bilden. */
var Ljus = (function () {
  let N = 84; const SUN = new THREE.Vector3(3.9, 5.2, 3.9).normalize(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), D = new THREE.Vector3();
  let ren, scene, hemi, sun, fill, R = 4.7, able = false, off = false, n = 0, w = 0, slow = 0, t0 = 0, type, nb = 0; const pool = {};
  const fract = x => x - Math.floor(x), lin = c => new THREE.Color(c).convertSRGBToLinear();
  /* samma avrundning av högdagrar i den snabba och den färdiga bilden, så att vitt inte bränner ut */
  const ROLL = 'vec3 roll(vec3 c){ return mix(c, .7 + .32 * (1. - exp(-(c - .7) / .32)), step(.7, c)); }';
  const quad = (frag, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; ' + frag, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false });
  let mixM, showM, plane, qs, qc;
  function init(r, s) {
    ren = r; scene = s; ren.physicallyCorrectLights = false;
    THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', ROLL + '\nvec3 CustomToneMapping( vec3 color ) { return roll(color); }'); ren.toneMapping = THREE.CustomToneMapping;
    hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); sun = new THREE.DirectionalLight('#ffffff', .6); fill = new THREE.DirectionalLight('#dfe9ff', .1); fill.position.set(-4, 3, 5);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); scene.add(hemi, sun, sun.target, fill); fast();
    const gl = ren.getContext(), max = ren.capabilities.isWebGL2;
    if (max) for (const [e, t] of [['EXT_color_buffer_float', THREE.FloatType], ['EXT_color_buffer_half_float', THREE.HalfFloatType]]) { if (able || !gl.getExtension(e)) continue; const q = target(8, 8, t); ren.setRenderTarget(q); able = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; ren.setRenderTarget(null); q.dispose(); type = t; }
    mixM = quad('uniform sampler2D a, b; uniform float k; void main(){ gl_FragColor = mix(texture2D(a, v), texture2D(b, v), k); }', { a: { value: null }, b: { value: null }, k: { value: 1 } });
    showM = quad(ROLL + 'uniform sampler2D a; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } void main(){ vec4 c = texture2D(a, v); vec3 q = roll(max(c.rgb / max(c.a, 1e-4), 0.)); q = mix(q * 12.92, 1.055 * pow(max(q, 1e-5), vec3(.41667)) - .055, step(.0031308, q)); gl_FragColor = vec4((q + (h(gl_FragCoord.xy) - .5) / 255.) * c.a, c.a); }', { a: { value: null } });
    qs = new THREE.Scene(); qc = new THREE.Camera(); plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mixM); plane.frustumCulled = false; qs.add(plane);
  }
  function target(a, b, t, depth) { const q = new THREE.WebGLRenderTarget(a, b, { type: t, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: !!depth, stencilBuffer: !!depth /* ger 24 bitars djup, annars 16 */ }); q.texture.generateMipmaps = false; return q; }
  /* skuggkartan täcker bara det som syns: fin upplösning i närbilder */
  function aim(c, r) { C.copy(c); R = Math.min(4.7, Math.max(.12, r)); const s = sun.shadow.camera; s.left = s.bottom = -R; s.right = s.top = R; const far = R > 3 ? 26 : 12; s.near = .1; s.far = far; s.updateProjectionMatrix(); const tx = R / 1024; sun.shadow.bias = -Math.max(tx * .8, .0003) / far; nb = Math.max(.0006, tx * 1.6); }
  const place = d => { sun.shadow.normalBias = nb * (d === SUN ? 1 : 1.9); sun.position.copy(C).addScaledVector(d, sun.shadow.camera.far / 2); sun.target.position.copy(C); sun.target.updateMatrixWorld(); };
  function fast() { hemi.color.set('#f4f3ff').convertSRGBToLinear().multiplyScalar(.62); hemi.groundColor.copy(lin('#e6d6bd')).multiplyScalar(.5); sun.color.copy(lin('#fff0dc')); sun.intensity = .62; fill.intensity = .1; place(SUN); }
  function draw(i) {   // ljuset i omgång i: var tredje är solen, resten är himlen
    const j = (i - i % 3) / 3, a = fract(.5 + i * .7548777), b = fract(.5 + i * .5698403); fill.intensity = 0;
    hemi.color.copy(lin('#f4f3ff')).multiplyScalar(.13); hemi.groundColor.copy(lin('#e6d6bd')).multiplyScalar(.42);
    if (i % 3 === 0) { X.crossVectors(UP, SUN).normalize(); Y.crossVectors(SUN, X); const q = Math.sqrt(fract(.5 + j * .7548777)) * .11, f = fract(j * .5698403) * 6.2832; D.copy(SUN).addScaledVector(X, Math.cos(f) * q).addScaledVector(Y, Math.sin(f) * q).normalize(); sun.color.copy(lin('#fff0dc')); sun.intensity = .62 * 3; }
    else { const y = .04 + .96 * a, q = Math.sqrt(1 - y * y), f = b * 6.2832; D.set(Math.cos(f) * q, y, Math.sin(f) * q); sun.color.copy(lin('#eef3ff')); sun.intensity = .66 * 2 * 1.5; }
    place(D);
  }
  const run = (m, to) => { plane.material = m; ren.setRenderTarget(to); ren.render(qs, qc); };
  /* en omgång. vyer = [{ id, cam, w, h, pre, post }] i bildpunkter */
  function sample(vyer) {
    const now = performance.now(); if (n && now - t0 > 260) { if (++slow > 3 && !window.__tvinga) off = true; } else slow = Math.max(0, slow - .5); t0 = now;
    const i = n; if (i) draw(i - 1); else fast(); const wt = i ? 1 : 4, k = wt / (w + wt); ren.shadowMap.needsUpdate = true;
    vyer.forEach(v => {
      let p = pool[v.id]; if (!p || p.w !== v.w || p.h !== v.h) { if (p) [p.s, p.a, p.b].forEach(q => q.dispose()); p = pool[v.id] = { w: v.w, h: v.h, s: target(v.w, v.h, THREE.HalfFloatType, 1), a: target(v.w, v.h, type), b: target(v.w, v.h, type) }; }
      v.cam.setViewOffset(v.w, v.h, fract(.5 + i * .7548777) - .5, fract(.5 + i * .5698403) - .5, v.w, v.h); if (v.pre) v.pre(); ren.setRenderTarget(p.s); ren.clear(); ren.render(scene, v.cam); if (v.post) v.post(); v.cam.clearViewOffset();
      mixM.uniforms.a.value = p.a.texture; mixM.uniforms.b.value = p.s.texture; mixM.uniforms.k.value = i ? k : 1; run(mixM, p.b); [p.a, p.b] = [p.b, p.a];
    });
    ren.setRenderTarget(null); w += wt; n++; if (n > N) fast();
  }
  const show = id => { showM.uniforms.a.value = pool[id].a.texture; run(showM, null); };
  return { init, aim, fast, sample, show, reset() { n = w = 0; t0 = 0; fast(); }, get more() { return able && !off && n <= N; }, set off(v) { off = v; }, get off() { return off || !able; }, get n() { return n; }, set antal(v) { N = v; } };
})();
