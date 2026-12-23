#!/usr/bin/env bash

echo "============================================="
echo "   TaptoZervexo - Automatic GitHub Publisher"
echo "============================================="
echo ""

# Prompt for repository URL if not provided as an argument
if [ -z "$1" ]; then
  read -p "Enter your client's GitHub repository URL: " REPO_URL
else
  REPO_URL=$1
fi

if [ -z "$REPO_URL" ]; then
  echo "Error: Repository URL is required."
  exit 1
fi

echo ""
echo "1. Initializing Git repository..."
git init

echo "2. Detecting and staging all files..."
git add -A

echo "3. Creating commit..."
git commit -m "Deploy TaptoZervexo by UDAY & HRUDAY"

echo "4. Setting default branch to main..."
git branch -M main

echo "5. Linking remote repository..."
git remote remove origin 2>/dev/null
git remote add origin "$REPO_URL"

echo "6. Pushing to GitHub..."
git push -u origin main

echo ""
echo "============================================="
echo "  Success! Files pushed to GitHub repository."
echo "============================================="
