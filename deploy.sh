#!/bin/bash

# AWS S3 Deployment Script for bio.shaneli.click
# Make sure AWS CLI is configured: aws configure
# 
# Usage:
#   ./deploy.sh                    # Uses 'personal' AWS profile (default)
#   ./deploy.sh bio-portfolio     # Uses 'bio-portfolio' profile
#   AWS_PROFILE=bio-portfolio ./deploy.sh  # Uses environment variable

# Configuration
BUCKET_NAME="shaneli-bio-frontend"
CLOUDFRONT_DISTRIBUTION_ID=""  # Add your CloudFront distribution ID here after creating it

# Use profile from argument or environment variable, or default to 'personal'
AWS_PROFILE=${1:-${AWS_PROFILE:-personal}}

echo "🚀 Starting deployment to AWS S3..."
echo "📋 Using AWS profile: $AWS_PROFILE"

# Export profile for AWS CLI
export AWS_PROFILE=$AWS_PROFILE

# Auto-detect CloudFront distribution if not set (looks for distribution with bio.shaneli.click domain)
if [ -z "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
  echo "🔍 CloudFront distribution ID not set. Attempting to auto-detect..."
  DIST_ID=$(aws cloudfront list-distributions \
    --query "DistributionList.Items[?Aliases.Items[?contains(@, 'bio.shaneli.click')]].Id" \
    --output text \
    2>/dev/null | head -n1)
  
  if [ ! -z "$DIST_ID" ] && [ "$DIST_ID" != "None" ]; then
    CLOUDFRONT_DISTRIBUTION_ID="$DIST_ID"
    echo "✅ Found CloudFront distribution: $CLOUDFRONT_DISTRIBUTION_ID"
  else
    echo "⚠️  Could not auto-detect CloudFront distribution."
    echo "   Please set CLOUDFRONT_DISTRIBUTION_ID in deploy.sh or run:"
    echo "   aws cloudfront list-distributions --query 'DistributionList.Items[*].[Id,Aliases.Items[0]]' --output table"
  fi
fi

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
  echo "   Distribution ID: $CLOUDFRONT_DISTRIBUTION_ID"
  INVALIDATION_ID=$(aws cloudfront create-invalidation \
    --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
    --paths "/*" \
    --query 'Invalidation.Id' \
    --output text 2>/dev/null)
  
  if [ $? -eq 0 ] && [ ! -z "$INVALIDATION_ID" ]; then
    echo "✅ CloudFront cache invalidation initiated!"
    echo "   Invalidation ID: $INVALIDATION_ID"
    echo "   Cache will be cleared in a few minutes..."
  else
    echo "❌ CloudFront invalidation failed!"
    echo "   Please check:"
    echo "   1. Distribution ID is correct: $CLOUDFRONT_DISTRIBUTION_ID"
    echo "   2. AWS credentials have CloudFront permissions"
    echo "   3. Run manually: aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_DISTRIBUTION_ID --paths '/*'"
  fi
else
  echo "⚠️  CloudFront distribution ID not set. Skipping cache invalidation."
  echo "   Your changes may not appear immediately due to CloudFront caching."
  echo "   To fix this:"
  echo "   1. Find your distribution ID: aws cloudfront list-distributions --query 'DistributionList.Items[*].[Id,Aliases.Items[0]]' --output table"
  echo "   2. Add it to CLOUDFRONT_DISTRIBUTION_ID in deploy.sh"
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

