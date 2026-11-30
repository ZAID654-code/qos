/* QOS real built-in apps (kernel/gui/qapps.c) */
#ifndef QOS_QAPPS_H
#define QOS_QAPPS_H
#include "types.h"
struct window;
/* window geometry accessor (window.c) */
void gui_win_geom(struct window *w, int *x, int *y, int *wd, int *ht, int *focused);

void qapps_notepad_open(const char *path);
void qapps_notepad_draw(struct window *win, int cx, int cy, int cw, int ch);
void qapps_notepad_mouse(struct window *win, int x, int y, int buttons);
void qapps_notepad_key(struct window *win, int key);
void qapps_calc_draw(struct window *win, int cx, int cy, int cw, int ch);
void qapps_calc_mouse(struct window *win, int x, int y, int buttons);
void qapps_calc_key(struct window *win, int key);
void qapps_settings_draw(struct window *win, int cx, int cy, int cw, int ch);
void qapps_settings_mouse(struct window *win, int x, int y, int buttons);
void qapps_about_draw(struct window *win, int cx, int cy, int cw, int ch);
void qapps_clock_draw(struct window *win, int cx, int cy, int cw, int ch);
void qapps_help_draw(struct window *win, int cx, int cy, int cw, int ch);
void qos_reboot(void);
void qos_poweroff(void);

extern int qos_tz_minutes, qos_clock_24h;
uint64_t qos_local_secs(void);
void qos_format_time(char *out, int with_secs);
void qos_format_date(char *out, int max);
void qos_format_tz(char *out, int max);
void qos_format_uptime(char *out, int max);
void qos_format_mem(char *out, int max);
const char *qos_cpu_name(void);
#endif
