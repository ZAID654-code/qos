// QOS Liquid Glass lens (c) 2026 Zaid: refraction at the edges, frost, dispersion, rim light
uniform sampler2D tex;
uniform float W; uniform float H;
uniform float rx; uniform float ry; uniform float rw; uniform float rh; uniform float rad;
uniform float bend; uniform float rim;
float sd(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
vec3 frost(vec2 px) {
  vec3 c = vec3(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
    c += texture2D(tex, (px + vec2(float(i), float(j)) * 3.0) / vec2(W, H)).rgb;
  return c / 9.0;
}
void main(void) {
  vec2 px = cogl_tex_coord_in[0].xy * vec2(W, H);
  vec2 c = vec2(rx + rw * 0.5, ry + rh * 0.5);
  vec2 p = px - c; vec2 b = vec2(rw, rh) * 0.5;
  float d = sd(p, b, rad);
  if (d > 1.0) { cogl_color_out = texture2D(tex, cogl_tex_coord_in[0].xy); return; }
  vec2 e = vec2(1.0, 0.0);
  vec2 n = normalize(vec2(sd(p + e.xy, b, rad) - sd(p - e.xy, b, rad), sd(p + e.yx, b, rad) - sd(p - e.yx, b, rad)) + 1e-5);
  float t = clamp(-d / rim, 0.0, 1.0);
  float m = 1.0 - sqrt(1.0 - (1.0 - t) * (1.0 - t));
  vec2 off = -n * m * bend * rim;
  vec3 col = frost(px + off);
  col.r = mix(col.r, texture2D(tex, (px + off * 1.25) / vec2(W, H)).r, 0.5);
  col.b = mix(col.b, texture2D(tex, (px + off * 0.75) / vec2(W, H)).b, 0.5);
  col = mix(col, vec3(0.15, 0.19, 0.24), 0.62);
  float edge = smoothstep(2.0, 0.0, abs(d + 1.0));
  col += edge * (0.28 + 0.32 * max(-n.y, 0.0));
  float a = clamp(0.5 - d, 0.0, 1.0);
  cogl_color_out = vec4(col * a, a);
}
