# 🚀 Cloudflare Workers AI Setup Guide

## Step 1: Get Cloudflare API Key

### A. Go to Cloudflare Dashboard
1. Visit: https://dash.cloudflare.com/
2. Sign up/login with your account
3. Go to "My Profile" → "API Tokens"

### B. Create API Token
1. Click "Create Token"
2. Use "Custom Token" template
3. **Permissions:**
   - Account: Cloudflare Workers:Edit
   - Zone: Zone:Read (if you have domains)
4. **Account Resources:** Include - All accounts
5. Click "Continue to Summary" → "Create Token"
6. Copy the token (starts with long random string)

### C. Get Account ID
1. Go back to main dashboard
2. Click on any domain (or create one free)
3. On right sidebar, copy "Account ID"

## Step 2: Update .env.local

```env
# Replace with your actual values
CLOUDFLARE_API_KEY=your_cloudflare_api_token_here
CLOUDFLARE_ACCOUNT_ID=your_account_id_here
```

## Step 3: Cloudflare Workers AI Benefits

✅ **Free Tier**: 10,000 requests per day
✅ **Fast**: Edge computing, global CDN
✅ **Reliable**: 99.9% uptime
✅ **Quality**: Stable Diffusion XL models
✅ **No Billing Issues**: Generous free limits

## Step 4: Models Available

- **Stable Diffusion XL**: High quality images
- **@cf/stabilityai/stable-diffusion-xl-base-1.0**
- Better than most free alternatives

## Step 5: Test

```bash
npm run dev
# Try generating: "beautiful anime girl"
```

## Current Setup Priority:

1. **Cloudflare Workers AI** (Primary) - Best quality
2. **HuggingFace** (Fallback) - If Cloudflare fails  
3. **Simple APIs** (Backup) - If both fail
4. **Local SVG** (Final) - Always works

## Get Started:
Just add your Cloudflare keys to .env.local and restart server!

## Free Daily Limits:
- Cloudflare: 10,000 images/day
- More than enough for your user base

Ready to go! 🎯