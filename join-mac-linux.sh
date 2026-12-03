#!/bin/sh
cd "$(dirname "$0")"
cat QOS-Linux.iso.part* > QOS-Linux.iso && echo "Done: QOS-Linux.iso"
