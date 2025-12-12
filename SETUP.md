# CarFix Setup Guide

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure OpenAI API** (Required for AI-powered diagnosis)
   
   a. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   
   b. Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   c. Open `.env` and add your API key:
   ```
   VITE_OPENAI_API_KEY=sk-your-actual-openai-api-key-here
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

## Features

### AI-Powered Diagnosis
When users search for car problems in the search bar, the app will:
1. First check the local problem database for common issues
2. If no match is found, use ChatGPT to analyze the problem and provide:
   - Problem title and severity level
   - Probable causes
   - Step-by-step solution with helpful tips
   - Safety recommendations

### Fallback Mode
Without an API key, the app still works with pre-defined common problems:
- Car won't start
- Engine overheating
- Flat tire
- Battery dead
- Check engine light
- Brakes squeaking

## Security Note

⚠️ **Important**: The current implementation uses `dangerouslyAllowBrowser: true` which exposes your API key in the browser. This is fine for development but **NOT recommended for production**.

For production, you should:
1. Create a backend API endpoint
2. Make API calls from your server
3. Keep the API key secure on the server side

## Troubleshooting

**Issue**: "OpenAI API key not found" warning
- **Solution**: Make sure you've created the `.env` file and added your API key

**Issue**: API calls failing
- **Solution**: Check that your API key is valid and has available credits

**Issue**: Slow responses
- **Solution**: This is normal - ChatGPT API calls can take 2-5 seconds

## Cost Considerations

- Using GPT-3.5-turbo costs approximately $0.002 per diagnosis
- Monitor your usage at [OpenAI Usage Dashboard](https://platform.openai.com/usage)
- Consider setting usage limits in your OpenAI account
