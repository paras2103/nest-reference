#!/bin/bash
set -eu
cd /code && npm run migrate
exec "$@"

