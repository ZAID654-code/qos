/*
 * QOS - qnet: small, correct IPv4 client stack (ARP, UDP/DNS, TCP client)
 * Runs polled from the GUI loop over the virtio-net driver.
 * QEMU user networking: guest 10.0.2.15, gateway 10.0.2.2, DNS 10.0.2.3.
 */
#include "types.h"
#include "printk.h"
#include "mm/kmalloc.h"
#include "net/qnet.h"

void *memset(void *s, int c, size_t n);
void *memcpy(void *dest, const void *src, size_t n);
size_t strlen(const char *s);
extern uint64_t arch_timer_get_ms(void);
extern int virtio_net_send(void *iface, const void *data, size_t len);
extern void virtio_net_poll(void);

#define IP4(a, b, c, d) (((uint32_t)(a) << 24) | ((uint32_t)(b) << 16) | ((uint32_t)(c) << 8) | (uint32_t)(d))
static const uint32_t my_ip = IP4(10, 0, 2, 15), gw_ip = IP4(10, 0, 2, 2), dns_ip = IP4(10, 0, 2, 3);
static uint8_t my_mac[6], gw_mac[6];
static int have_mac = 0, have_gw = 0;
static uint64_t last_arp = 0;

/* ---------- byte helpers (network order on the wire) ---------- */
static void put16(uint8_t *p, uint16_t v) { p[0] = v >> 8; p[1] = v; }
static void put32(uint8_t *p, uint32_t v) { p[0] = v >> 24; p[1] = v >> 16; p[2] = v >> 8; p[3] = v; }
static uint16_t get16(const uint8_t *p) { return (uint16_t)((p[0] << 8) | p[1]); }
static uint32_t get32(const uint8_t *p) { return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) | ((uint32_t)p[2] << 8) | p[3]; }

static uint32_t csum_add(uint32_t sum, const uint8_t *p, size_t n) {
  while (n > 1) { sum += (uint32_t)((p[0] << 8) | p[1]); p += 2; n -= 2; }
  if (n) sum += (uint32_t)(p[0] << 8);
  return sum;
}
static uint16_t csum_fold(uint32_t sum) {
  while (sum >> 16) sum = (sum & 0xFFFF) + (sum >> 16);
  return (uint16_t)~sum;
}

static uint8_t txbuf[1600];

void qnet_set_mac(const uint8_t *mac) { memcpy(my_mac, mac, 6); have_mac = 1; }

static void eth_send(const uint8_t *dst, uint16_t type, size_t payload_len) {
  memcpy(txbuf, dst, 6); memcpy(txbuf + 6, my_mac, 6); put16(txbuf + 12, type);
  size_t len = 14 + payload_len; if (len < 60) { memset(txbuf + len, 0, 60 - len); len = 60; }
  virtio_net_send(0, txbuf, len);
}

static void arp_request(void) {
  uint8_t *a = txbuf + 14; static const uint8_t bc[6] = {0xff, 0xff, 0xff, 0xff, 0xff, 0xff};
  put16(a, 1); put16(a + 2, 0x0800); a[4] = 6; a[5] = 4; put16(a + 6, 1);
  memcpy(a + 8, my_mac, 6); put32(a + 14, my_ip); memset(a + 18, 0, 6); put32(a + 24, gw_ip);
  eth_send(bc, 0x0806, 28);
}

/* Build IPv4 header at txbuf+14, payload already at txbuf+34 */
static int ip_send(uint32_t dst, uint8_t proto, size_t payload_len) {
  if (!have_gw) return -1;
  static uint16_t ipid = 1;
  uint8_t *ip = txbuf + 14;
  ip[0] = 0x45; ip[1] = 0; put16(ip + 2, (uint16_t)(20 + payload_len)); put16(ip + 4, ipid++);
  put16(ip + 6, 0x4000); ip[8] = 64; ip[9] = proto; put16(ip + 10, 0);
  put32(ip + 12, my_ip); put32(ip + 16, dst);
  put16(ip + 10, csum_fold(csum_add(0, ip, 20)));
  eth_send(gw_mac, 0x0800, 20 + payload_len);
  return 0;
}

static uint32_t pseudo(uint32_t src, uint32_t dst, uint8_t proto, size_t len) {
  uint8_t ph[12]; put32(ph, src); put32(ph + 4, dst); ph[8] = 0; ph[9] = proto; put16(ph + 10, (uint16_t)len);
  return csum_add(0, ph, 12);
}

/* ---------------------------------------------------------------- UDP / DNS */
static struct { int state; uint16_t id; uint32_t ip; uint64_t sent; int tries; char name[128]; } dns;
static struct { char name[128]; uint32_t ip; } dns_cache[16];
static int dns_cache_n = 0;

static void dns_send_query(void) {
  uint8_t *u = txbuf + 34, *d = u + 8; size_t n = 0;
  put16(d, dns.id); put16(d + 2, 0x0100); put16(d + 4, 1); put16(d + 6, 0); put16(d + 8, 0); put16(d + 10, 0); n = 12;
  const char *s = dns.name;
  while (*s) { const char *e = s; while (*e && *e != '.') e++; size_t l = (size_t)(e - s); if (l > 63) l = 63; d[n++] = (uint8_t)l; memcpy(d + n, s, l); n += l; s = *e ? e + 1 : e; }
  d[n++] = 0; put16(d + n, 1); put16(d + n + 2, 1); n += 4;
  put16(u, 53000); put16(u + 2, 53); put16(u + 4, (uint16_t)(8 + n)); put16(u + 6, 0);
  ip_send(dns_ip, 17, 8 + n);
  dns.sent = arch_timer_get_ms(); dns.tries++;
}

static int parse_ip(const char *s, uint32_t *out) {
  uint32_t v = 0; int parts = 0, cur = -1;
  for (;; s++) { if (*s >= '0' && *s <= '9') { cur = (cur < 0 ? 0 : cur) * 10 + (*s - '0'); if (cur > 255) return 0; }
    else if (*s == '.' || !*s) { if (cur < 0) return 0; v = (v << 8) | (uint32_t)cur; parts++; cur = -1; if (!*s) break; }
    else return 0; }
  if (parts != 4) return 0; *out = v; return 1;
}

int qnet_dns_start(const char *name) {
  size_t l = strlen(name); if (l == 0 || l >= sizeof(dns.name)) return -1;
  memcpy(dns.name, name, l + 1);
  uint32_t ip;
  if (parse_ip(name, &ip)) { dns.ip = ip; dns.state = 2; return 0; }
  for (int i = 0; i < dns_cache_n; i++) { const char *a = dns_cache[i].name, *b = name; while (*a && *a == *b) { a++; b++; } if (!*a && !*b) { dns.ip = dns_cache[i].ip; dns.state = 2; return 0; } }
  dns.id = (uint16_t)(arch_timer_get_ms() * 31 + 7); dns.state = 1; dns.tries = 0; dns.ip = 0;
  if (have_gw) dns_send_query(); else dns.sent = 0;
  return 0;
}
/* 0 = pending, 1 = done (ip set), -1 = failed */
int qnet_dns_result(uint32_t *ip) {
  if (dns.state == 2) { *ip = dns.ip; return 1; }
  if (dns.state == 3) return -1;
  return 0;
}

static void dns_rx(const uint8_t *d, size_t n) {
  if (dns.state != 1 || n < 12 || get16(d) != dns.id) return;
  int qd = get16(d + 4), an = get16(d + 6); size_t o = 12;
  if ((get16(d + 2) & 0x000F) != 0) { dns.state = 3; return; }
  for (int i = 0; i < qd; i++) { while (o < n && d[o]) { if ((d[o] & 0xC0) == 0xC0) { o++; break; } o += d[o] + 1; } o += 5; }
  for (int i = 0; i < an && o + 10 < n; i++) {
    if ((d[o] & 0xC0) == 0xC0) o += 2; else { while (o < n && d[o]) o += d[o] + 1; o++; }
    uint16_t type = get16(d + o), rdl = get16(d + o + 8); o += 10;
    if (type == 1 && rdl == 4 && o + 4 <= n) {
      dns.ip = get32(d + o); dns.state = 2;
      if (dns_cache_n < 16) { memcpy(dns_cache[dns_cache_n].name, dns.name, sizeof(dns.name)); dns_cache[dns_cache_n++].ip = dns.ip; }
      return;
    }
    o += rdl;
  }
  dns.state = 3;
}

/* ---------------------------------------------------------------- TCP */
#define TC_CLOSED 0
#define TC_SYN_SENT 1
#define TC_EST 2
#define TC_DONE 3
#define TC_FAILED 4
#define RXCAP (2 * 1024 * 1024)

static struct {
  int state; uint32_t rip; uint16_t rport, lport;
  uint32_t iss, snd_una, snd_nxt, rcv_nxt;
  uint8_t *rx; size_t rx_len; int fin; uint64_t last_tx, opened; int retries;
  uint8_t req[2048]; size_t req_len; int req_sent;
  const char *err;
} tc;
static uint16_t next_port = 40000;

static void tcp_out(uint8_t flags, const uint8_t *data, size_t dlen, uint32_t seq) {
  uint8_t *t = txbuf + 34; size_t hl = (flags & 0x02) ? 24 : 20;
  put16(t, tc.lport); put16(t + 2, tc.rport); put32(t + 4, seq); put32(t + 8, tc.rcv_nxt);
  t[12] = (uint8_t)((hl / 4) << 4); t[13] = flags; put16(t + 14, 65535); put16(t + 16, 0); put16(t + 18, 0);
  if (hl == 24) { t[20] = 2; t[21] = 4; put16(t + 22, 1460); }
  if (dlen) memcpy(t + hl, data, dlen);
  uint32_t s = pseudo(my_ip, tc.rip, 6, hl + dlen); s = csum_add(s, t, hl + dlen);
  put16(t + 16, csum_fold(s));
  ip_send(tc.rip, 6, hl + dlen);
  tc.last_tx = arch_timer_get_ms();
}

int qnet_tcp_open(uint32_t ip, uint16_t port, const void *req, size_t req_len) {
  if (req_len > sizeof(tc.req)) return -1;
  if (!tc.rx) tc.rx = kmalloc(RXCAP);
  if (!tc.rx) return -1;
  tc.state = TC_SYN_SENT; tc.rip = ip; tc.rport = port; tc.lport = next_port++; if (next_port > 60000) next_port = 40000;
  tc.iss = (uint32_t)(arch_timer_get_ms() * 2654435761u); tc.snd_una = tc.iss; tc.snd_nxt = tc.iss + 1; tc.rcv_nxt = 0;
  tc.rx_len = 0; tc.fin = 0; tc.retries = 0; tc.err = 0; tc.opened = arch_timer_get_ms();
  memcpy(tc.req, req, req_len); tc.req_len = req_len; tc.req_sent = 0;
  if (have_gw) tcp_out(0x02, 0, 0, tc.iss); else tc.last_tx = 0;
  return 0;
}

/* 0 = in progress, 1 = finished (data in buffer), -1 = failed */
int qnet_tcp_status(const char **err) {
  if (err) *err = tc.err;
  if (tc.state == TC_DONE) return 1;
  if (tc.state == TC_FAILED) return -1;
  return 0;
}
const uint8_t *qnet_tcp_data(size_t *len) { *len = tc.rx_len; return tc.rx; }
size_t qnet_tcp_received(void) { return tc.rx_len; }
void qnet_tcp_abort(void) { if (tc.state == TC_SYN_SENT || tc.state == TC_EST) tcp_out(0x04 | 0x10, 0, 0, tc.snd_nxt); tc.state = TC_CLOSED; }

static void tcp_rx(uint32_t src, const uint8_t *t, size_t n) {
  if (n < 20 || tc.state == TC_CLOSED || src != tc.rip || get16(t) != tc.rport || get16(t + 2) != tc.lport) return;
  uint32_t seq = get32(t + 4), ack = get32(t + 8); uint8_t fl = t[13]; size_t hl = (size_t)(t[12] >> 4) * 4;
  if (hl > n) return;
  const uint8_t *data = t + hl; size_t dl = n - hl;
  if (fl & 0x04) { if (tc.state != TC_DONE) { tc.state = (tc.fin || tc.rx_len) ? TC_DONE : TC_FAILED; if (tc.state == TC_FAILED) tc.err = "Connection refused"; } return; }
  if (tc.state == TC_SYN_SENT) {
    if ((fl & 0x12) == 0x12 && ack == tc.iss + 1) {
      tc.rcv_nxt = seq + 1; tc.snd_una = ack; tc.state = TC_EST;
      tcp_out(0x10, 0, 0, tc.snd_nxt);
      tcp_out(0x18, tc.req, tc.req_len, tc.snd_nxt); tc.req_sent = 1; tc.snd_nxt += (uint32_t)tc.req_len; tc.retries = 0;
    }
    return;
  }
  if (tc.state != TC_EST) { if (fl & 0x01) tcp_out(0x10, 0, 0, tc.snd_nxt); return; }
  if (fl & 0x10) { if ((int32_t)(ack - tc.snd_una) > 0) tc.snd_una = ack; }
  if (dl && seq == tc.rcv_nxt) {
    size_t room = RXCAP - tc.rx_len; size_t c = dl < room ? dl : room;
    memcpy(tc.rx + tc.rx_len, data, c); tc.rx_len += c; tc.rcv_nxt += (uint32_t)dl;
  }
  if ((fl & 0x01) && seq + (uint32_t)dl == tc.rcv_nxt) { tc.rcv_nxt++; tc.fin = 1; }
  if (dl || (fl & 0x01)) tcp_out(0x10, 0, 0, tc.snd_nxt);
  if (tc.fin) { tcp_out(0x11, 0, 0, tc.snd_nxt); tc.snd_nxt++; tc.state = TC_DONE; }
}

/* ---------------------------------------------------------------- RX + timers */
void qnet_rx(const uint8_t *f, size_t len) {
  if (len < 14) return;
  uint16_t type = get16(f + 12);
  if (type == 0x0806 && len >= 42) {
    const uint8_t *a = f + 14; uint16_t op = get16(a + 6); uint32_t spa = get32(a + 14), tpa = get32(a + 24);
    if (spa == gw_ip) { memcpy(gw_mac, a + 8, 6); if (!have_gw) printk(KERN_INFO "QNET: gateway %02x:%02x:%02x:%02x:%02x:%02x\n", gw_mac[0], gw_mac[1], gw_mac[2], gw_mac[3], gw_mac[4], gw_mac[5]); have_gw = 1; }
    if (op == 1 && tpa == my_ip) {
      uint8_t *r = txbuf + 14; put16(r, 1); put16(r + 2, 0x0800); r[4] = 6; r[5] = 4; put16(r + 6, 2);
      memcpy(r + 8, my_mac, 6); put32(r + 14, my_ip); memcpy(r + 18, a + 8, 6); put32(r + 24, spa);
      eth_send(a + 8, 0x0806, 28);
    }
    return;
  }
  if (type != 0x0800 || len < 34) return;
  const uint8_t *ip = f + 14; size_t ihl = (size_t)(ip[0] & 0x0F) * 4; size_t tot = get16(ip + 2);
  if ((ip[0] >> 4) != 4 || tot > len - 14 || ihl < 20 || tot < ihl) return;
  if (get32(ip + 16) != my_ip) return;
  if ((get16(ip + 6) & 0x3FFF) != 0) return; /* no fragment support */
  const uint8_t *p = ip + ihl; size_t pl = tot - ihl; uint32_t src = get32(ip + 12);
  if (ip[9] == 17 && pl >= 8) { if (get16(p) == 53 && get16(p + 2) == 53000) dns_rx(p + 8, pl - 8); }
  else if (ip[9] == 6) tcp_rx(src, p, pl);
}

void qnet_poll(void) {
  if (!have_mac) return;
  virtio_net_poll();
  uint64_t now = arch_timer_get_ms();
  if (!have_gw) { if (now - last_arp > 500) { last_arp = now; arp_request(); } return; }
  if (dns.state == 1) {
    if (dns.sent == 0 || now - dns.sent > 1500) { if (dns.tries >= 4) dns.state = 3; else dns_send_query(); }
  }
  if (tc.state == TC_SYN_SENT && (tc.last_tx == 0 || now - tc.last_tx > 1000)) {
    if (++tc.retries > 6) { tc.state = TC_FAILED; tc.err = "Connection timed out"; } else tcp_out(0x02, 0, 0, tc.iss);
  }
  if (tc.state == TC_EST) {
    if (tc.snd_una != tc.snd_nxt && now - tc.last_tx > 1200) {
      if (++tc.retries > 6) { tc.state = TC_FAILED; tc.err = "Server stopped answering"; }
      else tcp_out(0x18, tc.req, tc.req_len, tc.iss + 1);
    }
    if (now - tc.opened > 30000) { tc.state = tc.rx_len ? TC_DONE : TC_FAILED; if (!tc.rx_len) tc.err = "Timed out"; }
  }
}

int qnet_ready(void) { return have_gw; }
