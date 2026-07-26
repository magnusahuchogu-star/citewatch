#!/bin/zsh
set -euo pipefail

export PATH="$HOME/Library/Python/3.9/bin:$PATH"

if ! command -v aws >/dev/null 2>&1; then
  echo "AWS CLI not found. Install it first with:"
  echo "  pip3 install --user 'awscli>=1.32,<2'"
  exit 1
fi

echo "AWS CLI: $(aws --version)"
echo ""
echo "You will be prompted for:"
echo "  1. AWS Access Key ID"
echo "  2. AWS Secret Access Key"
echo "  3. Default region (e.g. us-east-1)"
echo "  4. Default output format (json recommended)"
echo ""

aws configure

echo ""
echo "Testing connection..."
aws sts get-caller-identity

echo ""
echo "Success. Credentials saved to ~/.aws/credentials"
