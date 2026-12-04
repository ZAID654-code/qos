// QOS glass: rounded corners + edge refraction (the rim bends what is behind it), chromatic rim, top-left light
uniform sampler2D tex;
uniform float W; uniform float H; uniform float rad;
float sd(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
void main(void) {
  vec2 size = vec2(W, H);
  vec2 uv = cogl_tex_coord_in[0].xy;
  vec2 p = uv * size - size * 0.5;
  vec2 b = size * 0.5;
  float d = sd(p, b, rad);
  float a = clamp(0.5 - d, 0.0, 1.0);
  // outward normal from the shape's distance field
  vec2 n = vec2(sd(p + vec2(1.0, 0.0), b, rad) - sd(p - vec2(1.0, 0.0), b, rad),
                sd(p + vec2(0.0, 1.0), b, rad) - sd(p - vec2(0.0, 1.0), b, rad));
  n = n / max(length(n), 1e-4);
  float rim = clamp(rad * 0.6, 8.0, 22.0);
  float t = clamp(1.0 + d / rim, 0.0, 1.0);          // 1 at the edge, 0 deeper inside
  vec2 off = -n * (t * t) * rim * 0.55 / size;         // pull the picture inward near the edge
  vec4 g = texture2D(tex, uv + off);
  vec4 col = vec4(texture2D(tex, uv + off * 1.25).r, g.g, texture2D(tex, uv + off * 0.75).b, g.a);
  float light = dot(n, normalize(vec2(-0.55, -0.85)));
  col.rgb += col.a * pow(t, 3.0) * (0.06 + 0.24 * max(light, 0.0));
  col.rgb *= 1.0 - pow(t, 4.0) * 0.14 * max(-light, 0.0);
  cogl_color_out = col * a;
}
