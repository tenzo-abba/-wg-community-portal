const API = "https://discord.com/api/v10";

export function config() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;
  if (!token || !guildId) throw new Error("Missing DISCORD_BOT_TOKEN or DISCORD_GUILD_ID.");
  return { token, guildId };
}

export async function discordGet(path: string) {
  const { token } = config();
  const response = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Discord API ${response.status}: ${detail.slice(0, 240)}`);
  }
  return response.json();
}

export function publicChannelIds() {
  return (process.env.PUBLIC_CHANNEL_IDS || "")
    .split(",").map(x => x.trim()).filter(Boolean);
}
