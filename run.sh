#!/usr/bin/env bash
set -euo pipefail

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
runtime_dir="$project_dir/.navis-run"
pid_file="$runtime_dir/server.pid"
log_file="$runtime_dir/server.log"
cd "$project_dir"

process_started_at() {
  ps -p "$1" -o lstart= 2>/dev/null | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' || true
}

stop_tree() {
  local parent="$1" child
  while IFS= read -r child; do
    [ -n "$child" ] && stop_tree "$child"
  done < <(pgrep -P "$parent" 2>/dev/null || true)
  kill "$parent" 2>/dev/null || true
}

stop_server() {
  if [ ! -f "$pid_file" ]; then
    printf '%s\n' '실행 중인 Navis 서버가 없습니다.'
    return
  fi
  local pid started current
  IFS= read -r pid < "$pid_file" || true
  started=$(sed -n '2p' "$pid_file")
  if [[ ! "$pid" =~ ^[0-9]+$ ]] || [ -z "$started" ]; then
    printf '%s\n' '서버 PID 파일을 확인할 수 없습니다. 종료하지 않았습니다.' >&2
    return 1
  fi
  current=$(process_started_at "$pid")
  if [ -z "$current" ]; then
    rm -f -- "$pid_file"
    printf '%s\n' '실행 중인 Navis 서버가 없습니다.'
    return
  fi
  if [ "$started" != "$current" ]; then
    printf '%s\n' 'PID가 다른 프로세스에 재사용되어 종료하지 않았습니다.' >&2
    return 1
  fi
  stop_tree "$pid"
  rm -f -- "$pid_file"
  printf '%s\n' 'Navis 서버를 종료했습니다.'
}

start_server() {
  local mode="$1" url="$2" pid started
  if [ -f "$pid_file" ]; then
    printf '%s\n' '기존 Navis 서버를 종료합니다.'
    stop_server
  fi
  if [ ! -d node_modules ]; then
    printf '%s\n' '의존성이 없습니다. 먼저 npm install을 실행해 주세요.' >&2
    return 1
  fi
  local port ports=(4311)
  if [ "$mode" = dev ]; then ports+=(5173); fi
  for port in "${ports[@]}"; do
    if lsof -nP -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
      printf '포트 %s이 이미 사용 중입니다. 기존 프로세스를 확인해 주세요.\n' "$port" >&2
      return 1
    fi
  done
  if [ "$mode" = start ]; then
    printf '%s\n' '운영용 파일을 빌드합니다.'
    npm run build
  fi
  mkdir -p "$runtime_dir"
  nohup npm run "$mode" > "$log_file" 2>&1 < /dev/null &
  pid=$!
  started=$(process_started_at "$pid")
  if [ -z "$started" ]; then
    printf '서버를 시작하지 못했습니다. 로그: %s\n' "$log_file" >&2
    return 1
  fi
  printf '%s\n%s\n' "$pid" "$started" > "$pid_file"
  local attempt
  for attempt in {1..40}; do
    if curl --noproxy '*' --silent --fail --max-time 1 "$url/api/notes" > /dev/null; then
      if [ "$mode" = dev ] && ! curl --noproxy '*' --silent --fail --max-time 1 "$url/" > /dev/null; then
        sleep 0.25
        continue
      fi
      printf 'Navis %s 서버: %s\n로그: %s\n' "$mode" "$url" "$log_file"
      return
    fi
    if ! kill -0 "$pid" 2>/dev/null; then break; fi
    sleep 0.25
  done
  printf '서버를 시작하지 못했습니다. 로그: %s\n' "$log_file" >&2
  stop_server
  return 1
}

case "${1:-}" in
  dev) start_server dev 'http://127.0.0.1:5173' ;;
  start) start_server start 'http://127.0.0.1:4311' ;;
  stop) stop_server ;;
  *) printf '사용법: %s {dev|start|stop}\n' "$0" >&2; exit 2 ;;
esac
