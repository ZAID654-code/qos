// QOS launcher: round the corners of the frosted glass (keeps blur inside the rounded shape)
uniform sampler2D tex;
uniform float W; uniform float H; uniform float rad;
float sd(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
void main(void) {
  vec2 px = cogl_tex_coord_in[0].xy * vec2(W, H);
  float d = sd(px - vec2(W, H) * 0.5, vec2(W, H) * 0.5, rad);
  float a = clamp(0.5 - d, 0.0, 1.0);
  cogl_color_out = texture2D(tex, cogl_tex_coord_in[0].xy) * a;
}
