#!/bin/bash
set -eu
cd /code && npm run typeorm:run-migrations
if [[ "$APP_NAME" == "authentication_ms" ]]; then
    echo "Removing key file if present..."

    echo "$REMOTE_PRIVATE_KEY_PATH"
    rm -rf "$REMOTE_PRIVATE_KEY_PATH"

    echo "Generating source keys..."
    for i in {1..28}; do
        var_name="SRC$i"
        if [[ -n ${!var_name:-} ]]; then
            echo "${!var_name}" >> "$REMOTE_PRIVATE_KEY_PATH"
        else
            echo "Skipping undefined or empty variable: $var_name"
        fi
    done
    echo "Source keys written to $REMOTE_PRIVATE_KEY_PATH"
fi
exec "$@"

