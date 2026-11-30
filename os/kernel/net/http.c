/*
 * QOS - HTTP/1.1 client (plain HTTP over qnet TCP)
 * GET with Host, User-Agent, Connection: close; chunked decoding;
 * redirects (301/302/303/307/308) up to 5; body capped at ~1 MB.
 * Non-blocking: http_start() then http_poll() from the GUI loop.
 */
#include "types.h"
#include "printk.h"
#include "mm/kmalloc.h"
#include "net/qnet.h"
#include "net/http.h"

void *memset(void *s, int c, size_t n);
void *memcpy(void *dest, const void *src, size_t n);
size_t strlen(const char *s);
extern uint64_t arch_timer_get_ms(void);

#define BODY_CAP (1024 * 1024)

static struct {
  int state; /* 0 idle, 1 dns, 2 tcp, 3 done, 4 error */
  char url[HTTP_URL_MAX];
  char host[128]; char path[HTTP_URL_MAX]; uint16_t port;
  int redirects; int status;
  char *body; size_t body_len;
  char ctype[64];
  char err[96];
  char hdrs[2048];
} H;

static int lower(int c) { return (c >= 'A' && c <= 'Z') ? c + 32 : c; }
static int starts_ci(const char *s, const char *p) { while (*p) { if (lower(*s) != lower(*p)) return 0; s++; p++; } return 1; }
static void scopy(char *d, const char *s, size_t cap) { size_t i = 0; while (s[i] && i + 1 < cap) { d[i] = s[i]; i++; } d[i] = 0; }
static void seterr(const char *e) { scopy(H.err, e, sizeof(H.err)); H.state = 4; }

/* Split http://host[:port]/path */
static int split_url(const char *u) {
  if (starts_ci(u, "http://")) u += 7; else if (starts_ci(u, "https://")) return -2; else if (strlen(u) && !starts_ci(u, "//")) { /* bare host */ } else return -1;
  size_t i = 0; while (u[i] && u[i] != '/' && u[i] != ':' && u[i] != '?' && u[i] != '#' && i + 1 < sizeof(H.host)) { H.host[i] = u[i]; i++; }
  H.host[i] = 0; if (!i) return -1;
  H.port = 80; const char *p = u + i;
  if (*p == ':') { p++; uint32_t v = 0; while (*p >= '0' && *p <= '9') v = v * 10 + (uint32_t)(*p++ - '0'); if (v && v < 65536) H.port = (uint16_t)v; }
  if (*p == '/' || *p == '?') scopy(H.path, *p == '?' ? "/" : p, sizeof(H.path)); else scopy(H.path, "/", sizeof(H.path));
  if (*p == '?') { size_t l = strlen(H.path); scopy(H.path + l, p, sizeof(H.path) - l); }
  { char *h = H.path; while (*h && *h != '#') h++; *h = 0; }
  return 0;
}

static void begin(const char *url) {
  scopy(H.url, url, sizeof(H.url)); H.status = 0; H.body_len = 0; H.err[0] = 0; H.ctype[0] = 0;
  int r = split_url(H.url);
  if (r == -2) { seterr("HTTPS needs the FrogFind gateway"); return; }
  if (r < 0) { seterr("Bad address"); return; }
  if (!qnet_ready()) { /* ARP not done yet: dns_start queues anyway */ }
  qnet_dns_start(H.host); H.state = 1;
}

int http_start(const char *url) { H.redirects = 0; begin(url); return 0; }
const char *http_url(void) { return H.url; }
const char *http_error(void) { return H.err; }
int http_status(void) { return H.status; }
const char *http_body(size_t *len) { *len = H.body_len; return H.body; }
const char *http_content_type(void) { return H.ctype; }
size_t http_progress(void) { return H.state == 2 ? qnet_tcp_received() : 0; }
void http_cancel(void) { if (H.state == 2) qnet_tcp_abort(); H.state = 0; }

static size_t hexval(const char *s, const char *end, const char **after) {
  size_t v = 0; while (s < end) { int c = *s; int d = (c >= '0' && c <= '9') ? c - '0' : (c >= 'a' && c <= 'f') ? c - 'a' + 10 : (c >= 'A' && c <= 'F') ? c - 'A' + 10 : -1; if (d < 0) break; v = v * 16 + (size_t)d; s++; }
  while (s < end && *s != '\n') s++; if (s < end) s++; *after = s; return v;
}

static void finish(void) {
  size_t n; const uint8_t *d = qnet_tcp_data(&n);
  const char *s = (const char *)d, *end = s + n;
  /* status line */
  if (n < 12 || !starts_ci(s, "HTTP/")) { seterr("Not an HTTP response"); return; }
  const char *p = s; while (p < end && *p != ' ') p++; while (p < end && *p == ' ') p++;
  H.status = 0; while (p < end && *p >= '0' && *p <= '9') H.status = H.status * 10 + (*p++ - '0');
  /* headers */
  const char *hdr = s; while (hdr < end && *hdr != '\n') hdr++; hdr++;
  int chunked = 0; char loc[HTTP_URL_MAX]; loc[0] = 0; long clen = -1;
  const char *body = 0;
  while (hdr < end) {
    const char *le = hdr; while (le < end && *le != '\n') le++;
    size_t ll = (size_t)(le - hdr); if (ll && hdr[ll - 1] == '\r') ll--;
    if (ll == 0) { body = le < end ? le + 1 : end; break; }
    if (starts_ci(hdr, "transfer-encoding:")) { const char *v = hdr + 18; while (v < hdr + ll) { if (starts_ci(v, "chunked")) chunked = 1; v++; } }
    else if (starts_ci(hdr, "location:")) { const char *v = hdr + 9; while (*v == ' ') v++; size_t k = 0; while (v < hdr + ll && k + 1 < sizeof(loc)) loc[k++] = *v++; loc[k] = 0; }
    else if (starts_ci(hdr, "content-type:")) { const char *v = hdr + 13; while (*v == ' ') v++; size_t k = 0; while (v < hdr + ll && k + 1 < sizeof(H.ctype)) H.ctype[k++] = *v++; H.ctype[k] = 0; }
    else if (starts_ci(hdr, "content-length:")) { const char *v = hdr + 15; while (*v == ' ') v++; clen = 0; while (*v >= '0' && *v <= '9') clen = clen * 10 + (*v++ - '0'); }
    hdr = le + 1;
  }
  if (!body) body = end;
  { size_t hl = (size_t)(body - s); if (hl >= sizeof(H.hdrs)) hl = sizeof(H.hdrs) - 1; memcpy(H.hdrs, s, hl); H.hdrs[hl] = 0; }
  /* redirect */
  if ((H.status == 301 || H.status == 302 || H.status == 303 || H.status == 307 || H.status == 308) && loc[0]) {
    if (++H.redirects > 5) { seterr("Too many redirects"); return; }
    char next[HTTP_URL_MAX];
    if (starts_ci(loc, "http://") || starts_ci(loc, "https://")) scopy(next, loc, sizeof(next));
    else if (loc[0] == '/' && loc[1] == '/') { scopy(next, "http:", sizeof(next)); scopy(next + 5, loc, sizeof(next) - 5); }
    else { /* relative */ size_t k = 0; const char *a = "http://"; while (*a) next[k++] = *a++; const char *b = H.host; while (*b && k < sizeof(next) - 1) next[k++] = *b++;
      if (H.port != 80) { char pb[8]; int pi = 0; uint16_t pv = H.port; char tmp[8]; int ti = 0; while (pv) { tmp[ti++] = (char)('0' + pv % 10); pv /= 10; } pb[pi++] = ':'; while (ti) pb[pi++] = tmp[--ti]; for (int q = 0; q < pi && k < sizeof(next) - 1; q++) next[k++] = pb[q]; }
      if (loc[0] != '/') next[k++] = '/'; const char *c = loc; while (*c && k < sizeof(next) - 1) next[k++] = *c++; next[k] = 0; }
    printk(KERN_INFO "HTTP: %d redirect -> %s\n", H.status, next);
    if (starts_ci(next, "https://")) { scopy(H.url, next, sizeof(H.url)); seterr("Redirected to HTTPS"); return; }
    begin(next); return;
  }
  /* body */
  if (!H.body) H.body = kmalloc(BODY_CAP + 1);
  if (!H.body) { seterr("Out of memory"); return; }
  size_t out = 0;
  if (chunked) {
    const char *q = body;
    while (q < end) { const char *after; size_t sz = hexval(q, end, &after); if (sz == 0) break; q = after; if (q + sz > end) sz = (size_t)(end - q);
      size_t c = sz; if (out + c > BODY_CAP) c = BODY_CAP - out; memcpy(H.body + out, q, c); out += c; q += sz; if (q < end && *q == '\r') q++; if (q < end && *q == '\n') q++; if (out >= BODY_CAP) break; }
  } else {
    size_t bl = (size_t)(end - body); if (clen >= 0 && (size_t)clen < bl) bl = (size_t)clen; if (bl > BODY_CAP) bl = BODY_CAP;
    memcpy(H.body, body, bl); out = bl;
  }
  H.body[out] = 0; H.body_len = out; H.state = 3;
  printk(KERN_INFO "HTTP: %d %s (%u bytes)\n", H.status, H.url, (unsigned)out);
}

/* 0 = loading, 1 = done, -1 = error */
int http_poll(void) {
  qnet_poll();
  if (H.state == 1) {
    uint32_t ip; int r = qnet_dns_result(&ip);
    if (r < 0) { seterr("DNS failed: can't find server"); return -1; }
    if (r > 0) {
      static char req[1800]; size_t k = 0;
      const char *parts[] = {"GET ", H.path, " HTTP/1.1\r\nHost: ", H.host, "\r\nUser-Agent: QOS/1.0 (QOS Browser)\r\nAccept: text/html, text/plain, */*\r\nAccept-Encoding: identity\r\nConnection: close\r\n\r\n"};
      for (int i = 0; i < 5; i++) { const char *s = parts[i]; while (*s && k < sizeof(req) - 1) req[k++] = *s++; }
      if (qnet_tcp_open(ip, H.port, req, k) < 0) { seterr("Connection failed"); return -1; }
      H.state = 2;
    }
    return 0;
  }
  if (H.state == 2) {
    const char *e; int r = qnet_tcp_status(&e);
    if (r < 0) { seterr(e ? e : "Connection failed"); return -1; }
    if (r > 0) finish();
    return H.state == 3 ? 1 : H.state == 4 ? -1 : 0;
  }
  return H.state == 3 ? 1 : H.state == 4 ? -1 : 0;
}

int http_state(void) { return H.state; }

/* Copy a response header's value (case-insensitive name, without ':'); returns length or -1 */
int http_header(const char *name, char *out, size_t cap) {
  const char *p = H.hdrs; size_t nl = strlen(name);
  while (*p) {
    if (starts_ci(p, name) && p[nl] == ':') { const char *v = p + nl + 1; while (*v == ' ') v++; size_t k = 0; while (*v && *v != '\r' && *v != '\n' && k + 1 < cap) out[k++] = *v++; out[k] = 0; return (int)k; }
    while (*p && *p != '\n') p++; if (*p) p++;
  }
  if (cap) out[0] = 0; return -1;
}
