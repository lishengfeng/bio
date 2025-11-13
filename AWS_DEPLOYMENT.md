# AWS Deployment Guide for bio.shaneli.click

## Overview
This guide will help you deploy your static portfolio website to AWS using S3, CloudFront, and Route53.

## Prerequisites
- AWS Account with appropriate permissions
- Domain registered in Route53 (shaneli.click)
- AWS CLI installed and configured
- AWS CLI profile configured (default or "personal" profile)

---

## Step 1: Prepare Your Website Files

1. **Build/Prepare your static files:**
   ```bash
   # Make sure all your files are ready
   # Your site should have: index.html, assets/, etc.
   ```

2. **Test locally:**
   ```bash
   # Test your site works locally before deploying
   python3 -m http.server 8000
   # Visit http://localhost:8000 to verify
   ```

---

## Step 2: Create S3 Bucket

1. **Go to AWS Console → S3**

2. **Create a new bucket:**
   - Bucket name: `shaneli-bio-frontend`
   - Region: Choose your preferred region (e.g., `us-east-1`)
   - **Keep "Block all public access" ENABLED** (CloudFront will access via OAC - more secure)
   - Click "Create bucket"

3. **Bucket Policy:**
   - The bucket policy will be set up automatically after creating CloudFront OAC
   - CloudFront will provide the policy to copy/paste in Step 5

---

## Step 3: Upload Your Website Files

**Using AWS CLI (Recommended):**
```bash
# Use the provided deploy.sh script with personal profile
./deploy.sh personal

# Or with default profile
./deploy.sh

# Or manually with personal profile:
aws s3 sync . s3://shaneli-bio-frontend \
  --profile personal \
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

# Or with default profile (omit --profile):
aws s3 sync . s3://shaneli-bio-frontend \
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
```

**Using AWS Console:**
- Go to your bucket → "Objects" tab
- Click "Upload"
- Add all your files (index.html, assets folder, etc.)
- Click "Upload"

---

## Step 4: Request SSL Certificate (ACM)

1. **Go to AWS Certificate Manager (ACM)**
   - **Important:** Make sure you're in **us-east-1** region (required for CloudFront)

2. **Request a certificate:**
   - Click "Request a certificate"
   - Choose "Request a public certificate"
   - Domain name: `bio.shaneli.click`
   - Add another domain: `*.shaneli.click` (optional, for wildcard)
   - Validation method: DNS validation (recommended)
   - Click "Request"

3. **Validate the certificate:**
   - Click on your certificate
   - You'll see CNAME records to add
   - Go to Route53 → Your hosted zone (shaneli.click)
   - Create CNAME records as shown in ACM
   - Wait for validation (usually 5-30 minutes)

---

## Step 5: Create CloudFront Distribution

1. **Go to CloudFront**

2. **Create distribution:**
   - **Origin domain:** Select your S3 bucket directly
     - Choose the bucket from the dropdown (e.g., `shaneli-bio-frontend.s3.us-east-1.amazonaws.com`)
     - **Important:** Do NOT use the static website hosting endpoint
   - **Origin access:** Select "Origin access control settings (recommended)"
   - Click "Create control setting"
     - Name: `bio-s3-oac`
     - Origin type: S3
     - Signing behavior: Sign requests
     - Click "Create"
   - Select the OAC you just created
   - **Viewer protocol policy:** Redirect HTTP to HTTPS
   - **Allowed HTTP methods:** GET, HEAD, OPTIONS
   - **Cache policy:** CachingOptimized (or CachingDisabled for development)
   - **Alternate domain names (CNAMEs):** `bio.shaneli.click`
   - **Custom SSL certificate:** Select your ACM certificate
   - **Default root object:** `index.html`
   - Click "Create distribution"

3. **Update S3 Bucket Policy for CloudFront:**
   - After creating CloudFront, you'll see a message about updating the bucket policy
   - Click "Copy policy" or "Use bucket policy"
   - Go to S3 bucket → Permissions → Bucket policy
   - Paste the policy provided by CloudFront
   - Click "Save changes"
   - This allows CloudFront OAC to access your bucket (bucket stays private)

4. **Wait for CloudFront deployment** (15-30 minutes)
   - Status will change from "In Progress" to "Deployed"

---

## Step 6: Configure Route53 DNS

1. **Go to Route53 → Hosted zones → shaneli.click**

2. **Create A record:**
   - Record name: `bio`
   - Record type: A
   - Alias: Yes
   - Route traffic to: CloudFront distribution
   - Select your CloudFront distribution
   - Click "Create records"

---

## Step 7: Test Your Website

1. **Wait for DNS propagation** (can take up to 48 hours, usually much faster)

2. **Test your site:**
   ```bash
   # Test from command line
   curl -I https://bio.shaneli.click
   
   # Or visit in browser
   https://bio.shaneli.click
   ```

3. **Verify AWS CLI profile (if needed):**
   ```bash
   # Check which profile you're using
   aws sts get-caller-identity --profile personal
   
   # Or check default profile
   aws sts get-caller-identity
   ```

4. **Verify HTTPS is working** (should see the lock icon)

---

## Step 8: Deploy Updates

**Using the provided script:**
```bash
# Deploy with personal profile
./deploy.sh personal

# Deploy with default profile
./deploy.sh
```

**Manual deployment with personal profile:**
```bash
# Upload files
aws s3 sync . s3://shaneli-bio-frontend \
  --profile personal \
  --exclude ".git/*" \
  --exclude "*.md" \
  --exclude ".history/*" \
  --delete

# Invalidate CloudFront cache (replace DISTRIBUTION_ID)
aws cloudfront create-invalidation \
  --profile personal \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

**Manual deployment with default profile:**
```bash
# Upload files (omit --profile for default)
aws s3 sync . s3://shaneli-bio-frontend \
  --exclude ".git/*" \
  --exclude "*.md" \
  --exclude ".history/*" \
  --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

---

## Troubleshooting

### Common Issues:

1. **403 Forbidden:**
   - Verify CloudFront OAC is configured correctly
   - Check S3 bucket policy allows CloudFront OAC access
   - Ensure bucket policy was updated after creating CloudFront

2. **Certificate not working:**
   - Ensure certificate is in **us-east-1** region (required for CloudFront)
   - Verify DNS validation records are correct in Route53
   - Wait for certificate validation to complete

3. **DNS not resolving:**
   - Check Route53 A record points to CloudFront distribution
   - Wait for DNS propagation (can take up to 48 hours)
   - Use `dig bio.shaneli.click` to check DNS resolution

4. **HTTPS redirect issues:**
   - Verify CloudFront viewer protocol policy is set to "Redirect HTTP to HTTPS"
   - Check certificate is attached to CloudFront distribution
   - Ensure certificate is validated and active

5. **CloudFront not updating:**
   - Invalidate CloudFront cache after uploading new files
   - Cache invalidation can take 5-15 minutes

---

## Cost Estimate

- **S3:** ~$0.023 per GB storage + $0.005 per 1,000 requests
- **CloudFront:** ~$0.085 per GB data transfer (first 10TB)
- **Route53:** $0.50 per hosted zone per month
- **ACM:** Free

**Total for low-traffic site: ~$1-2/month**

---

## Security Best Practices

1. **Bucket stays private:** CloudFront OAC keeps your S3 bucket secure
2. **HTTPS only:** CloudFront enforces HTTPS redirect
3. **Enable CloudFront access logs** for monitoring
4. **Set up S3 bucket versioning** for backup
5. **Use CloudFront for DDoS protection** (built-in)
6. **Enable AWS WAF** (optional, for additional security)
7. **Regularly update your website files**

---

## Next Steps

1. Set up monitoring with CloudWatch
2. Configure custom error pages in CloudFront
3. Set up automated backups
4. Consider adding a CDN cache policy for better performance
5. Set up CI/CD pipeline for automatic deployments
