#!/bin/bash
# ============================================================
# PayTag — Automated Setup Script
# Tap-to-Pay Protocol on Hedera
# ============================================================
set -e

echo "============================================"
echo "  PayTag — Automated Setup"
echo "  Tap-to-Pay Protocol on Hedera"
echo "============================================"
echo ""

# ── Step 1: Install dependencies ──────────────────────────────
echo "[1/4] Installing dependencies..."
npm install --legacy-peer-deps
echo "  Dependencies installed."
echo ""

# ── Step 2: Create .env from .env.example ─────────────────────
if [ ! -f .env ]; then
  echo "[2/4] Creating .env from .env.example..."
  cp .env.example .env
  echo "  .env created from template."
else
  echo "[2/4] .env already exists, skipping."
fi
echo ""

# ── Step 3: Configure Hedera credentials ──────────────────────
echo "[3/4] Checking Hedera configuration..."

# Check if operator ID is already set (non-placeholder)
OPERATOR_ID=$(grep "EXPO_PUBLIC_HEDERA_OPERATOR_ID" .env | cut -d'=' -f2)
if [ "$OPERATOR_ID" = "0.0.XXXXX" ] || [ -z "$OPERATOR_ID" ]; then
  echo ""
  echo "  Hedera testnet credentials needed."
  echo "  Create a free account at: https://portal.hedera.com"
  echo ""
  read -p "  Enter Hedera Operator ID (e.g., 0.0.12345): " INPUT_OPERATOR_ID
  read -p "  Enter Hedera Operator Key (DER hex): " INPUT_OPERATOR_KEY
  read -p "  Enter CoinGecko API Key (or press Enter to skip): " INPUT_COINGECKO_KEY

  if [ -n "$INPUT_OPERATOR_ID" ]; then
    sed -i "s|EXPO_PUBLIC_HEDERA_OPERATOR_ID=.*|EXPO_PUBLIC_HEDERA_OPERATOR_ID=$INPUT_OPERATOR_ID|" .env
  fi
  if [ -n "$INPUT_OPERATOR_KEY" ]; then
    sed -i "s|EXPO_PUBLIC_HEDERA_OPERATOR_KEY=.*|EXPO_PUBLIC_HEDERA_OPERATOR_KEY=$INPUT_OPERATOR_KEY|" .env
  fi
  if [ -n "$INPUT_COINGECKO_KEY" ]; then
    sed -i "s|EXPO_PUBLIC_COINGECKO_API_KEY=.*|EXPO_PUBLIC_COINGECKO_API_KEY=$INPUT_COINGECKO_KEY|" .env
  fi
  echo "  Credentials saved to .env"
else
  echo "  Hedera credentials already configured."
fi
echo ""

# ── Step 4: Start the app ────────────────────────────────────
echo "[4/4] Starting PayTag..."
echo ""
echo "============================================"
echo "  Setup complete!"
echo ""
echo "  Run the app with:"
echo "    npx expo start"
echo ""
echo "  Or for web:"
echo "    npx expo start --web"
echo ""
echo "  Or for Android:"
echo "    npx expo start --android"
echo "============================================"
