/* QOS Browser */
#ifndef QOS_BROWSER_H
#define QOS_BROWSER_H
struct window;
void browser_open(struct window *win);
void browser_draw(struct window *win, int cx, int cy, int cw, int ch);
void browser_on_mouse(struct window *win, int x, int y, int buttons);
void browser_on_key(struct window *win, int key);
void browser_tick(void);
void browser_navigate(const char *url);
#endif
