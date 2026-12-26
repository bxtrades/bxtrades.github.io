# BXTrades Discord commands

`/start`, `/explain`, `/prop`, `/size`, `/news`, `/bullrun` and `/league`, answered by a Supabase Edge Function (slug `discord`) on the candle-clash project. (The old `/clash` command still works and shows Bull Run too, until it's re-registered as `/bullrun`.)
Endpoint: https://slodbtbaxiibgvtggasj.supabase.co/functions/v1/discord (JWT check off; it checks Discord's signature instead).

## One-time setup (needs Boris's own Discord application)
1. discord.com/developers/applications → New Application → name it (e.g. "BX Bot").
2. General Information: copy the **Application ID** and **Public Key**. Paste into Interactions Endpoint URL:
   `https://slodbtbaxiibgvtggasj.supabase.co/functions/v1/discord`, then Save. Discord checks the address straight away.
   (Before saving, the DISCORD_PUBLIC_KEY secret in Supabase must be this app's public key, or Discord's check fails.)
3. Installation (or OAuth2 → URL Generator): scopes `bot` + `applications.commands`, open the link, add it to BX Trading Floor.
4. Register the commands in commands.json for the server (guild 1565385965348847718), e.g. via Composio with the app connected,
   or `PUT /applications/{app_id}/guilds/{guild_id}/commands` with the bot token.

The bot token is never stored in this repo or in the function. The function only needs the public key.
