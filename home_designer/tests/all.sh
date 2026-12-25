#!/bin/sh
# รันทุกประเภทอาคารพร้อมกัน (แยกโปรเซสตามประเภท) — ใช้: sh tests/all.sh
cd "$(dirname "$0")/.." || exit 1
O=$(mktemp -d); for t in house town shop dorm office cafe resort ware; do (TYPE=$t node tests/run.js > "$O/$t" 2>&1; echo $? > "$O/$t.rc") & done; wait
r=0; for t in house town shop dorm office cafe resort ware; do echo "== $t"; sort "$O/$t" | uniq -c | sort -rn | cut -c1-240 | head -${LINES_MAX:-7}; [ "$(cat "$O/$t.rc")" = 0 ] || r=1; done; rm -rf "$O"; exit $r
