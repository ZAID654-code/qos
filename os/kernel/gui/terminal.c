/*
 * Vib-OS - Terminal Emulator
 *
 * VT100-compatible terminal emulator for the GUI.
 */

#include "media/media.h"
#include "mm/kmalloc.h"
#include "printk.h"
#include "types.h"

/* Forward declare window type */
struct window;

/* External GUI functions */
extern void gui_draw_rect(int x, int y, int w, int h, uint32_t color);
extern void gui_draw_char(int x, int y, char c, uint32_t fg, uint32_t bg);
extern struct window *gui_create_window(const char *title, int x, int y, int w,
                                        int h);

/* ===================================================================== */
/* Terminal Configuration */
/* ===================================================================== */

#define TERM_COLS 80
#define TERM_ROWS 24
#define TERM_CHAR_W 8
#define TERM_CHAR_H 16
#define TERM_PADDING 4

/* Terminal colors (VT100/ANSI) */
static const uint32_t term_colors[16] = {
    0x1E1E2E, /* 0 - Black (background) */
    0xF38BA8, /* 1 - Red */
    0xA6E3A1, /* 2 - Green */
    0xF9E2AF, /* 3 - Yellow */
    0x89B4FA, /* 4 - Blue */
    0xCBA6F7, /* 5 - Magenta */
    0x94E2D5, /* 6 - Cyan */
    0xCDD6F4, /* 7 - White (foreground) */
    0x585B70, /* 8 - Bright Black */
    0xF38BA8, /* 9 - Bright Red */
    0xA6E3A1, /* 10 - Bright Green */
    0xF9E2AF, /* 11 - Bright Yellow */
    0x89B4FA, /* 12 - Bright Blue */
    0xCBA6F7, /* 13 - Bright Magenta */
    0x94E2D5, /* 14 - Bright Cyan */
    0xFFFFFF, /* 15 - Bright White */
};

/* ===================================================================== */
/* Terminal State */
/* ===================================================================== */

struct terminal {
  /* Character buffer */
  char *chars;
  uint8_t *fg_colors;
  uint8_t *bg_colors;

  /* Dimensions */
  int cols;
  int rows;

  /* Cursor */
  int cursor_x;
  int cursor_y;
  bool cursor_visible;
  bool cursor_blink;

  /* Current colors */
  uint8_t current_fg;
  uint8_t current_bg;

  /* Escape sequence state */
  bool in_escape;
  char escape_buf[32];
  int escape_len;

  /* Scrollback */
  int scroll_offset;

  /* Associated window */
  struct window *window;
  int content_x, content_y;

  /* Input buffer */
  char input_buf[256];
  int input_len;
  int input_pos;

  /* Shell process */
  int shell_pid;
  int pty_fd;

  /* Current Working Directory */
  char cwd[256];

/* Command history */
#define TERM_HISTORY_SIZE 32
#define TERM_HISTORY_LEN 128
  char history[32][128];
  int history_count;
};

static struct terminal *active_terminal = NULL;

/* ===================================================================== */
/* Terminal Buffer Operations */
/* ===================================================================== */

static void term_clear_line(struct terminal *term, int row) {
  for (int col = 0; col < term->cols; col++) {
    int idx = row * term->cols + col;
    term->chars[idx] = ' ';
    term->fg_colors[idx] = term->current_fg;
    term->bg_colors[idx] = term->current_bg;
  }
}

static void term_scroll_up(struct terminal *term) {
  /* Move all lines up by one */
  for (int row = 0; row < term->rows - 1; row++) {
    for (int col = 0; col < term->cols; col++) {
      int src = (row + 1) * term->cols + col;
      int dst = row * term->cols + col;
      term->chars[dst] = term->chars[src];
      term->fg_colors[dst] = term->fg_colors[src];
      term->bg_colors[dst] = term->bg_colors[src];
    }
  }

  /* Clear last line */
  term_clear_line(term, term->rows - 1);
}

static void term_newline(struct terminal *term) {
  term->cursor_x = 0;
  term->cursor_y++;

  if (term->cursor_y >= term->rows) {
    term_scroll_up(term);
    term->cursor_y = term->rows - 1;
  }
}

/* ===================================================================== */
/* Escape Sequence Processing */
/* ===================================================================== */

static void term_process_escape(struct terminal *term) {
  if (term->escape_len < 1)
    return;

  /* CSI sequences start with [ */
  if (term->escape_buf[0] == '[') {
    char *seq = term->escape_buf + 1;
    char cmd = term->escape_buf[term->escape_len - 1];

    int params[8] = {0};
    int param_count = 0;
    int num = 0;
    bool in_num = false;

    for (int i = 0; i < term->escape_len - 1 && param_count < 8; i++) {
      char c = seq[i];
      if (c >= '0' && c <= '9') {
        num = num * 10 + (c - '0');
        in_num = true;
      } else if (c == ';') {
        if (in_num)
          params[param_count++] = num;
        num = 0;
        in_num = false;
      }
    }
    if (in_num)
      params[param_count++] = num;

    switch (cmd) {
    case 'A': /* Cursor Up */
      term->cursor_y -= (params[0] > 0) ? params[0] : 1;
      if (term->cursor_y < 0)
        term->cursor_y = 0;
      break;

    case 'B': /* Cursor Down */
      term->cursor_y += (params[0] > 0) ? params[0] : 1;
      if (term->cursor_y >= term->rows)
        term->cursor_y = term->rows - 1;
      break;

    case 'C': /* Cursor Forward */
      term->cursor_x += (params[0] > 0) ? params[0] : 1;
      if (term->cursor_x >= term->cols)
        term->cursor_x = term->cols - 1;
      break;

    case 'D': /* Cursor Back */
      term->cursor_x -= (params[0] > 0) ? params[0] : 1;
      if (term->cursor_x < 0)
        term->cursor_x = 0;
      break;

    case 'H': /* Cursor Position */
    case 'f':
      term->cursor_y = (params[0] > 0) ? params[0] - 1 : 0;
      term->cursor_x = (param_count > 1 && params[1] > 0) ? params[1] - 1 : 0;
      if (term->cursor_y >= term->rows)
        term->cursor_y = term->rows - 1;
      if (term->cursor_x >= term->cols)
        term->cursor_x = term->cols - 1;
      break;

    case 'J': /* Erase Display */
      if (params[0] == 2) {
        /* Clear entire screen */
        for (int row = 0; row < term->rows; row++) {
          term_clear_line(term, row);
        }
        term->cursor_x = 0;
        term->cursor_y = 0;
      }
      break;

    case 'K': /* Erase Line */
      for (int col = term->cursor_x; col < term->cols; col++) {
        int idx = term->cursor_y * term->cols + col;
        term->chars[idx] = ' ';
      }
      break;

    case 'm': /* SGR - Select Graphic Rendition */
      for (int i = 0; i < param_count; i++) {
        int p = params[i];
        if (p == 0) {
          term->current_fg = 7;
          term->current_bg = 0;
        } else if (p >= 30 && p <= 37) {
          term->current_fg = p - 30;
        } else if (p >= 40 && p <= 47) {
          term->current_bg = p - 40;
        } else if (p >= 90 && p <= 97) {
          term->current_fg = p - 90 + 8;
        } else if (p >= 100 && p <= 107) {
          term->current_bg = p - 100 + 8;
        }
      }
      break;
    }
  }

  term->in_escape = false;
  term->escape_len = 0;
}

/* ===================================================================== */
/* Character Output */
/* ===================================================================== */

void term_putc(struct terminal *term, char c) {
  if (term->in_escape) {
    term->escape_buf[term->escape_len++] = c;

    /* Check for end of escape sequence */
    if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c == '~') {
      term_process_escape(term);
    } else if (term->escape_len >= 31) {
      term->in_escape = false;
      term->escape_len = 0;
    }
    return;
  }

  switch (c) {
  case '\033': /* ESC */
    term->in_escape = true;
    term->escape_len = 0;
    break;

  case '\n':
    term_newline(term);
    break;

  case '\r':
    term->cursor_x = 0;
    break;

  case '\b':
    if (term->cursor_x > 0) {
      term->cursor_x--;
    }
    break;

  case '\t':
    term->cursor_x = (term->cursor_x + 8) & ~7;
    if (term->cursor_x >= term->cols) {
      term_newline(term);
    }
    break;

  default:
    if (c >= 32 && c < 127) {
      int idx = term->cursor_y * term->cols + term->cursor_x;
      term->chars[idx] = c;
      term->fg_colors[idx] = term->current_fg;
      term->bg_colors[idx] = term->current_bg;

      term->cursor_x++;
      if (term->cursor_x >= term->cols) {
        term_newline(term);
      }
    }
    break;
  }
}

void term_puts(struct terminal *term, const char *str) {
  while (*str) {
    term_putc(term, *str++);
  }
}

/* ===================================================================== */
/* Rendering */
/* ===================================================================== */

void term_render(struct terminal *term) {
  if (!term)
    return;

  int base_x = term->content_x + TERM_PADDING;
  int base_y = term->content_y + TERM_PADDING;

  /* Draw background */
  gui_draw_rect(term->content_x, term->content_y,
                term->cols * TERM_CHAR_W + TERM_PADDING * 2,
                term->rows * TERM_CHAR_H + TERM_PADDING * 2, term_colors[0]);

  /* Draw characters */
  for (int row = 0; row < term->rows; row++) {
    for (int col = 0; col < term->cols; col++) {
      int idx = row * term->cols + col;
      char c = term->chars[idx];
      uint32_t fg = term_colors[term->fg_colors[idx] & 0xF];
      uint32_t bg = term_colors[term->bg_colors[idx] & 0xF];

      int x = base_x + col * TERM_CHAR_W;
      int y = base_y + row * TERM_CHAR_H;

      gui_draw_char(x, y, c, fg, bg);
    }
  }

  /* Draw cursor */
  if (term->cursor_visible) {
    int x = base_x + term->cursor_x * TERM_CHAR_W;
    int y = base_y + term->cursor_y * TERM_CHAR_H;
    gui_draw_rect(x, y, TERM_CHAR_W, TERM_CHAR_H, term_colors[7]);
  }
}

/* ===================================================================== */
/* Shell Command Execution */
/* ===================================================================== */

static int str_starts_with(const char *str, const char *prefix) {
  while (*prefix) {
    if (*str++ != *prefix++)
      return 0;
  }
  return 1;
}

static char to_lower(char c) {
  if (c >= 'A' && c <= 'Z')
    return (char)(c + 32);
  return c;
}

static int str_ends_with_ci(const char *str, const char *suffix) {
  if (!str || !suffix)
    return 0;
  int slen = 0;
  int suflen = 0;
  while (str[slen])
    slen++;
  while (suffix[suflen])
    suflen++;
  if (suflen == 0 || slen < suflen)
    return 0;
  for (int i = 0; i < suflen; i++) {
    if (to_lower(str[slen - suflen + i]) != to_lower(suffix[i]))
      return 0;
  }
  return 1;
}

static void build_path(struct terminal *term, const char *input, char *out,
                       int out_size) {
  if (!term || !input || !out || out_size <= 0)
    return;
  while (*input == ' ')
    input++;
  int len = 0;
  while (input[len] && input[len] != '\n')
    len++;

  if (len == 0) {
    out[0] = '\0';
    return;
  }

  if (input[0] == '/') {
    int i = 0;
    while (i < len && i < out_size - 1) {
      out[i] = input[i];
      i++;
    }
    out[i] = '\0';
    return;
  }

  int idx = 0;
  int cwd_len = 0;
  while (term->cwd[cwd_len])
    cwd_len++;
  for (int i = 0; i < cwd_len && idx < out_size - 1; i++) {
    out[idx++] = term->cwd[i];
  }
  if (idx == 0) {
    out[idx++] = '/';
  } else if (out[idx - 1] != '/' && idx < out_size - 1) {
    out[idx++] = '/';
  }
  for (int i = 0; i < len && idx < out_size - 1; i++) {
    out[idx++] = input[i];
  }
  out[idx] = '\0';
}

#include "fs/vfs.h"

/* Helper for ls command */
static int ls_callback(void *ctx, const char *name, int len, loff_t offset,
                       ino_t ino, unsigned type) {
  struct terminal *term = (struct terminal *)ctx;

  char buf[256];
  int i;
  for (i = 0; i < len && i < 255; i++)
    buf[i] = name[i];
  buf[i] = '\0';

  /* Type >> 12. 4 = DIR, 8 = REG */
  /* Check if directory */
  if (type == 4) {
    term_puts(term, "\033[1;34m"); /* Bright Blue */
    term_puts(term, buf);
    term_puts(term, "/\033[0m  ");
  } else {
    term_puts(term, buf);
    term_puts(term, "  ");
  }
  return 0;
}

/* ===================================================================== */
/* QOS: real versions of system commands (no simulated output)           */
/* ===================================================================== */
#include "gui/qapps.h"
extern size_t pmm_get_free_memory(void);
extern size_t pmm_get_total_memory(void);
extern uint64_t arch_timer_get_ms(void);
extern int process_get_info(int index, char *name, int name_size, int *state);
extern int qnet_ready(void);
extern void qnet_poll(void);
extern int qnet_dns_start(const char *name);
extern int qnet_dns_result(uint32_t *ip);
extern int qnet_tcp_open(uint32_t ip, uint16_t port, const void *req, size_t req_len);
extern int qnet_tcp_status(const char **err);
extern size_t qnet_tcp_received(void);
extern void qnet_tcp_abort(void);
extern void gui_open_notepad(const char *path);
extern struct window *gui_create_window(const char *title, int x, int y, int w, int h);

static void tq_num(struct terminal *t, int64_t v) { char b[24]; int n = 0, neg = v < 0; uint64_t u = neg ? (uint64_t)(-v) : (uint64_t)v; do { b[n++] = (char)('0' + u % 10); u /= 10; } while (u); char o[26]; int i = 0; if (neg) o[i++] = '-'; while (n) o[i++] = b[--n]; o[i] = 0; term_puts(t, o); }
static void tq_ip(struct terminal *t, uint32_t ip) { tq_num(t, ip >> 24); term_puts(t, "."); tq_num(t, (ip >> 16) & 255); term_puts(t, "."); tq_num(t, (ip >> 8) & 255); term_puts(t, "."); tq_num(t, ip & 255); }
static const char *tq_arg(const char *cmd) { while (*cmd && *cmd != ' ') cmd++; while (*cmd == ' ') cmd++; return cmd; }
static int tq_is(const char *cmd, const char *w) { int i = 0; while (w[i] && cmd[i] == w[i]) i++; return !w[i] && (cmd[i] == 0 || cmd[i] == ' '); }
static int tq_resolve(struct terminal *t, const char *host, uint32_t *ip) {
  if (!qnet_ready()) { qnet_poll(); }
  qnet_dns_start(host); uint64_t t0 = arch_timer_get_ms(); int r;
  while ((r = qnet_dns_result(ip)) == 0 && arch_timer_get_ms() - t0 < 8000) qnet_poll();
  if (r <= 0) { term_puts(t, r < 0 ? "can't find " : "DNS timed out for "); term_puts(t, host); term_puts(t, "\n"); return -1; }
  return 0;
}
static void tq_file_lines(struct terminal *t, const char *path, int mode /*0 head 1 tail 2 wc*/) {
  struct file *f = vfs_open(path, O_RDONLY, 0);
  if (!f) { term_puts(t, path); term_puts(t, ": No such file\n"); return; }
  static char buf[8192]; int n = 0, r;
  while (n < (int)sizeof(buf) - 1 && (r = vfs_read(f, buf + n, sizeof(buf) - 1 - n)) > 0) n += r;
  vfs_close(f); buf[n] = 0;
  int lines = 0, words = 0, inw = 0;
  for (int i = 0; i < n; i++) { if (buf[i] == '\n') lines++; if (buf[i] == ' ' || buf[i] == '\n' || buf[i] == '\t') inw = 0; else if (!inw) { inw = 1; words++; } }
  if (n && buf[n - 1] != '\n') lines++;
  if (mode == 2) { term_puts(t, "  "); tq_num(t, lines); term_puts(t, " lines  "); tq_num(t, words); term_puts(t, " words  "); tq_num(t, n); term_puts(t, " bytes  "); term_puts(t, path); term_puts(t, "\n"); return; }
  int start = 0;
  if (mode == 1 && lines > 10) { int skip = lines - 10, l = 0; for (int i = 0; i < n && l < skip; i++) if (buf[i] == '\n') { l++; start = i + 1; } }
  int shown = 0; for (int i = start; i < n && (mode == 1 || shown < 10); i++) { char c[2] = {buf[i], 0}; term_puts(t, c); if (buf[i] == '\n') shown++; }
  if (n && buf[n - 1] != '\n') term_puts(t, "\n");
}

/* returns 1 if the command was handled here */
static int term_qos_cmd(struct terminal *term, const char *cmd) {
  char tmp[64];
  if (tq_is(cmd, "help")) {
    term_puts(term, "\033[1;36mQOS Terminal\033[0m\n");
    term_puts(term, "\033[33mFiles\033[0m  ls cd pwd cat touch mkdir\n");
    term_puts(term, "       rmdir rm head tail wc edit <f>\n");
    term_puts(term, "\033[33mMedia\033[0m  play <mp3> view <jpg> sound\n");
    term_puts(term, "\033[33mSystem\033[0m date uptime free ps uname\n");
    term_puts(term, "       neofetch id hostname history\n");
    term_puts(term, "       clear exit reboot shutdown\n");
    term_puts(term, "\033[33mNet\033[0m    ifconfig nslookup ping wget\n");
    term_puts(term, "       browser\n");
    return 1;
  }
  if (tq_is(cmd, "cat")) {
    const char *a = tq_arg(cmd); if (!*a) { term_puts(term, "usage: cat <file>\n"); return 1; }
    return 0; /* real 'cat <file>' handler below */
  }
  if (tq_is(cmd, "date")) { char tm[20], dt[40], tz[24]; qos_format_time(tm, 1); qos_format_date(dt, 40); qos_format_tz(tz, 24);
    term_puts(term, dt); term_puts(term, "  "); term_puts(term, tm); term_puts(term, " "); term_puts(term, tz); term_puts(term, "\n"); return 1; }
  if (tq_is(cmd, "uptime")) { char u[40]; qos_format_uptime(u, 40); term_puts(term, "up "); term_puts(term, u); term_puts(term, "\n"); return 1; }
  if (tq_is(cmd, "free")) { size_t tot = pmm_get_total_memory(), fr = pmm_get_free_memory();
    term_puts(term, "         total      used      free\nMem:  "); tq_num(term, (int64_t)(tot >> 20)); term_puts(term, " MB   "); tq_num(term, (int64_t)((tot - fr) >> 20)); term_puts(term, " MB   "); tq_num(term, (int64_t)(fr >> 20)); term_puts(term, " MB\n"); return 1; }
  if (tq_is(cmd, "ps")) {
    static const char *ST[] = {"free", "ready", "running", "blocked", "zombie"};
    term_puts(term, "  PID  STATE    NAME\n    0  running  kernel (GUI, network, shell)\n");
    for (int i = 0; i < 16; i++) { char nm[32]; int st = 0; if (process_get_info(i, nm, 32, &st)) { term_puts(term, "    "); tq_num(term, i + 1); term_puts(term, "  "); term_puts(term, (st >= 0 && st < 5) ? ST[st] : "?"); term_puts(term, "    "); term_puts(term, nm[0] ? nm : "(user process)"); term_puts(term, "\n"); } }
    return 1;
  }
  if (tq_is(cmd, "uname")) { term_puts(term, "QOS 1.0 aarch64 (kernel based on Vib-OS)\n"); return 1; }
  if (tq_is(cmd, "neofetch")) {
    char m[48], u[40]; qos_format_mem(m, 48); qos_format_uptime(u, 40);
    term_puts(term, "\033[36m   ___   \033[0m  \033[33mOS:\033[0m     QOS 1.0 (kernel edition)\n");
    term_puts(term, "\033[36m  / _ \\  \033[0m  \033[33mKernel:\033[0m ARM64, based on Vib-OS\n");
    term_puts(term, "\033[36m | (_) | \033[0m  \033[33mCPU:\033[0m    "); term_puts(term, qos_cpu_name()); term_puts(term, "\n");
    term_puts(term, "\033[36m  \\__\\_\\ \033[0m  \033[33mMemory:\033[0m "); term_puts(term, m); term_puts(term, "\n");
    term_puts(term, "           \033[33mUptime:\033[0m "); term_puts(term, u); term_puts(term, "\n");
    term_puts(term, "           \033[33mNet:\033[0m    "); term_puts(term, qnet_ready() ? "online 10.0.2.15" : "offline"); term_puts(term, "\n");
    return 1;
  }
  if (tq_is(cmd, "ifconfig") || (cmd[0] == 'i' && cmd[1] == 'p' && cmd[2] == ' ')) {
    term_puts(term, "\033[1;32meth0\033[0m (virtio-net)  ");
    term_puts(term, qnet_ready() ? "\033[32mUP\033[0m\n" : "\033[31mDOWN (no gateway yet)\033[0m\n");
    term_puts(term, "  inet 10.0.2.15/24  gateway 10.0.2.2  dns 10.0.2.3\n");
    return 1;
  }
  if (tq_is(cmd, "nslookup")) {
    const char *h = tq_arg(cmd); if (!*h) { term_puts(term, "usage: nslookup <host>\n"); return 1; }
    uint32_t ip; if (tq_resolve(term, h, &ip) == 0) { term_puts(term, h); term_puts(term, " has address "); tq_ip(term, ip); term_puts(term, "\n"); }
    return 1;
  }
  if (tq_is(cmd, "ping")) {
    const char *h = tq_arg(cmd); if (!*h) { term_puts(term, "usage: ping <host>\n"); return 1; }
    uint32_t ip; if (tq_resolve(term, h, &ip) != 0) return 1;
    term_puts(term, "PING "); term_puts(term, h); term_puts(term, " ("); tq_ip(term, ip); term_puts(term, ") over HTTP, port 80\n");
    int ok = 0, sum = 0;
    for (int i = 0; i < 3; i++) {
      int L = 0; const char *p1 = "HEAD / HTTP/1.0\r\nHost: "; while (*p1) tmp[L++] = *p1++; for (int k = 0; h[k] && L < 40; k++) tmp[L++] = h[k]; tmp[L++] = '\r'; tmp[L++] = '\n'; tmp[L++] = '\r'; tmp[L++] = '\n';
      uint64_t t0 = arch_timer_get_ms(); qnet_tcp_open(ip, 80, tmp, (size_t)L); const char *e = 0; int st = 0;
      while ((st = qnet_tcp_status(&e)) == 0 && qnet_tcp_received() == 0 && arch_timer_get_ms() - t0 < 5000) qnet_poll();
      uint64_t dt = arch_timer_get_ms() - t0;
      if (qnet_tcp_received() > 0 || st == 1) { ok++; sum += (int)dt; term_puts(term, "reply from "); tq_ip(term, ip); term_puts(term, ": seq="); tq_num(term, i); term_puts(term, " time="); tq_num(term, (int64_t)dt); term_puts(term, " ms\n"); }
      else { term_puts(term, "no reply: seq="); tq_num(term, i); term_puts(term, e && *e ? " " : ""); if (e && *e) term_puts(term, e); term_puts(term, "\n"); }
      qnet_tcp_abort();
    }
    term_puts(term, "3 sent, "); tq_num(term, ok); term_puts(term, " received"); if (ok) { term_puts(term, ", avg "); tq_num(term, sum / ok); term_puts(term, " ms"); } term_puts(term, "\n");
    return 1;
  }
  if (tq_is(cmd, "head") || tq_is(cmd, "tail") || tq_is(cmd, "wc")) {
    const char *a = tq_arg(cmd); if (!*a) { term_puts(term, "usage: head|tail|wc <file>\n"); return 1; }
    char path[256]; build_path(term, a, path, sizeof(path)); tq_file_lines(term, path, cmd[0] == 'h' ? 0 : (cmd[0] == 't' ? 1 : 2)); return 1;
  }
  if (tq_is(cmd, "edit") || tq_is(cmd, "notepad") || tq_is(cmd, "nano")) {
    const char *a = tq_arg(cmd); char path[256]; path[0] = 0; if (*a) build_path(term, a, path, sizeof(path));
    gui_open_notepad(path[0] ? path : 0); term_puts(term, "Opened in Notepad\n"); return 1;
  }
  if (tq_is(cmd, "browser")) {
    extern void browser_open(struct window *w); extern void browser_on_mouse(struct window *w, int x, int y, int b); extern void browser_on_key(struct window *w, int k);
    extern void gui_window_set_handlers(struct window *w, void (*m)(struct window *, int, int, int), void (*k)(struct window *, int));
    struct window *bw = gui_create_window("Browser", 150, 80, 720, 520);
    if (bw) { gui_window_set_handlers(bw, browser_on_mouse, browser_on_key); browser_open(bw); }
    return 1;
  }
  if (tq_is(cmd, "reboot")) { term_puts(term, "Restarting...\n"); qos_reboot(); return 1; }
  if (tq_is(cmd, "shutdown") || tq_is(cmd, "poweroff")) { term_puts(term, "Shutting down...\n"); qos_poweroff(); return 1; }
  /* commands that used to print simulated output are not part of QOS */
  if (tq_is(cmd, "netstat") || tq_is(cmd, "run") || tq_is(cmd, "python") || tq_is(cmd, "nanoc") || tq_is(cmd, "cpp") ||
      tq_is(cmd, "g++") || tq_is(cmd, "languages") || tq_is(cmd, "lang") || tq_is(cmd, "man")) {
    term_puts(term, "\033[31mCommand not found:\033[0m "); term_puts(term, cmd); term_puts(term, "\nType 'help' for available commands.\n"); return 1;
  }
  return 0;
}

void term_execute_command(struct terminal *term, const char *cmd) {
  /* Skip leading whitespace */
  while (*cmd == ' ')
    cmd++;

  if (*cmd == '\0')
    return;

  if (term_qos_cmd(term, cmd))
    return;

  /* Built-in commands */
  if (str_starts_with(cmd, "clear")) {
    for (int row = 0; row < term->rows; row++) {
      term_clear_line(term, row);
    }
    term->cursor_x = 0;
    term->cursor_y = 0;
  } else if (str_starts_with(cmd, "ls")) {
    const char *path = term->cwd[0] ? term->cwd : "/";
    struct file *dir = vfs_open(path, O_RDONLY, 0);
    if (dir) {
      vfs_readdir(dir, term, ls_callback);
      vfs_close(dir);
      term_puts(term, "\n");
    } else {
      term_puts(term, "ls: Failed to open root directory\n");
    }
  } else if (str_starts_with(cmd, "pwd")) {
    if (term->cwd[0])
      term_puts(term, term->cwd);
    else
      term_puts(term, "/");
    term_puts(term, "\n");
  } else if (str_starts_with(cmd, "cd ")) {
    char *path = (char *)cmd + 3;
    while (*path == ' ')
      path++;

    /* Remove newline if present */
    int len = 0;
    while (path[len] && path[len] != '\n')
      len++;
    path[len] = '\0';

    if (len == 0)
      return;

    /* Handle relative paths manually for now or use vfs_lookup if absolute */
    char target[256];
    if (path[0] == '/') {
      int i = 0;
      while (path[i] && i < 255) {
        target[i] = path[i];
        i++;
      }
      target[i] = '\0';
    } else {
      /* Append to CWD */
      int i = 0;
      while (term->cwd[i]) {
        target[i] = term->cwd[i];
        i++;
      }
      if (i > 0 && target[i - 1] != '/')
        target[i++] = '/';
      int j = 0;
      while (path[j] && i < 255) {
        target[i++] = path[j++];
      }
      target[i] = '\0';
    }

    /* Verify path exists and is dir */
    struct file *dir = vfs_open(target, O_RDONLY, 0);
    if (dir) {
      /* Success */
      int i = 0;
      while (target[i]) {
        term->cwd[i] = target[i];
        i++;
      }
      term->cwd[i] = '\0';
      vfs_close(dir);
    } else {
      term_puts(term, "cd: No such directory: ");
      term_puts(term, path);
      term_puts(term, "\n");
    }
  } else if (str_starts_with(cmd, "echo ")) {
    term_puts(term, cmd + 5);
    term_puts(term, "\n");
  } else if (str_starts_with(cmd, "wget ") || str_starts_with(cmd, "curl ")) {
    extern int http_start(const char *url); extern int http_poll(void);
    extern const char *http_error(void); extern int http_status(void);
    extern const char *http_body(size_t *len); extern uint64_t arch_timer_get_ms(void);
    const char *url = cmd + 5; while (*url == ' ') url++;
    term_puts(term, "Fetching "); term_puts(term, url); term_puts(term, " ...\n");
    http_start(url); uint64_t t0 = arch_timer_get_ms(); int r = 0;
    while ((r = http_poll()) == 0 && arch_timer_get_ms() - t0 < 30000) { }
    if (r > 0) { size_t n; const char *b = http_body(&n); char line[64];
      int st = http_status(); int i = 0; char tmp[12]; int ti = 0; int v = st; do { tmp[ti++] = (char)('0' + v % 10); v /= 10; } while (v);
      line[i++] = 'H'; line[i++]='T'; line[i++]='T'; line[i++]='P'; line[i++]=' '; while (ti) line[i++] = tmp[--ti]; line[i++] = '\n'; line[i] = 0; term_puts(term, line);
      printk(KERN_INFO "WGET-BODY-BEGIN\n"); for (size_t k = 0; k < n && k < 1500; k++) { char c[2] = {b[k], 0}; printk("%s", c); } printk(KERN_INFO "\nWGET-BODY-END\n");
      char shown[401]; size_t k = 0; for (; k < n && k < 400; k++) shown[k] = (b[k] == '\r') ? ' ' : b[k]; shown[k] = 0; term_puts(term, shown); term_puts(term, "\n");
    } else { term_puts(term, "\033[31mError: \033[0m"); term_puts(term, r < 0 ? http_error() : "timed out"); term_puts(term, "\n"); printk(KERN_INFO "WGET-ERROR %s\n", r < 0 ? http_error() : "timeout"); }
  } else if (str_starts_with(cmd, "whoami")) {
    term_puts(term, "root\n");
  } else if (str_starts_with(cmd, "exit")) {
    extern void gui_close_focused(void);
    gui_close_focused();
  } else if (str_starts_with(cmd, "play ")) {
    char path[256];
    build_path(term, cmd + 5, path, sizeof(path));
    if (!path[0]) {
      term_puts(term, "play: missing file\n");
      return;
    }

    if (!str_ends_with_ci(path, ".mp3")) {
      term_puts(term, "play: only .mp3 supported\n");
      return;
    }

    uint8_t *data = NULL;
    size_t size = 0;
    if (media_load_file(path, &data, &size) != 0) {
      term_puts(term, "play: failed to read file\n");
      return;
    }

    media_audio_t audio;
    if (media_decode_mp3(data, size, &audio) != 0) {
      media_free_file(data);
      term_puts(term, "play: decode failed\n");
      return;
    }
    media_free_file(data);

    extern int intel_hda_play_pcm(const void *data, uint32_t samples,
                                  uint8_t channels, uint32_t sample_rate);
    intel_hda_play_pcm(audio.samples, audio.sample_count, audio.channels,
                       audio.sample_rate);
    media_free_audio(&audio);
  } else if (str_starts_with(cmd, "view ")) {
    char path[256];
    build_path(term, cmd + 5, path, sizeof(path));
    if (!path[0]) {
      term_puts(term, "view: missing file\n");
      return;
    }

    if (!str_ends_with_ci(path, ".jpg") && !str_ends_with_ci(path, ".jpeg")) {
      term_puts(term, "view: only .jpg/.jpeg supported\n");
      return;
    }

    extern void gui_open_image_viewer(const char *path);
    gui_open_image_viewer(path);
  } else if (str_starts_with(cmd, "sound")) {
    term_puts(term, "Playing test tone (440Hz Square Wave)...\n");

    extern int intel_hda_play_pcm(const void *data, uint32_t samples,
                                  uint8_t channels, uint32_t sample_rate);

    uint32_t samples = 48000; /* 1 second */
    int16_t *buf = (int16_t *)kmalloc(samples * 4);
    if (buf) {
      for (uint32_t i = 0; i < samples; i++) {
        int16_t val = (i % 100) < 50 ? 8000 : -8000;
        buf[i * 2] = val;
        buf[i * 2 + 1] = val;
      }
      intel_hda_play_pcm(buf, samples, 2, 48000);
      /* Don't free immediately as DMA keeps using it, slight leak for test is
       * fine or we need a callback */
    } else {
      term_puts(term, "Error: memory allocation failed\n");
    }
  } else if (str_starts_with(cmd, "cat ")) {
    char path[256];
    build_path(term, cmd + 4, path, sizeof(path));
    if (!path[0]) {
      term_puts(term, "cat: missing file\n");
      return;
    }
    struct file *f = vfs_open(path, O_RDONLY, 0);
    if (f) {
      char buf[512];
      int n;
      while ((n = vfs_read(f, buf, sizeof(buf) - 1)) > 0) {
        buf[n] = '\0';
        term_puts(term, buf);
      }
      vfs_close(f);
      term_puts(term, "\n");
    } else {
      term_puts(term, "cat: ");
      term_puts(term, path);
      term_puts(term, ": No such file\n");
    }
    /* touch command handled later with better implementation */
  } else if (str_starts_with(cmd, "history")) {
    term_puts(term, "\033[1;36mCommand History:\033[0m\n");
    for (int i = 0; i < term->history_count; i++) {
      char num[8];
      int n = i + 1;
      int j = 0;
      if (n >= 100)
        num[j++] = '0' + (n / 100) % 10;
      if (n >= 10)
        num[j++] = '0' + (n / 10) % 10;
      num[j++] = '0' + n % 10;
      num[j] = '\0';
      term_puts(term, "  ");
      term_puts(term, num);
      term_puts(term, "  ");
      term_puts(term, term->history[i]);
      term_puts(term, "\n");
    }
  } else if (str_starts_with(cmd, "mkdir ")) {
    char *path = (char *)cmd + 6;
    while (*path == ' ')
      path++;
    if (*path == '\0') {
      term_puts(term, "mkdir: missing operand\n");
    } else {
      char fullpath[256];
      build_path(term, path, fullpath, sizeof(fullpath));
      if (vfs_mkdir(fullpath, 0755) == 0) {
        term_puts(term, "\033[32mCreated directory:\033[0m ");
        term_puts(term, fullpath);
        term_puts(term, "\n");
      } else {
        term_puts(term, "\033[31mmkdir:\033[0m Cannot create directory\n");
      }
    }
  } else if (str_starts_with(cmd, "rmdir ")) {
    char *path = (char *)cmd + 6;
    while (*path == ' ')
      path++;
    if (*path == '\0') {
      term_puts(term, "rmdir: missing operand\n");
    } else {
      char fullpath[256];
      build_path(term, path, fullpath, sizeof(fullpath));
      if (vfs_rmdir(fullpath) == 0) {
        term_puts(term, "\033[32mRemoved directory:\033[0m ");
        term_puts(term, fullpath);
        term_puts(term, "\n");
      } else {
        term_puts(term, "\033[31mrmdir:\033[0m Failed to remove directory\n");
      }
    }
  } else if (str_starts_with(cmd, "rm ")) {
    char *path = (char *)cmd + 3;
    while (*path == ' ')
      path++;
    if (*path == '\0') {
      term_puts(term, "rm: missing operand\n");
    } else {
      char fullpath[256];
      build_path(term, path, fullpath, sizeof(fullpath));
      if (vfs_unlink(fullpath) == 0) {
        term_puts(term, "\033[32mRemoved:\033[0m ");
        term_puts(term, fullpath);
        term_puts(term, "\n");
      } else {
        term_puts(term, "\033[31mrm:\033[0m Cannot remove file\n");
      }
    }
  } else if (str_starts_with(cmd, "touch ")) {
    char *path = (char *)cmd + 6;
    while (*path == ' ')
      path++;
    if (*path == '\0') {
      term_puts(term, "touch: missing operand\n");
    } else {
      char fullpath[256];
      build_path(term, path, fullpath, sizeof(fullpath));
      struct file *f = vfs_open(fullpath, O_CREAT | O_WRONLY, 0644);
      if (f) {
        vfs_close(f);
        term_puts(term, "\033[32mCreated:\033[0m ");
        term_puts(term, fullpath);
        term_puts(term, "\n");
      } else {
        term_puts(term, "\033[31mtouch:\033[0m Cannot create file\n");
      }
    }
  } else if (str_starts_with(cmd, "id")) {
    term_puts(term, "uid=0(root) gid=0(root) groups=0(root)\n");
  } else if (str_starts_with(cmd, "hostname")) {
    term_puts(term, "qos\n");
  } else {
    term_puts(term, "\033[31mCommand not found:\033[0m ");
    term_puts(term, cmd);
    term_puts(term, "\nType 'help' for available commands.\n");
  }
}

/* ===================================================================== */
/* Input Handling */
/* ===================================================================== */

void term_handle_key(struct terminal *term, int key) {
  if (!term)
    return;

  if (key == '\n' || key == '\r') {
    /* Process command */
    term->input_buf[term->input_len] = '\0';
    term_putc(term, '\n');

    /* Execute command */
    if (term->input_len > 0) {
      /* Save to history */
      if (term->history_count < 32) {
        int i = 0;
        while (i < term->input_len && i < 127) {
          term->history[term->history_count][i] = term->input_buf[i];
          i++;
        }
        term->history[term->history_count][i] = '\0';
        term->history_count++;
      }
      term_execute_command(term, term->input_buf);
    }

    /* Show new prompt */
    term_puts(term, "\033[32mqos\033[0m:\033[34m~\033[0m$ ");

    term->input_len = 0;
    term->input_pos = 0;
  } else if (key == '\b' || key == 127) {
    if (term->input_len > 0) {
      term->input_len--;
      term->cursor_x--;
      int idx = term->cursor_y * term->cols + term->cursor_x;
      term->chars[idx] = ' ';
    }
  } else if (key >= 32 && key < 127) {
    if (term->input_len < 255) {
      term->input_buf[term->input_len++] = key;
      term_putc(term, key);
    }
  }
}

/* ===================================================================== */
/* Terminal Creation */
/* ===================================================================== */

struct terminal *term_create(int x, int y, int cols, int rows) {
  struct terminal *term = kmalloc(sizeof(struct terminal));
  if (!term)
    return NULL;

  term->cols = cols;
  term->rows = rows;

  size_t buf_size = cols * rows;
  term->chars = kmalloc(buf_size);
  term->fg_colors = kmalloc(buf_size);
  term->bg_colors = kmalloc(buf_size);

  if (!term->chars || !term->fg_colors || !term->bg_colors) {
    if (term->chars)
      kfree(term->chars);
    if (term->fg_colors)
      kfree(term->fg_colors);
    if (term->bg_colors)
      kfree(term->bg_colors);
    kfree(term);
    return NULL;
  }

  /* Initialize */
  term->cursor_x = 0;
  term->cursor_y = 0;
  term->cursor_visible = true;
  term->current_fg = 7;
  term->current_bg = 0;
  term->in_escape = false;
  term->escape_len = 0;
  term->input_len = 0;
  term->input_pos = 0;
  term->content_x = x;
  term->content_y = y;

  /* Init CWD */
  term->cwd[0] = '/';
  term->cwd[1] = '\0';

  /* Clear buffer */
  for (int row = 0; row < rows; row++) {
    term_clear_line(term, row);
  }

  /* Print welcome message */
  term_puts(term, "\033[1;36mQOS Terminal v1.0\033[0m\n");
  term_puts(term, "Type '\033[33mhelp\033[0m' for commands, "
                  "'\033[33mneofetch\033[0m' for system info.\n\n");
  term_puts(term, "\033[32mqos\033[0m:\033[34m~\033[0m$ ");

  printk(KERN_INFO "TERM: Created terminal %dx%d\n", cols, rows);

  return term;
}

void term_destroy(struct terminal *term) {
  if (!term)
    return;

  if (term->chars)
    kfree(term->chars);
  if (term->fg_colors)
    kfree(term->fg_colors);
  if (term->bg_colors)
    kfree(term->bg_colors);
  kfree(term);
}

struct terminal *term_get_active(void) { return active_terminal; }

void term_set_active(struct terminal *term) { active_terminal = term; }

/* Accessor functions for window.c to read input buffer */
int term_get_input_len(struct terminal *t) {
  if (!t)
    return 0;
  return t->input_len;
}

char term_get_input_char(struct terminal *t, int idx) {
  if (!t || idx < 0 || idx >= t->input_len)
    return ' ';
  return t->input_buf[idx];
}

/* Accessor to set content area position (for window.c) */
void term_set_content_pos(struct terminal *t, int x, int y) {
  if (!t)
    return;
  t->content_x = x;
  t->content_y = y;
}
