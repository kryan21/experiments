export const auroraVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const auroraFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uAspect;
  uniform float uUvScaleX;
  uniform float uPortrait;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  // One ember ribbon: a glowing band following a slow sine curve,
  // pale-gold core fading through amber to deep bronze.
  vec3 ribbon(vec2 uv, float baseY, float amp, float width, float seed, float strength) {
    float t = uTime * 0.07;
    float curve = baseY
      + amp * sin(uv.x * 4.2 + t * 2.1 + seed)
      + amp * 0.45 * sin(uv.x * 9.0 - t * 1.4 + seed * 2.0)
      + 0.05 * (fbm(vec2(uv.x * 3.0 + seed, t)) - 0.5);
    float d = abs(uv.y - curve);
    float core = exp(-d * d / (width * width));
    float halo = exp(-d * d / (width * width * 9.0));
    // Vertical curtain streaks inside the band.
    float streaks = 0.85 + 0.15 * noise(vec2(uv.x * 55.0 + seed * 40.0, uv.y * 3.0 - uTime * 0.05));
    float pulse = 0.8 + 0.2 * sin(uTime * 0.35 + uv.x * 5.0 + seed);
    vec3 paleGold = vec3(1.00, 0.86, 0.52);
    vec3 amber    = vec3(0.83, 0.58, 0.10);
    vec3 bronze   = vec3(0.42, 0.26, 0.05);
    vec3 col = bronze * halo * 0.34
             + amber * exp(-d * d / (width * width * 3.2)) * 0.42
             + paleGold * core * 0.45;
    return col * streaks * pulse * strength;
  }

  void main() {
    // Portrait: remap the thin center slice of the plane back to the
    // wide uv band desktop sees, so nebula + ribbon composition match.
    vec2 uv = vec2(0.5 + (vUv.x - 0.5) * uUvScaleX, vUv.y);
    uv.x *= uAspect;
    vec2 p = uv + uMouse * 0.03;

    // Smoky warm-charcoal nebula base.
    float neb = fbm(p * 2.6 + vec2(uTime * 0.008, 0.0));
    float neb2 = fbm(p * 5.5 - vec2(0.0, uTime * 0.006));
    vec3 col = mix(vec3(0.008, 0.006, 0.003), vec3(0.038, 0.028, 0.014), smoothstep(0.25, 0.85, neb));
    col += vec3(0.05, 0.035, 0.015) * smoothstep(0.55, 0.95, neb2) * 0.5;
    col += vec3(0.08, 0.05, 0.015) * smoothstep(0.6, 1.0, neb * neb2 * 2.2) * 0.4;

    // Aurora ribbons behind the halo and shoulders. Portrait gets a
    // strength boost so the ember band reads in the narrow frame.
    float boost = mix(1.0, 1.55, uPortrait);
    col += ribbon(p, 0.575, 0.045, 0.038, 1.7, 0.42 * boost);
    col += ribbon(p, 0.495, 0.06, 0.06, 4.3, 0.24 * boost);

    // Dust sparks. Portrait uses screen-space cells with a round
    // falloff so stars stay dots instead of smeared dashes/blocks.
    float star;
    if (uPortrait > 0.5) {
      vec2 cell = gl_FragCoord.xy / 7.0;
      vec2 grid = floor(cell);
      float on = step(0.996, hash(grid));
      float dot = smoothstep(0.22, 0.05, length(fract(cell) - 0.5));
      float twinkle = 0.6 + 0.4 * sin(uTime * 2.0 + hash(grid + 7.0) * 40.0);
      star = on * dot * twinkle * 0.85;
    } else {
      vec2 grid = floor(vUv * vec2(320.0 * uAspect, 320.0));
      float twinkle = 0.6 + 0.4 * sin(uTime * 2.0 + hash(grid + 7.0) * 40.0);
      star = step(0.997, hash(grid)) * twinkle * 0.55;
    }
    col += vec3(1.0, 0.84, 0.52) * star;

    // Vignette + grain.
    float vig = smoothstep(1.25, 0.35, length(vUv - 0.5) * 1.6);
    col *= mix(0.55, 1.0, vig);
    col += (hash(vUv * vec2(1920.0, 1080.0) + fract(uTime)) - 0.5) * 0.035;

    gl_FragColor = vec4(col, 1.0);
  }
`
