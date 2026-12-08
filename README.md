# WORST GENERATION — Community Portal v1.0

A mobile-first glassmorphism Discord community dashboard built with Next.js. It reads server data through a private Discord bot token on server-side API routes.

## Included in v1.0
- Server name, description, member and presence counts
- Text and announcement channel directory with categories
- Role hierarchy
- Member directory (first 1,000 members returned by Discord)
- Recent messages and attachments for explicitly approved public channels
- Responsive dark purple glassmorphism UI

## 1. Create the Discord application and bot
1. Open https://discord.com/developers/applications
2. Create a New Application named `WG Community Portal`.
3. Open **Bot** and choose **Reset Token** / **Copy Token**. Keep it private.
4. Under **Privileged Gateway Intents**, enable **Server Members Intent**.
5. Enable **Message Content Intent** only if the portal is intended to display message text. Be deliberate: do not publish staff, ticket, private, or sensitive conversations.
6. Save changes.

## 2. Invite the bot to Worst Generation
In Developer Portal > OAuth2 > URL Generator:
- Scopes: `bot`
- Bot permissions: `View Channels`, `Read Message History`
Generate the URL and open it while signed into an account allowed to add bots to WG.
Do not grant Administrator permission.

For member directory, Discord's Server Members Intent must be enabled and approved/available for the application. The bot must be a member of the server.

## 3. Get IDs
In Discord User Settings > Advanced, enable Developer Mode. Copy:
- Worst Generation server ID
- IDs of only the channels you explicitly want displayed publicly

Never put private channels in the public allowlist.

## 4. Configure locally
1. Install Node.js 20.9+ on a computer or use a compatible online development environment.
2. Extract this project.
3. Copy `.env.example` to `.env.local`.
4. Fill `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, and `PUBLIC_CHANNEL_IDS`.
5. Run:

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 5. Deploy to Vercel
1. Push the project to a **private GitHub repository**.
2. Import that repository at https://vercel.com/new
3. Add these Environment Variables in Vercel Project Settings:
   - `DISCORD_BOT_TOKEN`
   - `DISCORD_GUILD_ID`
   - `PUBLIC_CHANNEL_IDS`
   - `NEXT_PUBLIC_PORTAL_NAME` (optional)
4. Deploy.

Never commit `.env.local` or expose the bot token in browser JavaScript, screenshots, public repositories, or chat.

## Notes / current limitations
- The member endpoint returns up to 1,000 members. Large servers need pagination and caching.
- Discord presence counts are approximate.
- Channel messages are returned only when the channel ID is in `PUBLIC_CHANNEL_IDS` and the bot can read it.
- This first version fetches data when the page/API is requested; it is not a persistent Gateway live-sync system. A later version can add a separate always-on Discord.js worker + Supabase cache for faster updates and larger servers.
- The website should clearly identify that messages/media are being displayed publicly. Obtain community/admin approval and exclude private spaces.
