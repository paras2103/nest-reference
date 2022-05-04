#!/bin/bash
set -eu
cd /code && npm run migration
exec "$@"%
