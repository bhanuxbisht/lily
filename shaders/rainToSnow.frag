precision highp float;

varying vec2 v_uv;

uniform sampler2D u_rainTex;
uniform sampler2D u_snowTex;
uniform float u_progress;   // 0.0 = pure rain, 1.0 = full snow
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_rainSize;
uniform vec2 u_snowSize;
uniform float u_reducedMotion;

// Cover-fit UV calculation preserving aspect ratio without distortion
vec2 coverUv(vec2 uv, vec2 texSize, vec2 viewSize) {
  float viewAspect = viewSize.x / max(viewSize.y, 1.0);
  float texAspect = texSize.x / max(texSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (viewAspect > texAspect) {
    scale.y = texAspect / viewAspect;
  } else {
    scale.x = viewAspect / texAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Fine optical rain streak layer
float rainLayer(vec2 uv, float t, float scale, float speed) {
  vec2 st = uv * vec2(scale * 1.4, scale * 0.22);
  st.x += st.y * 0.12;
  st.y -= t * speed;
  vec2 ip = floor(st);
  vec2 fp = fract(st);
  float rnd = hash12(ip);
  float xOff = 0.2 + 0.6 * rnd;
  float streak = smoothstep(0.06, 0.0, abs(fp.x - xOff));
  float vMask = smoothstep(0.0, 0.3, fp.y) * smoothstep(1.0, 0.45, fp.y);
  return streak * vMask * step(0.68, rnd);
}

// Soft bokeh snow crystal layer
float snowLayer(vec2 uv, float t, float scale, float speed, float blur) {
  vec2 st = uv * scale;
  st.y -= t * speed;
  st.x += sin(t * 0.6 + st.y * 0.4) * 0.35;
  vec2 ip = floor(st);
  vec2 fp = fract(st) - 0.5;
  float rnd = hash12(ip);
  float rnd2 = hash12(ip + 19.37);
  vec2 center = vec2(rnd - 0.5, rnd2 - 0.5) * 0.55;
  float d = length(fp - center);
  float radius = 0.045 + 0.055 * rnd2;
  float flake = smoothstep(radius + blur, max(radius - blur * 0.4, 0.0), d);
  return flake * step(0.72, rnd) * (0.4 + 0.6 * rnd2);
}

void main() {
  float p = clamp(u_progress, 0.0, 1.0);
  float t = u_reducedMotion > 0.5 ? 0.0 : u_time;

  vec2 uvRain = coverUv(v_uv, u_rainSize, u_resolution);
  vec2 uvSnow = coverUv(v_uv, u_snowSize, u_resolution);

  // Subtle mist displacement as weather shifts
  float mistWave = sin(v_uv.y * 5.0 + t * 0.5) * 0.004 * sin(p * 3.14159);
  vec3 rainCol = texture2D(u_rainTex, uvRain + vec2(mistWave, 0.0)).rgb;
  vec3 snowCol = texture2D(u_snowTex, uvSnow - vec2(mistWave, 0.0)).rgb;

  // Crossfade with slight atmospheric mist bloom mid-transition
  float blend = smoothstep(0.12, 0.88, p);
  vec3 base = mix(rainCol, snowCol, blend);
  float mistVeil = sin(p * 3.14159) * 0.14;
  base = mix(base, vec3(0.74, 0.78, 0.76), mistVeil);

  // Rain streaks fade out while snow flakes fade in
  float rainAmt = (1.0 - smoothstep(0.05, 0.55, p));
  float snowAmt = smoothstep(0.32, 0.92, p);

  float r1 = rainLayer(v_uv, t, 36.0, 2.8);
  float r2 = rainLayer(v_uv + 0.37, t, 24.0, 2.1);
  float rainGlow = (r1 * 0.45 + r2 * 0.35) * rainAmt;

  float s1 = snowLayer(v_uv, t, 14.0, 0.38, 0.06);
  float s2 = snowLayer(v_uv + 0.53, t, 22.0, 0.26, 0.035);
  float s3 = snowLayer(v_uv + 0.19, t, 9.0, 0.52, 0.11);
  float snowGlow = (s1 * 0.45 + s2 * 0.35 + s3 * 0.3) * snowAmt;

  base += vec3(0.78, 0.83, 0.81) * rainGlow * 0.35;
  base += vec3(0.95, 0.94, 0.92) * snowGlow * 0.72;

  // Cool forest-mist shadow grade & gentle vignette
  vec2 centered = v_uv - 0.5;
  float vig = 1.0 - dot(centered, centered) * 0.55;
  base *= clamp(vig, 0.55, 1.0);

  gl_FragColor = vec4(base, 1.0);
}
