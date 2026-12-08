import { NextResponse } from "next/server";
import { config, discordGet } from "@/lib/discord";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { guildId } = config();
    const [guild, channels, roles] = await Promise.all([
      discordGet(`/guilds/${guildId}?with_counts=true`),
      discordGet(`/guilds/${guildId}/channels`),
      discordGet(`/guilds/${guildId}/roles`),
    ]);
    return NextResponse.json({
      guild: {
        id: guild.id, name: guild.name, description: guild.description,
        icon: guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : null,
        memberCount: guild.approximate_member_count ?? null,
        presenceCount: guild.approximate_presence_count ?? null
      },
      channels: channels.filter((c: any) => ["GUILD_CATEGORY", 4].includes(c.type) || ["GUILD_TEXT", "GUILD_ANNOUNCEMENT", 0, 5].includes(c.type)),
      roles: roles.filter((r: any) => !r.managed && r.name !== "@everyone").sort((a: any,b: any) => b.position-a.position)
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });
  }
}
