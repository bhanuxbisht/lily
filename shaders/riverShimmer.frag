precision highp float;

varying vec2 v_uv;

uniform sampler2D u_riverTex;
uniform float u_time;
uniform float u_brightness;   // Increases gently on smile lines
uniform float u_glint;        // 0..1 specular diamond glint on tear line
uniform vec2 u_resolution;
uniform vec2 u_texSize;
uniform float u_reducedMotion;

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

void main() {
  float t = u_reducedMotion > 0.5 ? 0.0 : u_time;
  vec2 uv = coverUv(v_uv, u_texSize, u_resolution);

  // Subtle calm river ripple in lower half
  float waterMask = smoothstep(0.25, 0.78, v_uv.y);
  float rippleX = sin(v_uv.y * 42.0 - t * 0.9) * 0.0022 * waterMask;
  float rippleY = cos(v_uv.x * 26.0 + t * 0.65) * 0.0014 * waterMask;

  vec3 col = texture2D(u_riverTex, clamp(uv + vec2(rippleX, rippleY), 0.001, 0.999)).rgb;

  // Soft brightening on smile beats
  col *= (0.94 + 0.24 * clamp(u_brightness, 0.0, 1.0));

  // Subtle specular diamond-like glint on water surface (never clip-art)
  vec2 glintPos = vec2(0.62, 0.54);
  vec2 delta = (v_uv - glintPos) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  float dist = length(delta);
  float core = exp(-dist * 58.0);
  float rayH = exp(-abs(delta.y) * 260.0) * exp(-abs(delta.x) * 24.0);
  float rayV = exp(-abs(delta.x) * 260.0) * exp(-abs(delta.y) * 24.0);
  float pulse = 0.75 + 0.25 * sin(t * 2.1);
  float glintLight = (core * 0.95 + (rayH + rayV) * 0.48) * clamp(u_glint, 0.0, 1.0) * pulse;

  col += vec3(0.97, 0.95, 0.91) * glintLight * 0.85;

  vec2 c = v_uv - 0.5;
  col *= clamp(1.0 - dot(c, c) * 0.48, 0.6, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
