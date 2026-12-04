// QOS light/dark reveal: the old picture stays outside a growing circle, a soft glowing edge leads the way
uniform sampler2D tex;
uniform float W; uniform float H; uniform float cx; uniform float cy; uniform float r;
void main(void) {
  vec2 uv = cogl_tex_coord_in[0].xy;
  vec2 px = uv * vec2(W, H);
  float d = length(px - vec2(cx, cy));
  float a = smoothstep(r - 24.0, r, d);
  vec4 c = texture2D(tex, uv);
  float edge = exp(-pow((d - r) / 10.0, 2.0)) * step(1.0, r);
  vec3 glow = vec3(0.75, 0.85, 1.0) * edge * 0.55;
  cogl_color_out = vec4(c.rgb * a + glow * c.a, c.a * a + edge * 0.35);
}
