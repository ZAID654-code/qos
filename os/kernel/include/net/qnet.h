/* QOS - qnet: small polled IPv4 client stack */
#ifndef QOS_QNET_H
#define QOS_QNET_H
#include "types.h"
void qnet_set_mac(const uint8_t *mac);
void qnet_rx(const uint8_t *frame, size_t len);
void qnet_poll(void);
int qnet_ready(void);
int qnet_dns_start(const char *name);
int qnet_dns_result(uint32_t *ip);
int qnet_tcp_open(uint32_t ip, uint16_t port, const void *req, size_t req_len);
int qnet_tcp_status(const char **err);
const uint8_t *qnet_tcp_data(size_t *len);
size_t qnet_tcp_received(void);
void qnet_tcp_abort(void);
#endif
