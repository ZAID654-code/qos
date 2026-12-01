#version 140

uniform sampler2D texUnit;
uniform float offset;
uniform vec2 renderTextureSize;
uniform vec2 halfpixel;
uniform vec4 glassRect;
uniform vec4 glassParams;

out vec4 fragColor;

float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec4 up(vec2 uv)
{
    vec4 sum = texture(texUnit, uv + vec2(-halfpixel.x * 2.0, 0.0) * offset);
    sum += texture(texUnit, uv + vec2(-halfpixel.x, halfpixel.y) * offset) * 2.0;
    sum += texture(texUnit, uv + vec2(0.0, halfpixel.y * 2.0) * offset);
    sum += texture(texUnit, uv + vec2(halfpixel.x, halfpixel.y) * offset) * 2.0;
    sum += texture(texUnit, uv + vec2(halfpixel.x * 2.0, 0.0) * offset);
    sum += texture(texUnit, uv + vec2(halfpixel.x, -halfpixel.y) * offset) * 2.0;
    sum += texture(texUnit, uv + vec2(0.0, -halfpixel.y * 2.0) * offset);
    sum += texture(texUnit, uv + vec2(-halfpixel.x, -halfpixel.y) * offset) * 2.0;
    return sum / 12.0;
}
void main(void)
{
    vec2 uv = vec2(gl_FragCoord.xy / renderTextureSize);
    if (glassParams.w < 0.5) {
        fragColor = up(uv);
        return;
    }
    // QOS Liquid Glass: a rounded lens. Pixels near the edge look inward, the middle magnifies slightly,
    // red/green/blue bend by different amounts (rainbow fringe), and the edge facing the light catches a highlight.
    vec2 h = glassRect.zw * 0.5;
    vec2 c = glassRect.xy + h;
    vec2 lp = gl_FragCoord.xy - c;
    float r = min(glassParams.x, min(h.x, h.y));
    float d = sdBox(lp, h, r);
    float dist = -d;
    float rim = max(2.0, min(glassParams.y, min(h.x, h.y) * 0.9));
    float t = clamp(dist / rim, 0.0, 1.0);
    float m = 1.0 - sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));
    float sr = min(max(r, rim * 1.2), min(h.x, h.y));
    vec2 n = vec2(sdBox(lp + vec2(1.0, 0.0), h, sr) - sdBox(lp - vec2(1.0, 0.0), h, sr),
                  sdBox(lp + vec2(0.0, 1.0), h, sr) - sdBox(lp - vec2(0.0, 1.0), h, sr));
    n /= max(length(n), 1e-4);
    vec2 off = -n * m * rim * glassParams.z / renderTextureSize;
    vec2 base = (c + lp / 1.03) / renderTextureSize;
    vec3 col = vec3(up(base + off * 0.8).r, up(base + off).g, up(base + off * 1.2).b);
    vec2 L = normalize(vec2(-0.45, 0.9));
    float edge = exp(-max(dist, 0.0) / 1.4);
    float band = exp(-max(dist, 0.0) / (rim * 0.32));
    float s1 = pow(max(dot(n, L), 0.0), 5.0);
    float s2 = pow(max(dot(n, -L), 0.0), 5.0) * 0.4;
    col += vec3(1.0) * (s1 + s2) * (edge * 0.9 + band * 0.18) + vec3(1.0) * edge * 0.07;
    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
