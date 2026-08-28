#!/usr/bin/env sh
# Shared output helpers for the git hooks in .husky/.
# Colors are dropped when stdout is not a TTY, so CI logs stay readable.

if [ -t 1 ]; then
  _RED='\033[0;31m'; _YLW='\033[0;33m'; _GRN='\033[0;32m'; _DIM='\033[2m'; _OFF='\033[0m'
else
  _RED=''; _YLW=''; _GRN=''; _DIM=''; _OFF=''
fi

error() { printf "${_RED}x %s${_OFF}\n" "$1" >&2; }
warn()  { printf "${_YLW}! %s${_OFF}\n" "$1" >&2; }
ok()    { printf "${_GRN}v %s${_OFF}\n" "$1"; }
hint()  { printf "${_DIM}  %s${_OFF}\n" "$1" >&2; }
