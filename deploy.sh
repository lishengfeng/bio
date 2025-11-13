#!/bin/bash

# AWS S3 Deployment Script for bio.shaneli.click
# Make sure AWS CLI is configured: aws configure
# 
# Usage:
#   ./deploy.sh                    # Uses default AWS profile
#   ./deploy.sh bio-portfolio     # Uses 'bio-portfolio' profile
#   AWS_PROFILE=bio-portfolio ./deploy.sh  # Uses environment variable

# Configuration
BUCKET_NAME="shaneli-bio-frontend"
CLOUDFRONT_DISTRIBUTION_ID=""  # Add your CloudFront distribution ID here after creating it

# Use profile from argument or environment variable, or default
AWS_PROFILE=${1:-${AWS_PROFILE:-default}}

echo "🚀 Starting deployment to AWS S3..."
echo "📋 Using AWS profile: $AWS_PROFILE"

# Export profile for AWS CLI
export AWS_PROFILE=$AWS_PROFILE

# Sync files to S3
echo "📤 Uploading files to S3 bucket: $BUCKET_NAME"
# Note: If using CloudFront with OAC, remove --acl public-read (bucket stays private)
aws s3 sync . s3://$BUCKET_NAME \
  --exclude ".git/*" \
  --exclude "*.md" \
  --exclude ".history/*" \
  --exclude "deploy.sh" \
  --exclude "AWS_DEPLOYMENT.md" \
  --exclude "AWS_CLI_PROFILES.md" \
  --exclude ".gitignore" \
  --exclude "LICENSE" \
  --exclude "README.md" \
  --exclude "index.txt" \
  --delete
  # --acl public-read  # Only needed if NOT using CloudFront

if [ $? -eq 0 ]; then
  echo "✅ Files uploaded successfully!"
else
  echo "❌ Upload failed!"
  exit 1
fi

# Invalidate CloudFront cache if distribution ID is set
if [ ! -z "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
  echo "🔄 Invalidating CloudFront cache..."
  aws cloudfront create-invalidation \
    --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
    --paths "/*"
  
  if [ $? -eq 0 ]; then
    echo "✅ CloudFront cache invalidation initiated!"
  else
    echo "⚠️  CloudFront invalidation failed (distribution may not be set up yet)"
  fi
else
  echo "ℹ️  CloudFront distribution ID not set. Skipping cache invalidation."
  echo "   Add your CloudFront distribution ID to deploy.sh after creating the distribution."
fi

echo ""
echo "🎉 Deployment complete!"
echo "🌐 Your site should be available at: https://bio.shaneli.click"
echo "📋 Used AWS profile: $AWS_PROFILE"
echo ""
echo "Note: DNS changes may take a few minutes to propagate."
echo ""
echo "💡 Tip: To use a different AWS account, run:"
echo "   ./deploy.sh PROFILE_NAME"
echo "   or set: export AWS_PROFILE=PROFILE_NAME"

