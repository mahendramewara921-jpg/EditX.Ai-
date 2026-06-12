# 🚀 HuggingFace API Setup Guide

## Step 1: Get New API Key
1. Go to: https://huggingface.co/settings/tokens
2. Click "Create new token"
3. Name: EditX-AI-Production
4. Type: **Read** (select this)
5. Copy the token (starts with hf_)

## Step 2: Replace in .env.local
```
HUGGINGFACE_API_KEY=hf_YOUR_NEW_TOKEN_HERE
```

## Step 3: Models Now Used (Free & Working)
✅ **Anime**: Animagine-XL-3.1 (specialized anime model)
✅ **Realistic**: RealVisXL_V4.0 + SD-XL  
✅ **All Styles**: Stable Diffusion XL + v1.5

## Step 4: Test
```bash
npm run dev
# Try: "beautiful anime girl with blue hair"
```

## If Still Not Working:
1. Check billing: https://huggingface.co/settings/billing
2. Add payment method (€5 minimum)
3. Models need compute credits

## Alternative - Use Current Fallback:
The system will use backup images if HF fails.
Your credit system still works perfectly!

## Current Status:
- ✅ Credits system working
- ✅ Ads integrated  
- ✅ Backup system ready
- 🔄 Just need proper HF API key