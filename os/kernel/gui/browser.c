/*
 * QOS Browser - a real web browser for the QOS kernel.
 * Fetches pages over QOS's own TCP/IP stack (kernel/net/qnet.c + http.c),
 * parses HTML and lays it out with the system font.
 * HTTPS sites and searches go through FrogFind, a plain-HTTP gateway.
 */
#include "types.h"
#include "printk.h"
#include "mm/kmalloc.h"
#include "net/http.h"
#include "gui/browser.h"
#include "media/media.h"

void *memset(void *s, int c, size_t n);
void *memcpy(void *dest, const void *src, size_t n);
size_t strlen(const char *s);
extern void gui_draw_rect(int x, int y, int w, int h, uint32_t color);
extern void gui_draw_char(int x, int y, char c, uint32_t fg, uint32_t bg);
extern const uint8_t font_data[256][16];
extern uint64_t arch_timer_get_ms(void);
extern int mouse_get_wheel(void);
extern void gui_blit(int x, int y, int w, int h, const uint32_t *px, int stride);

#define FW 8
#define FH 16
#define TOOLBAR_H 40
#define STATUS_H 20
#define SCROLLBAR_W 10
#define MARGIN 14

/* Colours */
#define C_BAR 0xF2F2F7
#define C_BAR_LINE 0xD1D1D6
#define C_FIELD 0xFFFFFF
#define C_TEXT 0x1C1C1E
#define C_DIM 0x8E8E93
#define C_LINK 0x0A64D6
#define C_H 0x111111
#define C_ACCENT 0x0A84FF
#define C_BG 0xFFFFFF
#define C_PRE_BG 0xF2F2F7

/* ------------------------------------------------------------------ document model */
#define ST_BOLD 1
#define ST_LINK 2
#define ST_PRE 4
#define ST_ITAL 8

enum { IT_WORD, IT_SPACE, IT_BR, IT_PARA, IT_HR, IT_BULLET };
struct item { uint8_t type, style, size; uint8_t pad; int text; int len; int link; };
struct run { int x, y, w, h; int text, len; uint8_t style, size; int link; };

#define MAX_ITEMS 40000
#define MAX_RUNS 40000
#define TEXT_CAP (768 * 1024)
#define MAX_LINKS 4000
#define URL_MAX HTTP_URL_MAX

static struct item *items; static int n_items;
static struct run *runs; static int n_runs;
static char *textbuf; static int text_len;
static char **links; static int n_links;
static int layout_w = -1, doc_h = 0;

static struct {
  int inited;
  char url[URL_MAX]; char title[96]; char status[128];
  int loading; uint64_t load_start; int via_ff;
  int scroll;
  char addr[URL_MAX]; int editing; int addr_len; int sel;
  char hist[24][URL_MAX]; int hist_n;
  int last_w, last_h, view_h;
  struct window *win;
} B;

static int lower(int c) { return (c >= 'A' && c <= 'Z') ? c + 32 : c; }
static int starts_ci(const char *s, const char *p) { while (*p) { if (lower(*s) != lower(*p)) return 0; s++; p++; } return 1; }
static void scopy(char *d, const char *s, size_t cap) { size_t i = 0; while (s && s[i] && i + 1 < cap) { d[i] = s[i]; i++; } d[i] = 0; }
static int strchr_c(const char *s, char c) { while (*s) if (*s++ == c) return 1; return 0; }
static void scat(char *d, const char *s, size_t cap) { size_t l = strlen(d); scopy(d + l, s, cap - l); }

/* ------------------------------------------------------------------ text helpers */
static int text_add(const char *s, int n) {
  if (text_len + n + 1 >= TEXT_CAP) return -1;
  int at = text_len; memcpy(textbuf + text_len, s, (size_t)n); text_len += n; textbuf[text_len++] = 0; return at;
}
static void add_item(int type, int style, int size, const char *s, int n, int link) {
  if (n_items >= MAX_ITEMS) return;
  /* collapse breaks */
  if (type == IT_SPACE && (n_items == 0 || items[n_items - 1].type != IT_WORD)) return;
  if ((type == IT_BR || type == IT_PARA) && n_items && items[n_items - 1].type == IT_SPACE) n_items--;
  if (type == IT_PARA && n_items && items[n_items - 1].type == IT_PARA) return;
  if (type == IT_PARA && n_items == 0) return;
  struct item *it = &items[n_items++]; it->type = (uint8_t)type; it->style = (uint8_t)style; it->size = (uint8_t)size; it->link = link; it->text = -1; it->len = 0;
  if (s && n > 0) { it->text = text_add(s, n); it->len = n; if (it->text < 0) n_items--; }
}

/* UTF-8 → the 8-bit font (ASCII + simple substitutions) */
static int utf8_char(const unsigned char *s, int *adv) {
  unsigned c = s[0];
  if (c < 0x80) { *adv = 1; return (int)c; }
  unsigned cp = 0; int n = 0;
  if ((c & 0xE0) == 0xC0) { cp = c & 0x1F; n = 1; } else if ((c & 0xF0) == 0xE0) { cp = c & 0x0F; n = 2; } else if ((c & 0xF8) == 0xF0) { cp = c & 0x07; n = 3; } else { *adv = 1; return '?'; }
  for (int i = 1; i <= n; i++) { if ((s[i] & 0xC0) != 0x80) { *adv = 1; return '?'; } cp = (cp << 6) | (s[i] & 0x3F); }
  *adv = n + 1;
  if (cp == 0xA0) return ' ';
  if (cp == 0x2018 || cp == 0x2019 || cp == 0x2032) return '\'';
  if (cp == 0x201C || cp == 0x201D || cp == 0x00AB || cp == 0x00BB) return '"';
  if (cp == 0x2013 || cp == 0x2014 || cp == 0x2212) return '-';
  if (cp == 0x2022 || cp == 0x00B7) return '*';
  if (cp == 0x2026) return '~'; /* ellipsis, expanded by caller */
  if (cp >= 0xC0 && cp <= 0xFF) { static const char *m = "AAAAAAACEEEEIIIIDNOOOOOxOUUUUYPsaaaaaaaceeeeiiiidnooooo/ouuuuypy"; return m[cp - 0xC0]; }
  if (cp == 0x00A9) return 'c';
  return '?';
}

static int decode_entity(const char *s, const char *end, char *out, int *consumed) {
  /* s points after '&' */
  struct { const char *n; char c; } ents[] = {{"amp", '&'}, {"lt", '<'}, {"gt", '>'}, {"quot", '"'}, {"apos", '\''}, {"nbsp", ' '}, {"#39", '\''}, {"mdash", '-'}, {"ndash", '-'}, {"hellip", '.'}, {"rsquo", '\''}, {"lsquo", '\''}, {"ldquo", '"'}, {"rdquo", '"'}, {"copy", 'c'}, {"middot", '*'}, {"bull", '*'}, {"raquo", '>'}, {"laquo", '<'}, {"times", 'x'}};
  if (s < end && *s == '#') {
    const char *p = s + 1; unsigned v = 0; int hex = 0;
    if (p < end && (*p == 'x' || *p == 'X')) { hex = 1; p++; }
    while (p < end && p - s < 9) { int c = *p, d = (c >= '0' && c <= '9') ? c - '0' : hex && (c | 32) >= 'a' && (c | 32) <= 'f' ? (c | 32) - 'a' + 10 : -1; if (d < 0) break; v = v * (hex ? 16 : 10) + (unsigned)d; p++; }
    if (p < end && *p == ';') p++;
    *consumed = (int)(p - s);
    if (v < 0x80) { *out = v ? (char)v : ' '; return 1; }
    if (v == 0xA0) { *out = ' '; return 1; }
    if (v == 0x2019 || v == 0x2018) { *out = '\''; return 1; }
    if (v == 0x201C || v == 0x201D) { *out = '"'; return 1; }
    if (v == 0x2013 || v == 0x2014) { *out = '-'; return 1; }
    *out = '?'; return 1;
  }
  for (unsigned i = 0; i < sizeof(ents) / sizeof(ents[0]); i++) {
    size_t l = strlen(ents[i].n);
    if (s + l <= end && starts_ci(s, ents[i].n)) { const char *p = s + l; if (p < end && *p == ';') p++; *consumed = (int)(p - s); *out = ents[i].c; return 1; }
  }
  *consumed = 0; return 0;
}

/* ------------------------------------------------------------------ URL handling */
static void url_origin(const char *base, char *out, size_t cap) {
  const char *p = base; if (starts_ci(p, "http://")) p += 7; else if (starts_ci(p, "https://")) p += 8;
  size_t pre = (size_t)(p - base); const char *e = p; while (*e && *e != '/' && *e != '?' && *e != '#') e++;
  size_t n = pre + (size_t)(e - p); if (n >= cap) n = cap - 1; memcpy(out, base, n); out[n] = 0;
}

static void resolve(const char *base, const char *href, char *out, size_t cap) {
  while (*href == ' ' || *href == '\n' || *href == '\t') href++;
  if (starts_ci(href, "http://") || starts_ci(href, "https://") || starts_ci(href, "qos:")) { scopy(out, href, cap); return; }
  if (href[0] == '/' && href[1] == '/') { scopy(out, starts_ci(base, "https:") ? "https:" : "http:", cap); scat(out, href, cap); return; }
  char origin[URL_MAX]; url_origin(base, origin, sizeof(origin));
  if (href[0] == '/') { scopy(out, origin, cap); scat(out, href, cap); return; }
  if (href[0] == '?') { scopy(out, base, cap); char *q = out; while (*q && *q != '?' && *q != '#') q++; *q = 0; scat(out, href, cap); return; }
  /* relative path: directory of base path */
  char dir[URL_MAX]; scopy(dir, base, sizeof(dir));
  { char *q = dir; while (*q && *q != '?' && *q != '#') q++; *q = 0; }
  size_t ol = strlen(origin); char *path = dir + ol; char *last = 0; for (char *q = path; *q; q++) if (*q == '/') last = q;
  if (last) last[1] = 0; else { dir[ol] = '/'; dir[ol + 1] = 0; }
  scopy(out, dir, cap); scat(out, href, cap);
  /* collapse ./ and ../ in path part */
  char *pp = out + ol; char tmp[URL_MAX]; size_t tl = 0; const char *r = pp;
  while (*r && tl + 1 < sizeof(tmp)) {
    if (r[0] == '/' && r[1] == '.' && (r[2] == '/' || r[2] == 0 || r[2] == '?')) { r += 2; continue; }
    if (r[0] == '/' && r[1] == '.' && r[2] == '.' && (r[3] == '/' || r[3] == 0 || r[3] == '?')) { r += 3; while (tl > 0 && tmp[tl - 1] != '/') tl--; if (tl > 0) tl--; continue; }
    tmp[tl++] = *r++;
  }
  tmp[tl] = 0; if (!tl) { tmp[0] = '/'; tmp[1] = 0; } scopy(pp, tmp, cap - ol);
}

static void urlencode(const char *s, char *out, size_t cap) {
  size_t k = 0; static const char hx[] = "0123456789ABCDEF";
  for (; *s && k + 4 < cap; s++) { unsigned char c = (unsigned char)*s;
    if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '-' || c == '_' || c == '.' || c == '~' || c == '/' || c == ':') out[k++] = (char)c;
    else if (c == ' ') out[k++] = '+';
    else { out[k++] = '%'; out[k++] = hx[c >> 4]; out[k++] = hx[c & 15]; } }
  out[k] = 0;
}

/* ------------------------------------------------------------------ HTML parser */
static int is_block(const char *t) {
  static const char *bl[] = {"p", "div", "section", "article", "header", "footer", "main", "nav", "aside", "table", "tr", "form", "blockquote", "ul", "ol", "dl", "dt", "dd", "center", "figure", "figcaption", "address", "h1", "h2", "h3", "h4", "h5", "h6", "pre", "li", "td", "th", "tbody", "thead", 0};
  for (int i = 0; bl[i]; i++) { const char *a = bl[i], *b = t; while (*a && *a == *b) { a++; b++; } if (!*a && !*b) return 1; }
  return 0;
}

static int get_attr(const char *tag, const char *tend, const char *name, char *out, size_t cap) {
  size_t nl = strlen(name);
  for (const char *p = tag; p + nl < tend; p++) {
    if ((p == tag || p[-1] == ' ' || p[-1] == '\t' || p[-1] == '\n' || p[-1] == '\r') && starts_ci(p, name)) {
      const char *q = p + nl; while (q < tend && *q == ' ') q++;
      if (q >= tend || *q != '=') continue; q++; while (q < tend && *q == ' ') q++;
      char quote = 0; if (*q == '"' || *q == '\'') quote = *q++;
      size_t k = 0;
      while (q < tend && k + 1 < cap) { if (quote ? *q == quote : (*q == ' ' || *q == '>')) break;
        if (*q == '&') { char c; int used; if (decode_entity(q + 1, tend, &c, &used)) { out[k++] = c; q += 1 + used; continue; } }
        out[k++] = *q++; }
      out[k] = 0; return 1;
    }
  }
  return 0;
}

static void emit_text(const char *s, int n, int style, int size, int link) {
  /* split into words; s is already entity-decoded, ASCII */
  int i = 0;
  if (style & ST_PRE) {
    int st = 0;
    for (i = 0; i <= n; i++) {
      if (i == n || s[i] == '\n') { if (i > st) add_item(IT_WORD, style, size, s + st, i - st, link); if (i < n) add_item(IT_BR, style, size, 0, 0, -1); st = i + 1; }
    }
    return;
  }
  while (i < n) {
    if (s[i] == ' ' || s[i] == '\n' || s[i] == '\t' || s[i] == '\r') { add_item(IT_SPACE, style, size, 0, 0, link); while (i < n && (s[i] == ' ' || s[i] == '\n' || s[i] == '\t' || s[i] == '\r')) i++; continue; }
    int st = i; while (i < n && s[i] != ' ' && s[i] != '\n' && s[i] != '\t' && s[i] != '\r') i++;
    add_item(IT_WORD, style, size, s + st, i - st, link);
  }
}

static void parse_html(const char *html, size_t len, const char *base, int plain) {
  n_items = 0; text_len = 0; n_links = 0; B.title[0] = 0;
  const char *p = html, *end = html + len;
  int bold = 0, pre = 0, ital = 0, hsize = 0, link = -1, skip = 0, in_title = 0, list_depth = 0;
  char tbuf[2048]; int tl = 0; char titlebuf[96]; int til = 0;
  /* plain text documents */
  if (plain) {
    int st = ST_PRE; emit_text(html, (int)(len > 200000 ? 200000 : len), st, 0, -1); return;
  }
#define FLUSH() do { if (tl) { int st = (bold ? ST_BOLD : 0) | (pre ? ST_PRE : 0) | (ital ? ST_ITAL : 0) | (link >= 0 ? ST_LINK : 0); emit_text(tbuf, tl, st, hsize, link); tl = 0; } } while (0)
  while (p < end) {
    if (*p == '<') {
      if (p + 4 <= end && p[1] == '!' && p[2] == '-' && p[3] == '-') { const char *q = p + 4; while (q + 3 <= end && !(q[0] == '-' && q[1] == '-' && q[2] == '>')) q++; p = q + 3; continue; }
      const char *q = p + 1; char quote = 0; while (q < end) { if (quote) { if (*q == quote) quote = 0; } else if (*q == '"' || *q == '\'') quote = *q; else if (*q == '>') break; q++; }
      if (q >= end) break;
      const char *tag = p + 1, *tend = q; int closing = 0; if (*tag == '/') { closing = 1; tag++; }
      char name[16]; int nl = 0; while (tag < tend && nl < 15 && ((*tag >= 'a' && *tag <= 'z') || (*tag >= 'A' && *tag <= 'Z') || (*tag >= '0' && *tag <= '9'))) name[nl++] = (char)lower(*tag++); name[nl] = 0;
      p = q + 1;
      if (!nl) continue;
      #define IS(x) (starts_ci(name, x) && name[strlen(x)] == 0)
      if (IS("script") || IS("style") || IS("noscript") || IS("svg") || IS("template") || IS("select") || IS("iframe") || IS("button")) {
        if (!closing) { /* skip to closing tag */ char cl[20] = "</"; scat(cl, name, sizeof(cl)); const char *r = p; while (r + (int)strlen(cl) <= end && !starts_ci(r, cl)) r++; const char *g = r; while (g < end && *g != '>') g++; p = g < end ? g + 1 : end; }
        continue;
      }
      if (IS("title")) { if (!closing) { in_title = 1; til = 0; } else { in_title = 0; titlebuf[til] = 0; scopy(B.title, titlebuf, sizeof(B.title)); } continue; }
      if (IS("head")) { skip = !closing; continue; }
      if (IS("body")) { skip = 0; continue; }
      FLUSH();
      if (IS("br")) { add_item(IT_BR, 0, hsize, 0, 0, -1); continue; }
      if (IS("hr")) { add_item(IT_HR, 0, 0, 0, 0, -1); continue; }
      if (IS("b") || IS("strong") || IS("th")) { bold = closing ? (bold ? bold - 1 : 0) : bold + 1; if (IS("th") && !closing) add_item(IT_SPACE, 0, 0, 0, 0, -1); continue; }
      if (IS("i") || IS("em") || IS("cite")) { ital = closing ? (ital ? ital - 1 : 0) : ital + 1; continue; }
      if (IS("pre")) { add_item(IT_PARA, 0, 0, 0, 0, -1); pre = !closing; continue; }
      if (name[0] == 'h' && name[1] >= '1' && name[1] <= '6' && !name[2]) { add_item(IT_PARA, 0, 0, 0, 0, -1); hsize = closing ? 0 : (name[1] - '0'); bold = closing ? 0 : 1; continue; }
      if (IS("li")) { if (!closing) { add_item(IT_BR, 0, 0, 0, 0, -1); add_item(IT_BULLET, 0, (uint8_t)(list_depth > 3 ? 3 : list_depth), 0, 0, -1); } continue; }
      if (IS("ul") || IS("ol")) { list_depth += closing ? -1 : 1; if (list_depth < 0) list_depth = 0; add_item(IT_PARA, 0, 0, 0, 0, -1); continue; }
      if (IS("td")) { if (!closing) add_item(IT_SPACE, 0, 0, 0, 0, -1); add_item(IT_WORD, 0, 0, " ", 1, -1); continue; }
      if (IS("a")) {
        if (closing) { link = -1; continue; }
        char href[URL_MAX]; if (get_attr(tag, tend, "href", href, sizeof(href)) && !starts_ci(href, "javascript:") && !starts_ci(href, "mailto:") && href[0] != '#' && n_links < MAX_LINKS) {
          char abs[URL_MAX]; resolve(base, href, abs, sizeof(abs)); size_t l = strlen(abs) + 1; links[n_links] = kmalloc(l); if (links[n_links]) { memcpy(links[n_links], abs, l); link = n_links++; }
        }
        continue;
      }
      if (IS("img")) { char alt[120]; if (get_attr(tag, tend, "alt", alt, sizeof(alt)) && alt[0]) { char b2[140]; scopy(b2, "[", sizeof(b2)); scat(b2, alt, sizeof(b2)); scat(b2, "]", sizeof(b2)); emit_text(b2, (int)strlen(b2), ST_ITAL | (link >= 0 ? ST_LINK : 0), hsize, link); } continue; }
      if (IS("input")) { char v[80]; char ty[20]; ty[0] = 0; get_attr(tag, tend, "type", ty, sizeof(ty)); if (starts_ci(ty, "hidden")) continue; if (get_attr(tag, tend, "value", v, sizeof(v)) || get_attr(tag, tend, "placeholder", v, sizeof(v))) { char b2[100]; scopy(b2, "[ ", sizeof(b2)); scat(b2, v, sizeof(b2)); scat(b2, " ]", sizeof(b2)); emit_text(b2, (int)strlen(b2), 0, 0, -1); } continue; }
      if (is_block(name)) { add_item(IS("tr") || IS("dt") || IS("dd") || IS("td") ? IT_BR : IT_PARA, 0, 0, 0, 0, -1); continue; }
      continue;
      #undef IS
    }
    /* text */
    char c;
    if (*p == '&') { int used; if (decode_entity(p + 1, end, &c, &used) && used) { p += 1 + used; } else { c = '&'; p++; } }
    else if ((unsigned char)*p >= 0x80) { int adv; int v = utf8_char((const unsigned char *)p, &adv); p += adv; if (v == '~') { if (in_title && til + 3 < 95) { titlebuf[til++] = '.'; titlebuf[til++] = '.'; titlebuf[til++] = '.'; } else if (!skip && tl + 3 < (int)sizeof(tbuf)) { tbuf[tl++] = '.'; tbuf[tl++] = '.'; tbuf[tl++] = '.'; } continue; } c = (char)v; }
    else c = *p++;
    if (in_title) { if (til < 95 && !(c == '\n' || (c == ' ' && (til == 0 || titlebuf[til - 1] == ' ')))) titlebuf[til++] = c == '\n' ? ' ' : c; continue; }
    if (skip) continue;
    tbuf[tl++] = c; if (tl >= (int)sizeof(tbuf) - 4) { FLUSH(); }
  }
  FLUSH();
#undef FLUSH
}

/* ------------------------------------------------------------------ layout */
static int scale_of(int size) { return size == 1 ? 2 : 1; }
static int line_h(int size) { return size == 1 ? 40 : size == 2 ? 24 : size == 3 ? 22 : 20; }

static void layout(int width) {
  n_runs = 0; layout_w = width;
  int x = MARGIN, y = 10, lh = 20, maxx = width - MARGIN; int indent = 0;
  for (int i = 0; i < n_items && n_runs < MAX_RUNS; i++) {
    struct item *it = &items[i]; int sc = scale_of(it->size);
    switch (it->type) {
      case IT_PARA: if (x > MARGIN + indent || 1) { y += lh + (x > MARGIN ? 8 : 4); } x = MARGIN; indent = 0; lh = 20; break;
      case IT_BR: if (x > MARGIN + indent) y += lh; x = MARGIN + indent; lh = 20; break;
      case IT_HR: if (x > MARGIN) y += lh; y += 8; runs[n_runs++] = (struct run){MARGIN, y, width - 2 * MARGIN, 1, -1, 0, 0, 0xFF, -1}; y += 10; x = MARGIN; break;
      case IT_BULLET: indent = 14 + it->size * 16; x = MARGIN + indent; runs[n_runs++] = (struct run){x - 12, y, 8, 16, -1, 0, 0, 0xFE, -1}; break;
      case IT_SPACE: if (x > MARGIN + indent) { if (it->link >= 0 && (i + 1 >= n_items || items[i + 1].link != it->link || i == 0 || items[i - 1].link != it->link)) it->link = -1, it->style &= (uint8_t)~ST_LINK; int w = FW * sc; if (x + w < maxx) { runs[n_runs++] = (struct run){x, y, w, FH * sc, -1, 0, it->style, it->size, it->link}; x += w; } } break;
      case IT_WORD: {
        int w = it->len * FW * sc; if (it->style & ST_BOLD) w += 0;
        int lhi = line_h(it->size); if (lhi > lh) lh = lhi;
        if (x + w > maxx && x > MARGIN + indent) { y += lh; x = MARGIN + indent; lh = lhi; }
        int t = it->text, len = it->len;
        while (len > 0 && n_runs < MAX_RUNS) {
          int fit = (maxx - x) / (FW * sc); if (fit < 1) fit = 1;
          int take = len < fit ? len : fit;
          runs[n_runs++] = (struct run){x, y, take * FW * sc, FH * sc, t, take, it->style, it->size, it->link};
          x += take * FW * sc; t += take; len -= take;
          if (len > 0) { y += lh; x = MARGIN + indent; }
        }
      } break;
    }
  }
  doc_h = y + lh + 20;
}

/* ------------------------------------------------------------------ navigation */
static const char START_PAGE[] =
  "<html><head><title>QOS Start</title></head><body>"
  "<h1>QOS Browser</h1><p>A real web browser running on the QOS kernel, with its own TCP/IP stack.</p>"
  "<h2>Search the web</h2><p>Type in the address bar and press Enter. Words are searched with FrogFind; web addresses open directly.</p>"
  "<h2>Start here</h2><ul>"
  "<li><a href=\"http://frogfind.com/\">FrogFind</a> - search engine for simple browsers</li>"
  "<li><a href=\"http://68k.news/\">68k.news</a> - today's headlines</li>"
  "<li><a href=\"https://en.wikipedia.org/wiki/Jordan\">Wikipedia: Jordan</a> (through FrogFind)</li>"
  "<li><a href=\"http://info.cern.ch/\">info.cern.ch</a> - the first website ever</li>"
  "<li><a href=\"http://example.com/\">example.com</a></li>"
  "<li><a href=\"http://neverssl.com/\">neverssl.com</a></li>"
  "</ul><h2>How it works</h2><p>Plain http:// pages load straight over QOS networking. Secure https:// sites are fetched through the FrogFind gateway, which turns them into simple pages.</p>"
  "<hr><p><i>QOS (c) 2026 Zaid. Kernel based on Vib-OS (MIT).</i></p></body></html>";

static void ensure_init(void) {
  if (B.inited) return;
  items = kmalloc(sizeof(struct item) * MAX_ITEMS); runs = kmalloc(sizeof(struct run) * MAX_RUNS);
  textbuf = kmalloc(TEXT_CAP); links = kmalloc(sizeof(char *) * MAX_LINKS);
  B.inited = 1;
}

static void free_links(void) { for (int i = 0; i < n_links; i++) if (links[i]) kfree(links[i]); n_links = 0; }

static void set_title(void) {
  if (!B.win) return; char t[64]; scopy(t, "Browser", sizeof(t));
  if (B.title[0]) { scat(t, " - ", sizeof(t)); scat(t, B.title, sizeof(t)); }
  else if (B.url[0] && !starts_ci(B.url, "qos:")) { char o[96]; url_origin(B.url, o, sizeof(o)); const char *h = o; if (starts_ci(h, "http://")) h += 7; scat(t, " - ", sizeof(t)); scat(t, h, sizeof(t)); }
  extern void browser_set_window_title(struct window *w, const char *t);
  browser_set_window_title(B.win, t);
}

static void show_html(const char *html, size_t len, const char *base) {
  const char *ct = http_content_type(); int plain = base && !starts_ci(base, "qos:") && starts_ci(ct, "text/plain");
  free_links(); parse_html(html, len, base, plain); layout_w = -1; B.scroll = 0; set_title();
}


static void go(const char *target, int push);
/* ------------------------------------------------------------------ QOS Web Engine
 * Any website: a real Chromium on the host computer (tools/qos-web-bridge.py) renders the page
 * and streams it into QOS as JPEG frames over plain HTTP; clicks, scrolling and typing go back.
 * Guest address of the host under QEMU user networking: 10.0.2.2. */
#define ENG_BASE "http://10.0.2.2:8090"
#define ENG_Q 16
static struct {
  int probed, on, busy, frame_req; char inflight[URL_MAX];
  char q[ENG_Q][URL_MAX]; int qn;
  uint32_t *px; int fw, fh; uint64_t last_act, next_poll, t_sent; int last_ms; int wheel;
  int reqw, reqh; char loading;
} E;

static void eng_sz(char *u, size_t cap) {
  char nb[24]; int k; int v;
  scat(u, (strchr_c(u, '?') ? "&w=" : "?w="), cap);
  v = E.reqw; k = 0; { char t[12]; int ti = 0; do { t[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = t[--ti]; } nb[k] = 0; scat(u, nb, cap);
  scat(u, "&h=", cap); v = E.reqh; k = 0; { char t[12]; int ti = 0; do { t[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = t[--ti]; } nb[k] = 0; scat(u, nb, cap);
  scat(u, "&q=60", cap);
}
static void eng_push(const char *path) {
  if (!path) return;
  /* coalesce typing */
  if (E.qn && starts_ci(path, "/type?t=") && starts_ci(E.q[E.qn - 1], "/type?t=")) { scat(E.q[E.qn - 1], path + 8, URL_MAX); return; }
  if (E.qn && starts_ci(path, "/scroll?") && starts_ci(E.q[E.qn - 1], "/scroll?")) { scopy(E.q[E.qn - 1], path, URL_MAX); return; }
  if (E.qn == ENG_Q) { for (int i = 1; i < ENG_Q; i++) scopy(E.q[i - 1], E.q[i], URL_MAX); E.qn--; }
  scopy(E.q[E.qn++], path, URL_MAX);
}
static void eng_send(const char *path) {
  char u[URL_MAX]; scopy(u, ENG_BASE, sizeof(u)); scat(u, path, sizeof(u)); eng_sz(u, sizeof(u));
  scopy(E.inflight, path, sizeof(E.inflight)); E.frame_req = starts_ci(path, "/frame");
  http_start(u); E.busy = 1; E.t_sent = arch_timer_get_ms();
  if (!starts_ci(path, "/frame") && !starts_ci(path, "/scroll") && !starts_ci(path, "/type")) { B.loading = 1; B.load_start = E.t_sent; }
}
static void eng_act(const char *path) { E.last_act = arch_timer_get_ms(); eng_push(path); }
static void eng_open(const char *target) {
  char enc[URL_MAX], p[URL_MAX]; urlencode(target && target[0] ? target : "https://www.bing.com/", enc, sizeof(enc));
  scopy(p, "/open?url=", sizeof(p)); scat(p, enc, sizeof(p)); eng_act(p);
  scopy(B.addr, target, sizeof(B.addr)); scopy(B.status, "QOS Web Engine - opening...", sizeof(B.status));
}
static void url_decode_into(const char *s, char *o, size_t cap) {
  size_t k = 0; while (*s && k + 1 < cap) { if (*s == '%' && s[1] && s[2]) { int a = s[1], b = s[2]; a = a <= '9' ? a - '0' : (a | 32) - 'a' + 10; b = b <= '9' ? b - '0' : (b | 32) - 'a' + 10; o[k++] = (char)(a * 16 + b); s += 3; } else o[k++] = *s++; } o[k] = 0;
}
static void eng_done(int r) {
  E.busy = 0; E.last_ms = (int)(arch_timer_get_ms() - E.t_sent);
  if (!E.probed) {
    E.probed = 1; B.loading = 0;
    if (r > 0) { size_t n; const char *b = http_body(&n); if (n >= 2 && b[0] == 'o' && b[1] == 'k') { E.on = 1; scopy(B.status, "QOS Web Engine connected - any website works", sizeof(B.status)); if (!E.qn) eng_open("https://www.bing.com/"); return; } }
    scopy(B.status, "Native mode (start tools/qos-web-bridge.py on the host for any website)", sizeof(B.status));
    go("qos:start", 1); return;
  }
  if (!starts_ci(E.inflight, "/frame")) B.loading = 0;
  if (r < 0) { scopy(B.status, "QOS Web Engine: ", sizeof(B.status)); scat(B.status, http_error(), sizeof(B.status)); E.next_poll = arch_timer_get_ms() + 3000; return; }
  size_t n; const char *b = http_body(&n);
  if (!starts_ci(http_content_type(), "image/jpeg")) { E.next_poll = arch_timer_get_ms() + 1500; return; }
  if (!E.px) E.px = kmalloc(1024 * 768 * 4);
  media_image_t img; img.pixels = 0;
  if (E.px && media_decode_jpeg_buffer((const uint8_t *)b, n, &img, E.px, 1024 * 768 * 4) == 0) { E.fw = (int)img.width; E.fh = (int)img.height; }
  char t[URL_MAX];
  if (http_header("X-Url", t, sizeof(t)) > 0) { char d[URL_MAX]; url_decode_into(t, d, sizeof(d)); scopy(B.url, d, sizeof(B.url)); if (!B.editing) scopy(B.addr, d, sizeof(B.addr)); }
  if (http_header("X-Title", t, sizeof(t)) >= 0) { char d[96]; url_decode_into(t, d, sizeof(d)); scopy(B.title, d, sizeof(B.title)); set_title(); }
  E.loading = (http_header("X-Loading", t, sizeof(t)) > 0 && t[0] == '1');
  { char s2[128]; scopy(s2, "QOS Web Engine  -  ", sizeof(s2)); char nb[16]; int k = 0, v = (int)(n / 1024); char tt[12]; int ti = 0; do { tt[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = tt[--ti]; nb[k] = 0;
    scat(s2, nb, sizeof(s2)); scat(s2, " KB frame, ", sizeof(s2)); k = 0; v = E.last_ms; ti = 0; do { tt[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = tt[--ti]; nb[k] = 0; scat(s2, nb, sizeof(s2)); scat(s2, " ms", sizeof(s2));
    scopy(B.status, s2, sizeof(B.status)); }
  uint64_t now = arch_timer_get_ms();
  E.next_poll = now + ((E.loading || now - E.last_act < 8000) ? 900 : 4000);
}
static void eng_tick(void) {
  if (E.busy) { int r = http_poll(); if (r == 0) { if (!E.frame_req && B.loading) scopy(B.status, "QOS Web Engine - loading page...", sizeof(B.status)); return; } eng_done(r); return; }
  if (!E.on) return;
  if (E.wheel) { char p[48]; int dy = -E.wheel * 120; E.wheel = 0; scopy(p, "/scroll?dy=", sizeof(p)); if (dy < 0) { scat(p, "-", sizeof(p)); dy = -dy; } char nb[12]; int k = 0; char t[12]; int ti = 0; do { t[ti++] = (char)('0' + dy % 10); dy /= 10; } while (dy); while (ti) nb[k++] = t[--ti]; nb[k] = 0; scat(p, nb, sizeof(p)); eng_push(p); }
  if (E.qn) { char p[URL_MAX]; scopy(p, E.q[0], sizeof(p)); for (int i = 1; i < E.qn; i++) scopy(E.q[i - 1], E.q[i], URL_MAX); E.qn--; eng_send(p); return; }
  if (B.win && arch_timer_get_ms() >= E.next_poll) eng_send("/frame");
}
static void eng_probe(void) { if (E.probed || E.busy) return; scopy(E.inflight, "/state", sizeof(E.inflight)); char u[64]; scopy(u, ENG_BASE "/state", sizeof(u)); http_start(u); E.busy = 1; E.t_sent = arch_timer_get_ms(); B.loading = 1; B.load_start = E.t_sent; scopy(B.status, "Looking for the QOS Web Engine...", sizeof(B.status)); }

static void go(const char *target, int push) {
  ensure_init();
  if (E.on && !starts_ci(target, "qos:")) { eng_open(target); B.editing = 0; return; }
  if (E.on && starts_ci(target, "qos:")) { eng_open("https://www.bing.com/"); B.editing = 0; return; }
  char url[URL_MAX];
  if (starts_ci(target, "qos:") || !target[0]) {
    scopy(B.url, "qos:start", sizeof(B.url)); scopy(B.addr, "", sizeof(B.addr));
    show_html(START_PAGE, sizeof(START_PAGE) - 1, "qos:start"); scopy(B.status, "Ready", sizeof(B.status)); B.loading = 0; B.via_ff = 0;
  } else {
    /* is it a URL or a search? */
    int has_dot = 0, has_space = 0; for (const char *s = target; *s; s++) { if (*s == '.') has_dot = 1; if (*s == ' ') has_space = 1; }
    char enc[URL_MAX];
    if (starts_ci(target, "http://")) scopy(url, target, sizeof(url));
    else if (starts_ci(target, "https://")) { urlencode(target, enc, sizeof(enc)); scopy(url, "http://frogfind.com/read.php?a=", sizeof(url)); scat(url, enc, sizeof(url)); }
    else if (has_dot && !has_space) { scopy(url, "http://", sizeof(url)); scat(url, target, sizeof(url)); }
    else { urlencode(target, enc, sizeof(enc)); scopy(url, "http://frogfind.com/?q=", sizeof(url)); scat(url, enc, sizeof(url)); }
    B.via_ff = starts_ci(url, "http://frogfind.com/");
    scopy(B.url, url, sizeof(B.url)); scopy(B.addr, (starts_ci(target, "https://") || (!(has_dot && !has_space) && !starts_ci(target, "http://"))) ? target : url, sizeof(B.addr));
    http_start(url); B.loading = 1; B.load_start = arch_timer_get_ms(); scopy(B.status, "Looking up server...", sizeof(B.status));
  }
  if (push) { if (B.hist_n == 24) { for (int i = 1; i < 24; i++) scopy(B.hist[i - 1], B.hist[i], URL_MAX); B.hist_n--; } scopy(B.hist[B.hist_n++], target[0] ? target : "qos:start", URL_MAX); }
  B.editing = 0;
}

static void back(void) {
  if (E.on) { eng_act("/back"); return; } if (B.hist_n > 1) { B.hist_n--; char t[URL_MAX]; scopy(t, B.hist[B.hist_n - 1], sizeof(t)); go(t, 0); } }

/* Called every frame from the GUI loop */
void browser_tick(void) {
  if (E.busy || E.on) { eng_tick(); return; }
  if (!B.loading) return;
  int r = http_poll();
  if (r == 0) {
    size_t got = http_progress(); uint64_t secs = (arch_timer_get_ms() - B.load_start) / 1000;
    char s[128]; scopy(s, got ? "Loading... " : (http_state() == 1 ? "Looking up server... " : "Connecting... "), sizeof(s));
    if (got) { char nb[16]; int k = 0; size_t v = got / 1024; char t[16]; int ti = 0; do { t[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = t[--ti]; nb[k] = 0; scat(s, nb, sizeof(s)); scat(s, " KB ", sizeof(s)); }
    { char nb[8]; int k = 0; uint64_t v = secs; char t[8]; int ti = 0; do { t[ti++] = (char)('0' + v % 10); v /= 10; } while (v && ti < 6); while (ti) nb[k++] = t[--ti]; nb[k] = 0; scat(s, "(", sizeof(s)); scat(s, nb, sizeof(s)); scat(s, "s)", sizeof(s)); }
    scopy(B.status, s, sizeof(B.status));
    return;
  }
  B.loading = 0;
  if (r < 0 && starts_ci(http_url(), "https://") && starts_ci(http_error(), "Redirected to HTTPS")) {
    char t[URL_MAX]; scopy(t, http_url(), sizeof(t)); if (B.hist_n) B.hist_n--; go(t, 1); return;
  }
  if (r < 0) {
    const char *e = http_error();
    char page[1400]; scopy(page, "<html><head><title>Can't open page</title></head><body><h2>QOS can't open this page</h2><p><b>", sizeof(page));
    scat(page, e, sizeof(page)); scat(page, "</b></p><p>", sizeof(page)); scat(page, B.url, sizeof(page));
    scat(page, "</p><p>Check the address, or try again. Secure (https) sites open through FrogFind.</p><p><a href=\"qos:start\">Back to the start page</a></p></body></html>", sizeof(page));
    show_html(page, strlen(page), "qos:start"); scopy(B.status, e, sizeof(B.status)); return;
  }
  size_t n; const char *body = http_body(&n);
  const char *final = http_url();
  { const char *ct = http_content_type(); if (ct[0] && !starts_ci(ct, "text/") && !starts_ci(ct, "application/xhtml") && !starts_ci(ct, "application/xml")) {
      char page[600]; scopy(page, "<html><head><title>File</title></head><body><h2>This is a file, not a web page</h2><p>Type: ", sizeof(page)); scat(page, ct, sizeof(page));
      scat(page, "</p><p>QOS Browser shows text and web pages. Images and downloads aren't supported yet.</p></body></html>", sizeof(page));
      show_html(page, strlen(page), "qos:start"); scopy(B.status, "Not a web page", sizeof(B.status)); return; } } scopy(B.url, final, sizeof(B.url));
  if (!B.via_ff) scopy(B.addr, final, sizeof(B.addr));
  show_html(body, n, final);
  char s[128]; scopy(s, "Done", sizeof(s)); if (http_status() != 200) { char nb[8]; int st = http_status(); nb[0] = (char)('0' + st / 100); nb[1] = (char)('0' + st / 10 % 10); nb[2] = (char)('0' + st % 10); nb[3] = 0; scopy(s, "HTTP ", sizeof(s)); scat(s, nb, sizeof(s)); }
  if (B.via_ff) scat(s, "  -  via FrogFind (secure sites and search)", sizeof(s));
  scopy(B.status, s, sizeof(B.status));
}

void browser_open(struct window *win) { B.win = win; ensure_init(); if (!E.probed) { eng_probe(); return; } if (!B.url[0]) go("qos:start", 1); else set_title(); }

/* ------------------------------------------------------------------ drawing */
static int clip_x0, clip_y0, clip_x1, clip_y1;
static void ch(int x, int y, char c, uint32_t fg, uint32_t bg, int sc, int bold) {
  if (sc == 1) {
    if (x < clip_x0 || y < clip_y0 || x + FW > clip_x1 || y + FH > clip_y1) return;
    gui_draw_char(x, y, c, fg, bg); if (bold) { const uint8_t *g = font_data[(unsigned char)c]; for (int r = 0; r < FH; r++) for (int cl = 0; cl < FW - 1; cl++) if (g[r] & (0x80 >> cl)) gui_draw_rect(x + cl + 1, y + r, 1, 1, fg); }
    return;
  }
  if (x < clip_x0 || y < clip_y0 || x + FW * sc > clip_x1 || y + FH * sc > clip_y1) return;
  const uint8_t *g = font_data[(unsigned char)c];
  gui_draw_rect(x, y, FW * sc, FH * sc, bg);
  for (int r = 0; r < FH; r++) for (int cl = 0; cl < FW; cl++) if (g[r] & (0x80 >> cl)) gui_draw_rect(x + cl * sc, y + r * sc, sc + (bold ? 1 : 0), sc, fg);
}
static void str(int x, int y, const char *s, uint32_t fg, uint32_t bg, int max_chars) { for (int i = 0; s[i] && i < max_chars; i++) ch(x + i * FW, y, s[i], fg, bg, 1, 0); }

static void round_rect(int x, int y, int w, int h, uint32_t c) { gui_draw_rect(x + 2, y, w - 4, h, c); gui_draw_rect(x, y + 2, w, h - 4, c); gui_draw_rect(x + 1, y + 1, w - 2, h - 2, c); }

void browser_draw(struct window *win, int cx, int cy, int cw, int chh) {
  ensure_init(); B.win = win; if (!B.url[0]) go("qos:start", 1);
  B.last_w = cw; B.last_h = chh;
  clip_x0 = cx; clip_y0 = cy; clip_x1 = cx + cw; clip_y1 = cy + chh;
  /* toolbar */
  gui_draw_rect(cx, cy, cw, TOOLBAR_H, C_BAR); gui_draw_rect(cx, cy + TOOLBAR_H - 1, cw, 1, C_BAR_LINE);
  uint32_t bcol = B.hist_n > 1 ? C_ACCENT : 0xC7C7CC;
  /* back chevron */
  for (int i = 0; i < 7; i++) { gui_draw_rect(cx + 18 - i, cy + 13 + i, 2, 2, bcol); gui_draw_rect(cx + 18 - i, cy + 26 - i, 2, 2, bcol); }
  /* reload / stop */
  if (B.loading) { for (int i = 0; i < 10; i++) { gui_draw_rect(cx + 40 + i, cy + 15 + i, 2, 2, C_ACCENT); gui_draw_rect(cx + 49 - i, cy + 15 + i, 2, 2, C_ACCENT); } }
  else { int ox = cx + 45, oy = cy + 20; static const signed char pts[][2] = {{0,-6},{2,-6},{4,-5},{5,-4},{6,-2},{6,0},{6,2},{5,4},{4,5},{2,6},{0,6},{-2,6},{-4,5},{-5,4},{-6,2},{-6,0},{-6,-2},{-5,-4},{-4,-5}};
    for (unsigned i = 0; i < sizeof(pts) / 2; i++) gui_draw_rect(ox + pts[i][0], oy + pts[i][1], 2, 2, C_ACCENT);
    gui_draw_rect(ox - 1, oy - 9, 2, 2, C_ACCENT); gui_draw_rect(ox + 1, oy - 8, 2, 2, C_ACCENT); gui_draw_rect(ox + 1, oy - 5, 2, 2, C_ACCENT); gui_draw_rect(ox - 1, oy - 4, 2, 2, C_ACCENT); }
  /* home */
  { int hx = cx + 66, hy = cy + 13; for (int i = 0; i < 6; i++) gui_draw_rect(hx + 6 - i, hy + i, 2 + i * 2, 1, C_ACCENT); gui_draw_rect(hx + 2, hy + 6, 10, 7, C_ACCENT); gui_draw_rect(hx + 5, hy + 9, 4, 4, C_BAR); }
  /* address field */
  int ax = cx + 92, aw = cw - 92 - 10;
  round_rect(ax, cy + 7, aw, 26, B.editing ? 0xFFFFFF : 0xE5E5EA);
  if (B.editing) { gui_draw_rect(ax, cy + 7, aw, 1, C_ACCENT); gui_draw_rect(ax, cy + 32, aw, 1, C_ACCENT); }
  int maxc = (aw - 20) / FW;
  const char *shown = B.editing ? B.addr : (B.addr[0] ? B.addr : "Search or enter website");
  if (!B.editing && B.addr[0]) { if (starts_ci(shown, "http://")) shown += 7; }
  int sl = (int)strlen(shown); const char *from = (B.editing && sl > maxc) ? shown + (sl - maxc) : shown;
  uint32_t fieldbg = B.editing ? 0xFFFFFF : 0xE5E5EA;
  if (B.editing && B.sel) { int n = (int)strlen(from); if (n > maxc) n = maxc; gui_draw_rect(ax + 9, cy + 11, n * FW + 2, 18, 0xB3D7FF); fieldbg = 0xB3D7FF; }
  str(ax + 10, cy + 12, from, B.addr[0] || B.editing ? C_TEXT : C_DIM, fieldbg, maxc);
  if (B.editing && !B.sel && ((arch_timer_get_ms() / 500) & 1) == 0) { int cxp = ax + 10 + (sl > maxc ? maxc : sl) * FW; gui_draw_rect(cxp, cy + 11, 2, 18, C_ACCENT); }
  if (B.loading) { uint64_t t = arch_timer_get_ms() - B.load_start; int pw = (int)((uint64_t)aw * (t > 20000 ? 19000 : t) / 20000); gui_draw_rect(ax, cy + 31, pw, 2, C_ACCENT); }

  /* content */
  int vy = cy + TOOLBAR_H, vh = chh - TOOLBAR_H - STATUS_H, vw = cw - SCROLLBAR_W; B.view_h = vh;
  if (E.on || (!E.probed)) {
    int pw = cw & ~15, ph = vh & ~15; E.reqw = pw; E.reqh = ph;
    gui_draw_rect(cx, vy, cw, vh, C_BG);
    if (E.on && E.fw && E.px) { int w = E.fw < cw ? E.fw : cw, hh = E.fh < vh ? E.fh : vh; gui_blit(cx, vy, w, hh, E.px, E.fw); }
    else { const char *m = E.on ? "Opening the page..." : "Starting QOS Web Engine..."; str(cx + (cw - (int)strlen(m) * FW) / 2, vy + vh / 2 - 8, m, C_DIM, C_BG, 60); }
    clip_y0 = cy; clip_y1 = cy + chh;
    int sy = cy + chh - STATUS_H; gui_draw_rect(cx, sy, cw, STATUS_H, C_BAR); gui_draw_rect(cx, sy, cw, 1, C_BAR_LINE);
    if (E.on) { round_rect(cx + cw - 150, sy + 3, 142, 15, 0x0A84FF); str(cx + cw - 146, sy + 2, "QOS Web Engine", 0xFFFFFF, 0x0A84FF, 17); }
    str(cx + 8, sy + 2, B.status, B.loading ? C_ACCENT : C_DIM, C_BAR, (cw - (E.on ? 170 : 16)) / FW);
    int wd = mouse_get_wheel(); if (wd && E.on) E.wheel += wd;
    return;
  }
  gui_draw_rect(cx, vy, cw, vh, C_BG);
  if (layout_w != vw) layout(vw);
  if (B.scroll > doc_h - vh) B.scroll = doc_h - vh; if (B.scroll < 0) B.scroll = 0;
  clip_y0 = vy; clip_y1 = vy + vh; clip_x1 = cx + vw;
  for (int i = 0; i < n_runs; i++) {
    struct run *r = &runs[i]; int ry = vy + r->y - B.scroll;
    if (ry + r->h < vy || ry > vy + vh) continue;
    if (r->size == 0xFF) { if (ry >= vy && ry < vy + vh) gui_draw_rect(cx + r->x, ry, r->w, 1, C_BAR_LINE); continue; }
    if (r->size == 0xFE) { if (ry + 7 >= vy && ry + 11 < vy + vh) gui_draw_rect(cx + r->x + 2, ry + 7, 4, 4, C_TEXT); continue; }
    if (r->text < 0) { if ((r->style & ST_LINK) && ry + 14 >= vy && ry + 15 < vy + vh) gui_draw_rect(cx + r->x, ry + 14 * scale_of(r->size), r->w, 1, C_LINK); continue; }
    int sc = scale_of(r->size); uint32_t fg = (r->style & ST_LINK) ? C_LINK : r->size ? C_H : C_TEXT; uint32_t bg = (r->style & ST_PRE) ? C_PRE_BG : C_BG;
    if (r->style & ST_ITAL) fg = (r->style & ST_LINK) ? C_LINK : 0x48484A;
    const char *t = textbuf + r->text;
    for (int k = 0; k < r->len; k++) ch(cx + r->x + k * FW * sc, ry, t[k], fg, bg, sc, (r->style & ST_BOLD) != 0);
    if ((r->style & ST_LINK) && ry + 15 * sc < vy + vh && ry + 14 * sc >= vy) gui_draw_rect(cx + r->x, ry + 15 * sc - 1, r->w, 1, C_LINK);
  }
  clip_x1 = cx + cw;
  /* scrollbar */
  gui_draw_rect(cx + vw, vy, SCROLLBAR_W, vh, 0xF7F7F7);
  if (doc_h > vh) { int th = vh * vh / doc_h; if (th < 24) th = 24; int ty = vy + (vh - th) * B.scroll / (doc_h - vh); round_rect(cx + vw + 2, ty, SCROLLBAR_W - 4, th, 0xAEAEB2); }
  /* status bar */
  clip_y0 = cy; clip_y1 = cy + chh;
  int sy = cy + chh - STATUS_H; gui_draw_rect(cx, sy, cw, STATUS_H, C_BAR); gui_draw_rect(cx, sy, cw, 1, C_BAR_LINE);
  str(cx + 8, sy + 2, B.status, B.loading ? C_ACCENT : C_DIM, C_BAR, (cw - 16) / FW);

  /* mouse wheel scrolling while focused */
  int wd = mouse_get_wheel(); if (wd) { B.scroll -= wd * 60; }
}

/* ------------------------------------------------------------------ input */
void browser_on_mouse(struct window *win, int x, int y, int buttons) {
  (void)buttons; B.win = win;
  /* x,y relative to window; content starts at border(2)+titlebar(28) */
  int cx = 2, cy = 2 + 28; x -= cx; y -= cy;
  int cw = B.last_w, chh = B.last_h;
  if (y >= 0 && y < TOOLBAR_H) {
    if (x < 30) { back(); return; }
    if (E.on && x < 58) { eng_act("/reload"); return; }
    if (E.on && x < 88) { eng_open("https://www.bing.com/"); return; }
    if (x < 58) { if (B.loading) { http_cancel(); B.loading = 0; scopy(B.status, "Stopped", sizeof(B.status)); } else if (B.hist_n) { char t[URL_MAX]; scopy(t, B.hist[B.hist_n - 1], sizeof(t)); go(t, 0); } return; }
    if (x < 88) { go("qos:start", 1); return; }
    if (!B.editing) { B.editing = 1; B.sel = B.addr[0] != 0; } else B.sel = 0; B.addr_len = (int)strlen(B.addr); return;
  }
  B.editing = 0;
  if (E.on) { int vh2 = chh - TOOLBAR_H - STATUS_H; if (y >= TOOLBAR_H && y < TOOLBAR_H + vh2) { int px = x, py = y - TOOLBAR_H; if (E.fw && E.reqw && E.fw != E.reqw) px = px * E.fw / E.reqw;
      char p[64]; char nb[12]; scopy(p, "/click?x=", sizeof(p)); int k = 0, v = px < 0 ? 0 : px; char t[12]; int ti = 0; do { t[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = t[--ti]; nb[k] = 0; scat(p, nb, sizeof(p));
      scat(p, "&y=", sizeof(p)); k = 0; v = py < 0 ? 0 : py; ti = 0; do { t[ti++] = (char)('0' + v % 10); v /= 10; } while (v); while (ti) nb[k++] = t[--ti]; nb[k] = 0; scat(p, nb, sizeof(p)); eng_act(p); } return; }
  B.editing = 0;
  int vh = chh - TOOLBAR_H - STATUS_H, vw = cw - SCROLLBAR_W;
  if (y >= TOOLBAR_H && y < TOOLBAR_H + vh) {
    if (x >= vw) { /* scrollbar: jump */ int rel = y - TOOLBAR_H; B.scroll = (doc_h - vh) * rel / (vh ? vh : 1); return; }
    int dy = y - TOOLBAR_H + B.scroll;
    for (int i = 0; i < n_runs; i++) { struct run *r = &runs[i]; if (r->link >= 0 && x >= r->x && x < r->x + r->w && dy >= r->y - 2 && dy < r->y + r->h + 2) {
        if (r->link < n_links && links[r->link]) { char t[URL_MAX]; scopy(t, links[r->link], sizeof(t)); go(t, 1); } return; } }
  }
}

void browser_on_key(struct window *win, int key) {
  B.win = win;
  if (B.editing) {
    int l = (int)strlen(B.addr);
    if (key == '\n' || key == '\r') { char t[URL_MAX]; scopy(t, B.addr, sizeof(t)); go(t, 1); return; }
    if (key == 27) { B.editing = 0; return; }
    if (key == '\b' || key == 127) { if (B.sel) { B.addr[0] = 0; B.sel = 0; } else if (l) B.addr[l - 1] = 0; return; }
    if (key == 0x102 || key == 0x103) { B.sel = 0; return; }
    if (key >= 32 && key < 127) { if (B.sel) { B.addr[0] = 0; l = 0; B.sel = 0; } if (l < URL_MAX - 1) { B.addr[l] = (char)key; B.addr[l + 1] = 0; } }
    return;
  }
  if (E.on) {
    const char *k = 0;
    if (key == '\n' || key == '\r') k = "Enter"; else if (key == '\b' || key == 127) k = "Backspace"; else if (key == '\t') k = "Tab"; else if (key == 27) k = "Escape";
    else if (key == 0x100) k = "ArrowUp"; else if (key == 0x101) k = "ArrowDown"; else if (key == 0x102) k = "ArrowLeft"; else if (key == 0x103) k = "ArrowRight"; else if (key == 0x104) k = "PageDown"; else if (key == 0x105) k = "PageUp";
    if (k) { char p[48]; scopy(p, "/key?k=", sizeof(p)); scat(p, k, sizeof(p)); eng_act(p); return; }
    if (key >= 32 && key < 127) { char c[2] = {(char)key, 0}; char enc[8]; urlencode(c, enc, sizeof(enc)); if (c[0] == '/' ) scopy(enc, "%2F", sizeof(enc)); else if (c[0] == ':') scopy(enc, "%3A", sizeof(enc)); char p[24]; scopy(p, "/type?t=", sizeof(p)); scat(p, enc, sizeof(p)); E.last_act = arch_timer_get_ms(); eng_push(p); }
    return;
  }
  int vh = B.view_h > 40 ? B.view_h : 300;
  if (key == 0x101 || key == 'j') B.scroll += 40;
  else if (key == 0x100 || key == 'k') B.scroll -= 40;
  else if (key == ' ' || key == 0x104) B.scroll += vh - 40;
  else if (key == 0x105) B.scroll -= vh - 40;
  else if (key == '\b' || key == 0x102) back();
  else if (key == 'l' || key == '/' || key == '\n') { B.editing = 1; if (key != '\n') B.addr[0] = 0; }
  else if (key == 'r') { if (B.hist_n) { char t[URL_MAX]; scopy(t, B.hist[B.hist_n - 1], sizeof(t)); go(t, 0); } }
  if (B.scroll < 0) B.scroll = 0;
}

/* Navigate programmatically (e.g. from the terminal) */
void browser_navigate(const char *url) { go(url, 1); }
