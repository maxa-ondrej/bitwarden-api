#!/bin/sh
set -e

echo "Initializing Bitwarden CLI..."

# Check if we need to log in with API key
if [ -n "$BW_CLIENTID" ] && [ -n "$BW_CLIENTSECRET" ]; then
  echo "Logging in to Bitwarden with API key..."
  # Set environment variables for bw login
  export BW_CLIENTID
  export BW_CLIENTSECRET
  # Login with API key (credentials read from env vars)
  printf "%s\n%s\n" "$BW_CLIENTID" "$BW_CLIENTSECRET" | bw login --apikey >/dev/null 2>&1

  if [ $? -eq 0 ]; then
    echo "Logged in successfully with API key"

    # After API key login, still need master password to unlock
    if [ -n "$BW_PASSWORD" ]; then
      echo "Unlocking vault with master password..."
      BW_SESSION=$(bw unlock "$BW_PASSWORD" --raw 2>/dev/null)
      if [ -n "$BW_SESSION" ]; then
        export BW_SESSION
        echo "Vault unlocked successfully"
      else
        echo "ERROR: Failed to unlock vault with master password"
        exit 1
      fi
    else
      echo "ERROR: BW_PASSWORD required to unlock vault after API key login"
      exit 1
    fi
  else
    echo "ERROR: API key login failed"
    exit 1
  fi

  echo "Syncing vault..."
  if timeout 30 bw sync --session "$BW_SESSION"; then
    echo "Vault synced"
  else
    echo "Warning: Sync failed or timed out, continuing anyway..."
  fi

# Check if we need to log in with email/password
elif [ -n "$BW_EMAIL" ] && [ -n "$BW_PASSWORD" ]; then
  echo "Logging in to Bitwarden with email/password..."
  if BW_SESSION=$(timeout 30 bw login "$BW_EMAIL" "$BW_PASSWORD" --raw 2>/dev/null); then
    export BW_SESSION
    echo "Logged in successfully"
  else
    echo "Login failed, trying unlock..."
    if BW_SESSION=$(timeout 30 bw unlock "$BW_PASSWORD" --raw 2>/dev/null); then
      export BW_SESSION
      echo "Unlocked successfully"
    else
      echo "ERROR: Login/unlock failed"
      exit 1
    fi
  fi

  echo "Syncing vault..."
  if timeout 30 bw sync --session "$BW_SESSION"; then
    echo "Vault synced"
  else
    echo "Warning: Sync failed or timed out, continuing anyway..."
  fi

elif [ -z "$BW_SESSION" ]; then
  echo "ERROR: Authentication required. Provide one of:"
  echo "  - BW_SESSION: docker run -e BW_SESSION=your-token ..."
  echo "  - API Key: docker run -e BW_CLIENTID=xxx -e BW_CLIENTSECRET=xxx ..."
  echo "  - Email/Pass: docker run -e BW_EMAIL=xxx -e BW_PASSWORD=xxx ..."
  exit 1
fi

echo "Bitwarden CLI ready"
echo "BW_SESSION is set: $([ -n "$BW_SESSION" ] && echo "yes" || echo "no")"
if [ -n "$BW_SESSION" ]; then
  echo "BW_SESSION length: ${#BW_SESSION}"
  echo "BW_SESSION first 20 chars: $(echo "$BW_SESSION" | cut -c1-20)"
fi

# Export BW_SESSION for the Node.js process
export BW_SESSION

# Start the application
exec "$@"
