# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/ba524b17-bd0b-4d99-90b0-f6b0e52b0c4a

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/ba524b17-bd0b-4d99-90b0-f6b0e52b0c4a) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Set up your OpenAI API key
# Copy the example environment file
cp .env.example .env

# Edit .env and add your OpenAI API key:
# VITE_OPENAI_API_KEY=your_actual_api_key_here

# Step 5: Start the development server with auto-reloading and an instant preview.
npm run dev
```

## OpenAI API Setup

This project uses ChatGPT to provide intelligent car problem diagnosis. To enable this feature:

1. Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Copy `.env.example` to `.env`
3. Add your API key to the `.env` file:
   ```
   VITE_OPENAI_API_KEY=sk-your-actual-key-here
   ```

**Note**: The app will still work without an API key, but will only use the pre-defined problem database. With the API key, users can get AI-powered diagnosis for any car problem they describe.

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/ba524b17-bd0b-4d99-90b0-f6b0e52b0c4a) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
