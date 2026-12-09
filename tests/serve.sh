#!/bin/sh
# Test servers: original Penpa on 8801 (PENPA = a checkout of swaroopg92/penpa-edit), this app on 8802.
here=$(cd "$(dirname "$0")" && pwd)
penpa=${PENPA:-$here/../../penpa-edit}
curl -s -o /dev/null localhost:8801 || (cd "$penpa/docs" && nohup python3 -m http.server 8801 >/dev/null 2>&1 &)
curl -s -o /dev/null localhost:8802 || (cd "$here/.." && nohup python3 -m http.server 8802 >/dev/null 2>&1 &)
sleep 1
