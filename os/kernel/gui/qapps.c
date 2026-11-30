/*
 * QOS - real built-in apps: Notepad, Calculator, Settings, About, Clock, Help.
 * (c) 2026 Zaid. QOS is based on Vib-OS (MIT).
 *
 * Everything here does what it shows: Notepad edits and saves real files in
 * the VFS, Calculator does decimal arithmetic, Settings changes the time zone,
 * clock format and wallpaper, About reads real numbers from the kernel.
 */
#include "types.h"
#include "printk.h"
#include "fs/vfs.h"
#include "gui/qapps.h"

void *memset(void *s, int c, size_t n);
void *memcpy(void *dest, const void *src, size_t n);
size_t strlen(const char *s);
extern void gui_draw_rect(int x, int y, int w, int h, uint32_t color);
extern void gui_draw_rect_outline(int x, int y, int w, int h, uint32_t color, int t);
extern void gui_draw_line(int x0, int y0, int x1, int y1, uint32_t color);
extern void gui_draw_circle(int cx, int cy, int r, uint32_t color, bool filled);
extern void gui_draw_char(int x, int y, char c, uint32_t fg, uint32_t bg);
extern void gui_draw_string(int x, int y, const char *str, uint32_t fg, uint32_t bg);
extern struct window *gui_create_window(const char *title, int x, int y, int w, int h);
extern uint32_t gui_get_screen_width(void);
extern uint32_t gui_get_screen_height(void);
extern uint64_t arch_timer_get_ms(void);
extern size_t pmm_get_free_memory(void);
extern size_t pmm_get_total_memory(void);
extern int qnet_ready(void);
extern int intel_hda_present(void);
extern struct file *vfs_open(const char *path, int flags, mode_t mode);
extern ssize_t vfs_read(struct file *file, char *buf, size_t count);
extern ssize_t vfs_write(struct file *file, const char *buf, size_t count);
extern int vfs_close(struct file *file);

#define BW 2   /* BORDER_WIDTH in window.c */
#define TB 28  /* TITLEBAR_HEIGHT in window.c */
#define FW 8
#define FH 16

/* ===================================================================== */
/* Shared: time, numbers                                                 */
/* ===================================================================== */
int qos_tz_minutes = 180;  /* Jordan, UTC+3 */
int qos_clock_24h = 1;

uint64_t qos_utc_secs(void) {
  volatile uint32_t *pl031 = (volatile uint32_t *)0x09010000; /* QEMU virt RTC */
  return *pl031;
}
uint64_t qos_local_secs(void) {
  return (uint64_t)((int64_t)qos_utc_secs() + (int64_t)qos_tz_minutes * 60);
}

static int s_len(const char *s) { int n = 0; while (s[n]) n++; return n; }
static void s_cpy(char *d, const char *s, int max) { int i = 0; while (s[i] && i < max - 1) { d[i] = s[i]; i++; } d[i] = 0; }
static void s_cat(char *d, const char *s, int max) { int n = s_len(d); s_cpy(d + n, s, max - n); }
static void s_num(char *d, int64_t v) { char t[24]; int n = 0, neg = v < 0; uint64_t u = neg ? (uint64_t)(-v) : (uint64_t)v; do { t[n++] = (char)('0' + u % 10); u /= 10; } while (u); int i = 0; if (neg) d[i++] = '-'; while (n) d[i++] = t[--n]; d[i] = 0; }
static void s_num2(char *d, int v) { d[0] = (char)('0' + (v / 10) % 10); d[1] = (char)('0' + v % 10); d[2] = 0; }
static void cat_num(char *d, int64_t v, int max) { char t[24]; s_num(t, v); s_cat(d, t, max); }

/* civil date from days since 1970 (Howard Hinnant's algorithm) */
void qos_date(uint64_t secs, int *y, int *mo, int *d, int *wd) {
  int64_t z = (int64_t)(secs / 86400) + 719468;
  int64_t era = (z >= 0 ? z : z - 146096) / 146097;
  uint64_t doe = (uint64_t)(z - era * 146097);
  uint64_t yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
  int64_t yy = (int64_t)yoe + era * 400;
  uint64_t doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
  uint64_t mp = (5 * doy + 2) / 153;
  *d = (int)(doy - (153 * mp + 2) / 5 + 1);
  *mo = (int)(mp < 10 ? mp + 3 : mp - 9);
  *y = (int)(yy + (*mo <= 2));
  *wd = (int)((secs / 86400 + 4) % 7); /* 1970-01-01 was a Thursday */
}
static const char *WDAY[] = {"Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"};
static const char *MON[] = {"Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};

/* "14:05" or "2:05 PM" */
void qos_format_time(char *out, int with_secs) {
  uint64_t t = qos_local_secs();
  int h = (int)((t / 3600) % 24), m = (int)((t / 60) % 60), s = (int)(t % 60);
  char b[4]; out[0] = 0;
  if (qos_clock_24h) { s_num2(b, h); s_cat(out, b, 16); }
  else { int h12 = h % 12; if (!h12) h12 = 12; cat_num(out, h12, 16); }
  s_cat(out, ":", 16); s_num2(b, m); s_cat(out, b, 16);
  if (with_secs) { s_cat(out, ":", 16); s_num2(b, s); s_cat(out, b, 16); }
  if (!qos_clock_24h) s_cat(out, h < 12 ? " AM" : " PM", 16);
}
/* "Monday 30 Nov 2026" */
void qos_format_date(char *out, int max) {
  int y, mo, d, wd; qos_date(qos_local_secs(), &y, &mo, &d, &wd);
  out[0] = 0; s_cat(out, WDAY[wd], max); s_cat(out, " ", max); cat_num(out, d, max); s_cat(out, " ", max);
  s_cat(out, MON[mo - 1], max); s_cat(out, " ", max); cat_num(out, y, max);
}
void qos_format_tz(char *out, int max) {
  int m = qos_tz_minutes; out[0] = 0; s_cat(out, "UTC", max); s_cat(out, m < 0 ? "-" : "+", max);
  if (m < 0) m = -m; cat_num(out, m / 60, max); s_cat(out, ":", max); char b[4]; s_num2(b, m % 60); s_cat(out, b, max);
}
void qos_format_uptime(char *out, int max) {
  uint64_t s = arch_timer_get_ms() / 1000; out[0] = 0;
  if (s >= 3600) { cat_num(out, (int64_t)(s / 3600), max); s_cat(out, " h ", max); }
  cat_num(out, (int64_t)((s / 60) % 60), max); s_cat(out, " min ", max); cat_num(out, (int64_t)(s % 60), max); s_cat(out, " s", max);
}
const char *qos_cpu_name(void) {
  uint64_t midr; asm volatile("mrs %0, midr_el1" : "=r"(midr));
  uint32_t imp = (midr >> 24) & 0xFF, part = (midr >> 4) & 0xFFF;
  if (imp == 0x41) {
    switch (part) {
    case 0xD03: return "ARM Cortex-A53"; case 0xD04: return "ARM Cortex-A35"; case 0xD05: return "ARM Cortex-A55";
    case 0xD07: return "ARM Cortex-A57"; case 0xD08: return "ARM Cortex-A72"; case 0xD0B: return "ARM Cortex-A76";
    case 0xD0C: return "ARM Neoverse-N1"; case 0xD40: return "ARM Neoverse-V1"; case 0xD49: return "ARM Neoverse-N2";
    default: return "ARM (64-bit)";
    }
  }
  if (imp == 0x61) return "Apple Silicon";
  if (imp == 0x00) return "QEMU 'max' CPU (ARM64)";
  return "ARM64 CPU";
}
void qos_format_mem(char *out, int max) {
  size_t tot = pmm_get_total_memory(), fr = pmm_get_free_memory();
  out[0] = 0; cat_num(out, (int64_t)((tot - fr) >> 20), max); s_cat(out, " MB used of ", max); cat_num(out, (int64_t)(tot >> 20), max); s_cat(out, " MB", max);
}

/* ===================================================================== */
/* Notepad: a real text editor on the VFS                                */
/* ===================================================================== */
#define NP_MAX 16384
static char np[NP_MAX];
static int np_len, np_cur, np_sel = -1, np_top, np_dirty;
static char np_path[256];
static int np_mode;          /* 0 edit, 1 open prompt, 2 save-as prompt */
static char np_in[200];
static int np_inl;
static char np_msg[96];
static char clip[4096];
static int clip_len;

static void np_set_msg(const char *m) { s_cpy(np_msg, m, sizeof(np_msg)); }
static int np_line_start(int pos) { while (pos > 0 && np[pos - 1] != '\n') pos--; return pos; }
static int np_line_end(int pos) { while (pos < np_len && np[pos] != '\n') pos++; return pos; }
static int np_line_of(int pos) { int l = 0; for (int i = 0; i < pos && i < np_len; i++) if (np[i] == '\n') l++; return l; }
static int np_pos_of_line(int line) { int p = 0, l = 0; while (l < line && p < np_len) { if (np[p] == '\n') l++; p++; } return p; }
static int np_lines(void) { return np_line_of(np_len) + 1; }

static int np_load(const char *path) {
  struct file *f = vfs_open(path, O_RDONLY, 0);
  if (!f) return -1;
  int n = 0, r;
  while (n < NP_MAX - 1 && (r = (int)vfs_read(f, np + n, (size_t)(NP_MAX - 1 - n))) > 0) n += r;
  vfs_close(f);
  np[n] = 0; np_len = n; np_cur = 0; np_sel = -1; np_top = 0; np_dirty = 0;
  s_cpy(np_path, path, sizeof(np_path));
  return 0;
}
static int np_save(const char *path) {
  struct file *f = vfs_open(path, O_RDWR | O_CREAT | O_TRUNC, 0644);
  if (!f) return -1;
  ssize_t w = vfs_write(f, np, (size_t)np_len);
  vfs_close(f);
  if (w < 0 || w != np_len) return -1;
  s_cpy(np_path, path, sizeof(np_path)); np_dirty = 0;
  return 0;
}
void qapps_notepad_open(const char *path) {
  np_len = 0; np[0] = 0; np_cur = 0; np_sel = -1; np_top = 0; np_dirty = 0; np_path[0] = 0; np_mode = 0; np_msg[0] = 0;
  if (path && path[0]) { if (np_load(path) != 0) { s_cpy(np_path, path, sizeof(np_path)); np_set_msg("New file"); } }
}

static int sel_lo(void) { return np_sel < 0 ? np_cur : (np_sel < np_cur ? np_sel : np_cur); }
static int sel_hi(void) { return np_sel < 0 ? np_cur : (np_sel < np_cur ? np_cur : np_sel); }
static int has_sel(void) { return np_sel >= 0 && np_sel != np_cur; }
static void np_delete_range(int a, int b) {
  if (b <= a) return;
  for (int i = b; i <= np_len; i++) np[a + (i - b)] = np[i];
  np_len -= b - a; np_cur = a; np_sel = -1; np_dirty = 1;
}
static void np_delete_sel(void) { if (has_sel()) np_delete_range(sel_lo(), sel_hi()); np_sel = -1; }
static void np_insert(const char *s, int n) {
  np_delete_sel();
  if (np_len + n >= NP_MAX - 1) { np_set_msg("File is full (16 KB)"); n = NP_MAX - 1 - np_len; if (n <= 0) return; }
  for (int i = np_len; i >= np_cur; i--) np[i + n] = np[i];
  for (int i = 0; i < n; i++) np[np_cur + i] = s[i];
  np_len += n; np_cur += n; np_dirty = 1;
}
static void np_copy(void) {
  if (!has_sel()) { np_set_msg("Select text first (Shift+arrows or Ctrl+A)"); return; }
  int a = sel_lo(), b = sel_hi(); clip_len = 0;
  for (int i = a; i < b && clip_len < (int)sizeof(clip) - 1; i++) clip[clip_len++] = np[i];
  clip[clip_len] = 0; np_set_msg("Copied");
}
static void np_cut(void) { if (!has_sel()) { np_set_msg("Select text first (Shift+arrows or Ctrl+A)"); return; } np_copy(); np_delete_sel(); np_set_msg("Cut"); }
static void np_paste(void) { if (!clip_len) { np_set_msg("Clipboard is empty"); return; } np_insert(clip, clip_len); }
static void np_start_prompt(int mode) {
  np_mode = mode; np_inl = 0;
  const char *def = np_path[0] ? np_path : (mode == 1 ? "/Documents/" : "/Documents/untitled.txt");
  s_cpy(np_in, def, sizeof(np_in)); np_inl = s_len(np_in);
}
static void np_do_save(void) {
  if (!np_path[0]) { np_start_prompt(2); return; }
  if (np_save(np_path) == 0) { char m[96] = "Saved "; s_cat(m, np_path, 96); np_set_msg(m); }
  else np_set_msg("Couldn't save (does the folder exist?)");
}

/* toolbar layout (content-relative x) */
static const struct { int x, w; const char *t; } NPB[] = {
    {8, 46, "New"}, {58, 50, "Open"}, {112, 50, "Save"}, {166, 66, "Save as"},
    {244, 42, "Cut"}, {290, 50, "Copy"}, {344, 54, "Paste"}};
#define NPB_N 7
#define NP_TOOL_H 36
#define NP_STATUS_H 22
#define NP_GUTTER 40

void qapps_notepad_draw(struct window *win, int cx, int cy, int cw, int ch) {
  int gx, gy, gw, gh, np_focus; gui_win_geom(win, &gx, &gy, &gw, &gh, &np_focus);
  gui_draw_rect(cx, cy, cw, NP_TOOL_H, 0x2D2D30);
  for (int i = 0; i < NPB_N; i++) {
    if (cx + NPB[i].x + NPB[i].w > cx + cw - 4) break;
    uint32_t bg = (i == 2) ? 0x0E639C : 0x3E3E42;
    gui_draw_rect(cx + NPB[i].x, cy + 6, NPB[i].w, 24, bg);
    gui_draw_string(cx + NPB[i].x + (NPB[i].w - s_len(NPB[i].t) * FW) / 2, cy + 10, NPB[i].t, 0xFFFFFF, bg);
  }
  int ty = cy + NP_TOOL_H, th = ch - NP_TOOL_H - NP_STATUS_H;
  gui_draw_rect(cx, ty, cw, th, 0x1E1E1E);
  gui_draw_rect(cx, ty, NP_GUTTER, th, 0x252526);
  int rows = th / FH, cols = (cw - NP_GUTTER - 12) / FW;
  /* keep cursor visible */
  int cl = np_line_of(np_cur);
  if (cl < np_top) np_top = cl;
  if (cl >= np_top + rows) np_top = cl - rows + 1;
  int total = np_lines();
  int lo = sel_lo(), hi = sel_hi(), sel = has_sel();
  int p = np_pos_of_line(np_top);
  for (int r = 0; r < rows && np_top + r < total; r++) {
    int yy = ty + 2 + r * FH; char num[12]; s_num(num, np_top + r + 1);
    gui_draw_string(cx + NP_GUTTER - 6 - s_len(num) * FW, yy, num, (np_top + r == cl) ? 0xC6C6C6 : 0x858585, 0x252526);
    int col = 0;
    while (p < np_len && np[p] != '\n') {
      if (col < cols) {
        int in = sel && p >= lo && p < hi; uint32_t bg = in ? 0x264F78 : 0x1E1E1E;
        char c = np[p] == '\t' ? ' ' : np[p];
        gui_draw_char(cx + NP_GUTTER + 6 + col * FW, yy, c, 0xD4D4D4, bg);
      }
      if (p == np_cur && col < cols) gui_draw_rect(cx + NP_GUTTER + 6 + col * FW, yy, 2, FH - 2, 0x569CD6);
      col++; p++;
    }
    if (p == np_cur && col <= cols) gui_draw_rect(cx + NP_GUTTER + 6 + col * FW, yy, 2, FH - 2, 0x569CD6);
    if (p < np_len) p++; /* skip newline */
  }
  /* scrollbar */
  if (total > rows) { int bh = th * rows / total; if (bh < 12) bh = 12; int by = ty + (th - bh) * np_top / (total - rows); gui_draw_rect(cx + cw - 6, by, 4, bh, 0x555555); }
  /* status bar */
  int sy = cy + ch - NP_STATUS_H;
  if (np_mode) {
    gui_draw_rect(cx, sy, cw, NP_STATUS_H, 0x3A3D41);
    const char *lab = np_mode == 1 ? "Open file: " : "Save as: ";
    gui_draw_string(cx + 8, sy + 3, lab, 0xFFFFFF, 0x3A3D41);
    int ix = cx + 8 + s_len(lab) * FW;
    gui_draw_string(ix, sy + 3, np_in, 0xFFFF99, 0x3A3D41);
    gui_draw_rect(ix + np_inl * FW, sy + 3, 2, FH - 2, 0xFFFFFF);
    if (ix + (np_inl + 14) * FW < cx + cw) gui_draw_string(cx + cw - 13 * FW, sy + 3, "Enter / Esc", 0xAAAAAA, 0x3A3D41);
  } else {
    gui_draw_rect(cx, sy, cw, NP_STATUS_H, 0x007ACC);
    char st[160]; st[0] = 0;
    s_cat(st, np_path[0] ? np_path : "Untitled", 160); if (np_dirty) s_cat(st, " *", 160);
    s_cat(st, "   Ln ", 160); cat_num(st, cl + 1, 160); s_cat(st, ", Col ", 160); cat_num(st, np_cur - np_line_start(np_cur) + 1, 160);
    if (np_msg[0]) { s_cat(st, "   ", 160); s_cat(st, np_msg, 160); }
    int maxc = (cw - 16) / FW; if (s_len(st) > maxc) st[maxc] = 0;
    gui_draw_string(cx + 8, sy + 3, st, 0xFFFFFF, 0x007ACC);
  }
}

void qapps_notepad_mouse(struct window *win, int x, int y, int buttons) {
  if (!(buttons & 1)) return;
  int gx, gy, gw, gh, gf; gui_win_geom(win, &gx, &gy, &gw, &gh, &gf); (void)gf;
  int cx = x - BW, cy = y - BW - TB, cw = gw - BW * 2, ch = gh - BW * 2 - TB;
  if (cy >= 6 && cy < 30) {
    for (int i = 0; i < NPB_N; i++) if (cx >= NPB[i].x && cx < NPB[i].x + NPB[i].w) {
      np_msg[0] = 0;
      switch (i) {
      case 0: qapps_notepad_open(0); np_set_msg("New document"); break;
      case 1: np_start_prompt(1); break;
      case 2: np_do_save(); break;
      case 3: np_start_prompt(2); break;
      case 4: np_cut(); break;
      case 5: np_copy(); break;
      case 6: np_paste(); break;
      }
      return;
    }
    return;
  }
  int ty = NP_TOOL_H, th = ch - NP_TOOL_H - NP_STATUS_H;
  if (cy >= ty && cy < ty + th && cx >= NP_GUTTER) {
    int line = np_top + (cy - ty - 2) / FH, col = (cx - NP_GUTTER - 6 + FW / 2) / FW; if (col < 0) col = 0;
    if (line >= np_lines()) { np_cur = np_len; np_sel = -1; return; }
    int p = np_pos_of_line(line), e = np_line_end(p);
    np_cur = p + col > e ? e : p + col; np_sel = -1;
  }
  (void)cw;
}

static void np_move(int newpos, int extend) {
  if (extend) { if (np_sel < 0) np_sel = np_cur; } else np_sel = -1;
  if (newpos < 0) newpos = 0; if (newpos > np_len) newpos = np_len;
  np_cur = newpos;
}
static void np_vert(int dl, int extend) {
  int ls = np_line_start(np_cur), col = np_cur - ls, line = np_line_of(np_cur) + dl;
  if (line < 0) { np_move(0, extend); return; }
  if (line >= np_lines()) { np_move(np_len, extend); return; }
  int p = np_pos_of_line(line), e = np_line_end(p);
  np_move(p + col > e ? e : p + col, extend);
}

void qapps_notepad_key(struct window *win, int key) {
  (void)win;
  if (np_mode) {
    if (key == 27) { np_mode = 0; np_set_msg("Cancelled"); return; }
    if (key == '\n' || key == '\r') {
      int m = np_mode; np_mode = 0; if (!np_inl) return;
      if (m == 1) { if (np_load(np_in) == 0) { char t[96] = "Opened "; s_cat(t, np_in, 96); np_set_msg(t); } else np_set_msg("No such file"); }
      else { s_cpy(np_path, np_in, sizeof(np_path)); np_do_save(); }
      return;
    }
    if (key == '\b' || key == 127) { if (np_inl) np_in[--np_inl] = 0; return; }
    if (key == 1 || key == 21) { np_inl = 0; np_in[0] = 0; return; } /* Ctrl+A / Ctrl+U clear */
    if (key >= 32 && key < 127 && np_inl < (int)sizeof(np_in) - 1) { np_in[np_inl++] = (char)key; np_in[np_inl] = 0; }
    return;
  }
  np_msg[0] = 0;
  int ext = (key & 0x200) != 0, k = key & ~0x200;
  switch (k) {
  case 1: np_sel = 0; np_cur = np_len; return;               /* Ctrl+A */
  case 3: np_copy(); return;                                 /* Ctrl+C */
  case 24: np_cut(); return;                                 /* Ctrl+X */
  case 22: np_paste(); return;                               /* Ctrl+V */
  case 19: np_do_save(); return;                             /* Ctrl+S */
  case 15: np_start_prompt(1); return;                       /* Ctrl+O */
  case 14: qapps_notepad_open(0); return;                    /* Ctrl+N */
  case 0x102: np_move(has_sel() && !ext ? sel_lo() : np_cur - 1, ext); return;
  case 0x103: np_move(has_sel() && !ext ? sel_hi() : np_cur + 1, ext); return;
  case 0x100: np_vert(-1, ext); return;
  case 0x101: np_vert(1, ext); return;
  case 0x105: np_vert(-12, 0); return;                       /* Page Up */
  case 0x104: np_vert(12, 0); return;                        /* Page Down */
  case 0x106: np_move(np_line_start(np_cur), ext); return;   /* Home */
  case 0x107: np_move(np_line_end(np_cur), ext); return;     /* End */
  case 0x108: if (has_sel()) np_delete_sel(); else if (np_cur < np_len) np_delete_range(np_cur, np_cur + 1); return;
  case 27: np_sel = -1; return;
  }
  if (key == '\b' || key == 127) { if (has_sel()) np_delete_sel(); else if (np_cur > 0) np_delete_range(np_cur - 1, np_cur); return; }
  if (key == '\n' || key == '\r') { /* keep indentation */
    int ls = np_line_start(np_cur), ind = 0; char buf[64]; buf[0] = '\n';
    while (ls + ind < np_cur && (np[ls + ind] == ' ') && ind < 60) { buf[1 + ind] = ' '; ind++; }
    np_insert(buf, 1 + ind); return;
  }
  if (key == '\t') { np_insert("    ", 4); return; }
  if (key >= 32 && key < 127) { char c = (char)key; np_insert(&c, 1); }
}

/* ===================================================================== */
/* Calculator: decimal arithmetic in fixed point (6 decimals)            */
/* ===================================================================== */
#define CSCALE 1000000LL
static int64_t c_acc, c_cur;      /* scaled by CSCALE */
static char c_op;                 /* pending operator */
static int c_typing, c_dec, c_err; /* typing a number; digits after '.'; error */
static char c_hist[40];

static int64_t c_apply(int64_t a, int64_t b, char op, int *err) {
  switch (op) {
  case '+': return a + b;
  case '-': return a - b;
  case '*': {
    int neg = (a < 0) != (b < 0); int64_t A = a < 0 ? -a : a, B = b < 0 ? -b : b;
    int64_t ai = A / CSCALE, af = A % CSCALE, bi = B / CSCALE, bf = B % CSCALE, t, r;
    if (__builtin_mul_overflow(ai, B, &t)) { *err = 1; return 0; }
    r = t + af * bi + af * bf / CSCALE;
    if (r < 0) { *err = 1; return 0; }
    return neg ? -r : r; }
  case '/': {
    if (b == 0) { *err = 1; return 0; }
    int neg = (a < 0) != (b < 0); int64_t A = a < 0 ? -a : a, B = b < 0 ? -b : b;
    int64_t q = A / B, rem = A % B, fr = 0, r;
    for (int i = 0; i < 6; i++) { rem *= 10; fr = fr * 10 + rem / B; rem %= B; }
    if (__builtin_mul_overflow(q, (int64_t)CSCALE, &r)) { *err = 1; return 0; }
    r += fr; return neg ? -r : r; }
  }
  return b;
}
static void c_fmt(int64_t v, char *out) {
  int neg = v < 0; uint64_t u = neg ? (uint64_t)(-v) : (uint64_t)v;
  uint64_t ip = u / CSCALE, fp = u % CSCALE; char t[32]; int i = 0;
  if (neg) t[i++] = '-';
  char ib[24]; s_num(ib, (int64_t)ip);
  /* thousands separators */
  int il = s_len(ib); for (int k = 0; k < il; k++) { t[i++] = ib[k]; if ((il - k - 1) % 3 == 0 && k != il - 1) t[i++] = ','; }
  if (fp) { t[i++] = '.'; char fb[8]; for (int k = 5; k >= 0; k--) { fb[k] = (char)('0' + fp % 10); fp /= 10; } int e = 6; while (e > 0 && fb[e - 1] == '0') e--; for (int k = 0; k < e; k++) t[i++] = fb[k]; }
  t[i] = 0; s_cpy(out, t, 32);
}
static void c_press(char k) {
  if (c_err && k != 'C') return;
  if (k >= '0' && k <= '9') {
    if (!c_typing) { c_cur = 0; c_dec = 0; c_typing = 1; }
    if (c_dec) { if (c_dec > 6) return; int64_t p = CSCALE; for (int i = 0; i < c_dec; i++) p /= 10; c_cur += (c_cur < 0 ? -1 : 1) * (k - '0') * p; c_dec++; }
    else { if (c_cur > 99999999999LL * CSCALE / 10) return; c_cur = c_cur * 10 + (k - '0') * CSCALE * (c_cur < 0 ? -1 : 1); }
    return;
  }
  switch (k) {
  case '.': if (!c_typing) { c_cur = 0; c_typing = 1; c_dec = 0; } if (!c_dec) c_dec = 1; return;
  case 'C': c_acc = c_cur = 0; c_op = 0; c_typing = c_dec = c_err = 0; c_hist[0] = 0; return;
  case 'N': c_cur = -c_cur; return;
  case '%': c_cur = c_op ? c_acc * (c_cur / 10000) / CSCALE : c_cur / 100; c_typing = 0; return;
  case 'B': /* backspace */
    if (!c_typing) return;
    if (c_dec > 1) { c_dec--; int64_t p = CSCALE; for (int i = 0; i < c_dec; i++) p /= 10; c_cur = c_cur / (p * 10) * (p * 10); }
    else if (c_dec == 1) c_dec = 0;
    else c_cur = c_cur / CSCALE / 10 * CSCALE;
    return;
  case '+': case '-': case '*': case '/': case '=': {
    int err = 0;
    if (c_op && (c_typing || k == '=')) c_cur = c_apply(c_acc, c_cur, c_op, &err);
    if (err) { c_err = 1; return; }
    if (k == '=') {
      if (c_op) { char a[32]; c_fmt(c_acc, a); s_cpy(c_hist, a, 40); char o[4] = {' ', c_op == '*' ? 'x' : c_op, ' ', 0}; s_cat(c_hist, o, 40); }
      c_op = 0; c_acc = c_cur;
    } else { c_acc = c_cur; c_op = k; c_hist[0] = 0; }
    c_typing = 0; c_dec = 0; return; }
  }
}
static const char CB[5][4] = {{'C', 'N', '%', '/'}, {'7', '8', '9', '*'}, {'4', '5', '6', '-'}, {'1', '2', '3', '+'}, {'0', '0', '.', '='}};
static void c_label(char k, char *o) { o[1] = 0; switch (k) { case 'C': s_cpy(o, c_typing || c_cur ? "C" : "AC", 4); return; case 'N': s_cpy(o, "+/-", 4); return; case '*': s_cpy(o, "x", 4); return; default: o[0] = k; } }

void qapps_calc_draw(struct window *win, int cx, int cy, int cw, int ch) {
  (void)win;
  gui_draw_rect(cx, cy, cw, ch, 0x1C1C1E);
  /* display */
  char d[40];
  if (c_err) s_cpy(d, "Error", 40);
  else { c_fmt(c_typing || c_op == 0 ? c_cur : c_acc, d); if (c_typing && c_dec == 1) s_cat(d, ".", 40); }
  if (c_hist[0]) gui_draw_string(cx + cw - 12 - s_len(c_hist) * FW, cy + 14, c_hist, 0x8E8E93, 0x1C1C1E);
  int dl = s_len(d), scale = dl * 16 <= cw - 24 ? 2 : 1;
  int dx = cx + cw - 12 - dl * FW * scale, dy = cy + 34;
  for (int i = 0; i < dl; i++) {
    if (scale == 1) { gui_draw_char(dx + i * FW, dy + 8, d[i], 0xFFFFFF, 0x1C1C1E); continue; }
    extern const uint8_t font_data[256][16];
    const uint8_t *g = font_data[(uint8_t)d[i]];
    for (int r = 0; r < 16; r++) for (int b = 0; b < 8; b++) if (g[r] & (0x80 >> b)) gui_draw_rect(dx + i * 16 + b * 2, dy + r * 2, 2, 2, 0xFFFFFF);
  }
  if (c_op && !c_typing) { char o[2] = {c_op == '*' ? 'x' : c_op, 0}; gui_draw_string(cx + 12, cy + 44, o, 0xFF9F0A, 0x1C1C1E); }
  int gx = cx + 10, gy = cy + 80, gw = cw - 20, gh = ch - 90, gap = 6;
  int bw = (gw - gap * 3) / 4, bh = (gh - gap * 4) / 5;
  for (int r = 0; r < 5; r++) for (int c = 0; c < 4; c++) {
    if (r == 4 && c == 1) continue;
    char k = CB[r][c]; int w = (r == 4 && c == 0) ? bw * 2 + gap : bw;
    uint32_t col = (c == 3) ? 0xFF9F0A : (r == 0 ? 0xA5A5A5 : 0x333333);
    if (c == 3 && c_op == k && !c_typing) col = 0xFFFFFF;
    uint32_t fg = (r == 0 && c < 3) ? 0x000000 : ((c == 3 && c_op == k && !c_typing) ? 0xFF9F0A : 0xFFFFFF);
    int bx = gx + c * (bw + gap), by = gy + r * (bh + gap);
    gui_draw_rect(bx + 4, by, w - 8, bh, col); gui_draw_rect(bx, by + 4, w, bh - 8, col);
    gui_draw_circle(bx + 4, by + 4, 4, col, true); gui_draw_circle(bx + w - 5, by + 4, 4, col, true);
    gui_draw_circle(bx + 4, by + bh - 5, 4, col, true); gui_draw_circle(bx + w - 5, by + bh - 5, 4, col, true);
    char lab[4]; c_label(k, lab);
    gui_draw_string(bx + (w - s_len(lab) * FW) / 2, by + (bh - FH) / 2, lab, fg, col);
  }
}
void qapps_calc_mouse(struct window *win, int x, int y, int buttons) {
  if (!(buttons & 1)) return;
  int wx, wy, ww, wh, wf; gui_win_geom(win, &wx, &wy, &ww, &wh, &wf); (void)wf; (void)wx; (void)wy;
  int cw = ww - BW * 2, ch = wh - BW * 2 - TB;
  int cx = x - BW, cy = y - BW - TB;
  int gx = 10, gy = 80, gw = cw - 20, gh = ch - 90, gap = 6;
  int bw = (gw - gap * 3) / 4, bh = (gh - gap * 4) / 5;
  if (cx < gx || cy < gy) return;
  int c = (cx - gx) / (bw + gap), r = (cy - gy) / (bh + gap);
  if (r < 0 || r > 4 || c < 0 || c > 3) return;
  c_press(CB[r][c]);
}
void qapps_calc_key(struct window *win, int key) {
  (void)win;
  if (key == '\n' || key == '\r') key = '=';
  if (key == 27) key = 'C';
  if (key == '\b' || key == 127) key = 'B';
  if (key == 'x' || key == 'X') key = '*';
  if (key == ',') key = '.';
  if ((key >= '0' && key <= '9') || key == '.' || key == '+' || key == '-' || key == '*' || key == '/' || key == '=' || key == '%' || key == 'C' || key == 'B' || key == 'c')
    c_press(key == 'c' ? 'C' : (char)key);
}

/* ===================================================================== */
/* Settings                                                              */
/* ===================================================================== */
struct sbtn { int x, y, w, h, id; };
static struct sbtn sb[12]; static int sb_n;
static void sbtn(int x, int y, int w, int h, int id, const char *t, uint32_t bg, uint32_t fg) {
  gui_draw_rect(x, y, w, h, bg); gui_draw_string(x + (w - s_len(t) * FW) / 2, y + (h - FH) / 2, t, fg, bg);
  if (sb_n < 12) { sb[sb_n].x = x; sb[sb_n].y = y; sb[sb_n].w = w; sb[sb_n].h = h; sb[sb_n].id = id; sb_n++; }
}
static void card(int x, int y, int w, int h, const char *title) {
  gui_draw_rect(x, y, w, h, 0x252535);
  gui_draw_string(x + 10, y + 6, title, 0x89B4FA, 0x252535);
}
void qapps_settings_draw(struct window *win, int cx, int cy, int cw, int ch) {
  (void)ch; (void)win; sb_n = 0;
  int y = cy + 8; char t[96];
  gui_draw_string(cx + 12, y, "Settings", 0xFFFFFF, 0x1A1A2E); y += 24;
  /* Date & Time */
  card(cx + 8, y, cw - 16, 74, "Date & Time");
  qos_format_time(t, 1); s_cat(t, "  ", 96); { char d[40]; qos_format_date(d, 40); s_cat(t, d, 96); }
  gui_draw_string(cx + 18, y + 26, t, 0xCDD6F4, 0x252535);
  char tz[24]; qos_format_tz(tz, 24); s_cpy(t, "Time zone ", 96); s_cat(t, tz, 96);
  gui_draw_string(cx + 18, y + 50, t, 0xCDD6F4, 0x252535);
  sbtn(cx + 186, y + 46, 24, 22, 1, "-", 0x3F3F46, 0xFFFFFF);
  sbtn(cx + 214, y + 46, 24, 22, 2, "+", 0x3F3F46, 0xFFFFFF);
  sbtn(cx + cw - 96, y + 46, 78, 22, 3, qos_clock_24h ? "24-hour" : "12-hour", 0x3B82F6, 0xFFFFFF);
  y += 82;
  /* Display */
  card(cx + 8, y, cw - 16, 50, "Display");
  t[0] = 0; s_cat(t, "Resolution ", 96); cat_num(t, gui_get_screen_width(), 96); s_cat(t, " x ", 96); cat_num(t, gui_get_screen_height(), 96);
  gui_draw_string(cx + 18, y + 26, t, 0xCDD6F4, 0x252535);
  sbtn(cx + cw - 110, y + 22, 92, 22, 4, "Wallpaper", 0x3B82F6, 0xFFFFFF);
  y += 58;
  /* Network & sound */
  card(cx + 8, y, cw - 16, 50, "Network & Sound");
  s_cpy(t, qnet_ready() ? "Online  10.0.2.15 (virtio-net)" : "Network starting / offline", 96);
  gui_draw_string(cx + 18, y + 26, t, qnet_ready() ? 0xA6E3A1 : 0xF38BA8, 0x252535);
  gui_draw_string(cx + cw - 18 - 12 * FW, y + 6, intel_hda_present() ? "Audio: HDA" : "Audio: none", 0x9399B2, 0x252535);
  y += 58;
  sbtn(cx + 8, y, 110, 26, 5, "About QOS", 0x3B82F6, 0xFFFFFF);
}
void qapps_settings_mouse(struct window *win, int x, int y, int buttons) {
  if (!(buttons & 1)) return;
  int gx, gy, gw, gh, gf; gui_win_geom(win, &gx, &gy, &gw, &gh, &gf); (void)gw; (void)gh; (void)gf;
  int ax = gx + x, ay = gy + y;
  for (int i = 0; i < sb_n; i++) {
    if (ax >= sb[i].x && ax < sb[i].x + sb[i].w && ay >= sb[i].y && ay < sb[i].y + sb[i].h) {
      switch (sb[i].id) {
      case 1: if (qos_tz_minutes > -720) qos_tz_minutes -= 30; break;
      case 2: if (qos_tz_minutes < 840) qos_tz_minutes += 30; break;
      case 3: qos_clock_24h = !qos_clock_24h; break;
      case 4: gui_create_window("Background Settings", 150, 100, 400, 350); break;
      case 5: gui_create_window("About", 280, 150, 440, 330); break;
      }
      return;
    }
  }
}

/* ===================================================================== */
/* About: real numbers                                                   */
/* ===================================================================== */
extern const char *qos_wallpaper_credit(void);
void qapps_about_draw(struct window *win, int cx, int cy, int cw, int ch) {
  (void)win; (void)ch;
  uint32_t bg = 0x1A1A2E; int y = cy + 14; char t[96];
  gui_draw_string(cx + (cw - 3 * FW) / 2, y, "QOS", 0xFFFFFF, bg); y += 20;
  gui_draw_string(cx + (cw - 25 * FW) / 2, y, "Version 1.0 kernel edition", 0xA6ADC8, bg); y += 26;
  gui_draw_rect(cx + 14, y, cw - 28, 128, 0x252535);
  int x = cx + 24; y += 8;
  s_cpy(t, "CPU      ", 96); s_cat(t, qos_cpu_name(), 96); gui_draw_string(x, y, t, 0xCDD6F4, 0x252535); y += 18;
  s_cpy(t, "Memory   ", 96); { char m[48]; qos_format_mem(m, 48); s_cat(t, m, 96); } gui_draw_string(x, y, t, 0xCDD6F4, 0x252535); y += 18;
  s_cpy(t, "Uptime   ", 96); { char u[40]; qos_format_uptime(u, 40); s_cat(t, u, 96); } gui_draw_string(x, y, t, 0xCDD6F4, 0x252535); y += 18;
  s_cpy(t, "Display  ", 96); cat_num(t, gui_get_screen_width(), 96); s_cat(t, " x ", 96); cat_num(t, gui_get_screen_height(), 96); s_cat(t, " (ramfb)", 96);
  gui_draw_string(x, y, t, 0xCDD6F4, 0x252535); y += 18;
  s_cpy(t, "Network  ", 96); s_cat(t, qnet_ready() ? "online, 10.0.2.15" : "offline", 96); gui_draw_string(x, y, t, 0xCDD6F4, 0x252535); y += 18;
  s_cpy(t, "Kernel   ARM64, own TCP/IP, VFS, GUI", 96); gui_draw_string(x, y, t, 0xCDD6F4, 0x252535); y += 30;
  gui_draw_string(cx + 16, y, "(c) 2026 Zaid - based on Vib-OS (MIT)", 0x9399B2, bg); y += 18;
  const char *wc = qos_wallpaper_credit();
  if (wc && wc[0]) { s_cpy(t, "Wallpaper: ", 96); s_cat(t, wc, 96); int mx = (cw - 32) / FW; if (s_len(t) > mx) t[mx] = 0; gui_draw_string(cx + 16, y, t, 0x6C7086, bg); }
}

/* ===================================================================== */
/* Clock: analog + digital, real time                                    */
/* ===================================================================== */
static const int16_t SIN60[60] = {0, 27, 53, 79, 104, 128, 150, 171, 190, 207, 222, 234, 243, 250, 255, 256, 255, 250, 243, 234, 222, 207, 190, 171, 150, 128, 104, 79, 53, 27, 0, -27, -53, -79, -104, -128, -150, -171, -190, -207, -222, -234, -243, -250, -255, -256, -255, -250, -243, -234, -222, -207, -190, -171, -150, -128, -104, -79, -53, -27};
#define SINI(i) SIN60[((i) % 60 + 60) % 60]
#define COSI(i) SIN60[(((i) + 15) % 60 + 60) % 60]
static void hand(int cx, int cy, int idx, int len, int th, uint32_t col) {
  int ex = cx + len * SINI(idx) / 256, ey = cy - len * COSI(idx) / 256;
  for (int d = -th / 2; d <= th / 2; d++) { gui_draw_line(cx + d, cy, ex + d, ey, col); gui_draw_line(cx, cy + d, ex, ey + d, col); }
}
void qapps_clock_draw(struct window *win, int cx, int cy, int cw, int ch) {
  (void)win;
  uint32_t bg = 0x1A1A2E; gui_draw_rect(cx, cy, cw, ch, bg);
  int r = (cw < ch - 50 ? cw : ch - 50) / 2 - 10; if (r < 30) r = 30;
  int ox = cx + cw / 2, oy = cy + 10 + r;
  gui_draw_circle(ox, oy, r, 0xF5F5F7, true);
  for (int i = 0; i < 60; i++) {
    int l = (i % 5 == 0) ? 9 : 3;
    gui_draw_line(ox + (r - 3) * SINI(i) / 256, oy - (r - 3) * COSI(i) / 256, ox + (r - 3 - l) * SINI(i) / 256, oy - (r - 3 - l) * COSI(i) / 256, i % 5 ? 0x9A9AA0 : 0x1C1C1E);
  }
  uint64_t t = qos_local_secs(); int s = (int)(t % 60), m = (int)((t / 60) % 60), h = (int)((t / 3600) % 12);
  hand(ox, oy, h * 5 + m / 12, r * 55 / 100, 4, 0x1C1C1E);
  hand(ox, oy, m, r * 80 / 100, 2, 0x1C1C1E);
  hand(ox, oy, s, r * 88 / 100, 0, 0xFF3B30);
  gui_draw_circle(ox, oy, 4, 0xFF3B30, true);
  char tm[20], dt[40], tz[24]; qos_format_time(tm, 1); qos_format_date(dt, 40); qos_format_tz(tz, 24);
  gui_draw_string(cx + (cw - s_len(tm) * FW) / 2, oy + r + 8, tm, 0xFFFFFF, bg);
  gui_draw_string(cx + (cw - s_len(dt) * FW) / 2, oy + r + 26, dt, 0xA6ADC8, bg);
  (void)tz;
}

/* ===================================================================== */
/* Help: accurate                                                        */
/* ===================================================================== */
void qapps_help_draw(struct window *win, int cx, int cy, int cw, int ch) {
  (void)win; (void)cw;
  static const char *L[] = {
      "#QOS Help",
      "!Dock",
      " Terminal, Files, Calculator, Notepad,",
      " Settings, Clock, DOOM, Snake, Help, Web",
      "!Windows",
      " Drag the title bar; drag edges to resize",
      " Red = close, yellow = hide, green = zoom",
      "!Notepad",
      " Ctrl+S save, Ctrl+O open, Ctrl+N new",
      " Shift+arrows select, Ctrl+C/X/V, Ctrl+A",
      "!Desktop",
      " Right-click: new folder/file, paste, sort",
      "!Terminal",
      " help, ls, cd, cat, mkdir, rm, touch, date,",
      " free, ps, ifconfig, nslookup, wget, play",
      "!Browser",
      " Type an address or words to search",
      0};
  int y = cy + 8; uint32_t bg = 0x1A1A2E;
  for (int i = 0; L[i] && y < cy + ch - FH; i++) {
    const char *s = L[i]; uint32_t c = 0xCDD6F4;
    if (s[0] == '#') { c = 0x89B4FA; s++; } else if (s[0] == '!') { c = 0xF9E2AF; s++; y += 4; }
    gui_draw_string(cx + 10, y, s, c, bg); y += FH + 1;
  }
}

/* ===================================================================== */
/* Power (PSCI via HVC on QEMU virt)                                     */
/* ===================================================================== */
static void psci(uint64_t fn) {
  register uint64_t x0 asm("x0") = fn;
  asm volatile("hvc #0" : "+r"(x0) : : "x1", "x2", "x3", "memory");
}
void qos_reboot(void) { printk("QOS: restarting\n"); psci(0x84000009); for (;;) asm volatile("wfi"); }
void qos_poweroff(void) { printk("QOS: powering off\n"); psci(0x84000008); for (;;) asm volatile("wfi"); }
