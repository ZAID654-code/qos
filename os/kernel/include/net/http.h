/* QOS - HTTP client */
#ifndef QOS_HTTP_H
#define QOS_HTTP_H
#include "types.h"
#define HTTP_URL_MAX 512
int http_start(const char *url);
int http_poll(void);
int http_state(void);
void http_cancel(void);
const char *http_url(void);
const char *http_error(void);
int http_status(void);
const char *http_body(size_t *len);
const char *http_content_type(void);
size_t http_progress(void);
int http_header(const char *name, char *out, size_t cap);
#endif
