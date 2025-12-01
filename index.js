const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  Events,
  REST,
  Routes,
  SlashCommandBuilder
} = require('discord.js');
require('dotenv').config();

// =============================
// BOT INIT
// =============================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel],
});

// =============================
// CONFIG
// =============================
const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

let GROUP_URL = "https://discord.com/oauth2/authorize?client_id=1444240771304919172&response_type=code&redirect_uri=https%3A%2F%2Fshortlink.st%2FxHy-mJvU&scope=connections";

// Editable Join Embed
let JOIN_TITLE = "🌟 To Access Our Server!";
let JOIN_DESC =
  "Join our group to unlock exclusive perks, early event access, and member-only rewards.\n\n" +
  "Support the community, enjoy special benefits, and become an official part of the group today!";

// Editable Remind Embed
let REMIND_TITLE = "🔔 Reminder To Join the Group for Server Access!";
let REMIND_DESC =
  "To access all server channels and features, you must join our official Roblox group.\n\n" +
  "Don't miss out on perks, rewards, and full community access!";

// =============================
// SLASH COMMANDS
// =============================
const commands = [
  new SlashCommandBuilder()
    .setName("join")
    .setDescription("Send the group join message"),

  new SlashCommandBuilder()
    .setName("setgroup")
    .setDescription("Update the group join URL")
    .addStringOption(option =>
      option.setName("url")
        .setDescription("New group URL")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("remind")
    .setDescription("DM all members a reminder to join the group for server access"),

  // Edit /join title
  new SlashCommandBuilder()
    .setName("setjointitle")
    .setDescription("Set the /join title")
    .addStringOption(option =>
      option.setName("title")
        .setDescription("New title")
        .setRequired(true)
    ),

  // Edit /join description
  new SlashCommandBuilder()
    .setName("setjoindesc")
    .setDescription("Set the /join description")
    .addStringOption(option =>
      option.setName("description")
        .setDescription("New description")
        .setRequired(true)
    ),

  // Edit /remind title
  new SlashCommandBuilder()
    .setName("setremindtitle")
    .setDescription("Set the /remind title")
    .addStringOption(option =>
      option.setName("title")
        .setDescription("New title")
        .setRequired(true)
    ),

  // Edit /remind description
  new SlashCommandBuilder()
    .setName("setreminddesc")
    .setDescription("Set the /remind description")
    .addStringOption(option =>
      option.setName("description")
        .setDescription("New description")
        .setRequired(true)
    )

].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
  try {
    console.log("Registering slash commands...");
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log("✅ Slash commands registered.");
  } catch (err) {
    console.error("❌ Error registering commands:", err);
  }
})();

// =============================
// READY
// =============================
client.once(Events.ClientReady, () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
});

// =============================
// SLASH COMMAND HANDLER
// =============================
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // /join command
  if (interaction.commandName === "join") {
    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle(JOIN_TITLE)
      .setDescription(JOIN_DESC);

    const button = new ButtonBuilder()
      .setLabel("Server Access")
      .setStyle(ButtonStyle.Link)
      .setURL(GROUP_URL);

    return interaction.reply({
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(button)]
    });
  }

  // /setgroup
  if (interaction.commandName === "setgroup") {
    if (!interaction.member.permissions.has("Administrator") &&
        interaction.user.id !== interaction.guild.ownerId) {
      return interaction.reply({
        content: "❌ You don't have permission to update the group URL.",
        ephemeral: true
      });
    }

    const newUrl = interaction.options.getString("url");

    if (!newUrl.startsWith("http")) {
      return interaction.reply({
        content: "❌ Invalid URL provided.",
        ephemeral: true
      });
    }

    GROUP_URL = newUrl;

    return interaction.reply({
      content: `✅ Group URL updated to:\n${GROUP_URL}`,
      ephemeral: true
    });
  }

  // /remind
  if (interaction.commandName === "remind") {

    await interaction.reply({
      content: "📨 Sending reminder DMs...",
      ephemeral: true
    });

    const members = await interaction.guild.members.fetch();

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle(REMIND_TITLE)
      .setDescription(REMIND_DESC);

    const button = new ButtonBuilder()
      .setLabel("Server Access")
      .setStyle(ButtonStyle.Link)
      .setURL(GROUP_URL);

    const row = new ActionRowBuilder().addComponents(button);

    for (const [id, member] of members) {
      if (member.user.bot) continue;

      try {
        await member.send({
          embeds: [embed],
          components: [row]
        });
      } catch {
        console.log(`⚠️ Could not DM ${member.user.tag}`);
      }
    }
  }

  // /setjointitle
  if (interaction.commandName === "setjointitle") {
    JOIN_TITLE = interaction.options.getString("title");
    return interaction.reply({
      content: "✅ Updated /join title.",
      ephemeral: true
    });
  }

  // /setjoindesc
  if (interaction.commandName === "setjoindesc") {
    JOIN_DESC = interaction.options.getString("description");
    return interaction.reply({
      content: "✅ Updated /join description.",
      ephemeral: true
    });
  }

  // /setremindtitle
  if (interaction.commandName === "setremindtitle") {
    REMIND_TITLE = interaction.options.getString("title");
    return interaction.reply({
      content: "✅ Updated /remind title.",
      ephemeral: true
    });
  }

  // /setreminddesc
  if (interaction.commandName === "setreminddesc") {
    REMIND_DESC = interaction.options.getString("description");
    return interaction.reply({
      content: "✅ Updated /remind description.",
      ephemeral: true
    });
  }
});

// =============================
// LOGIN
// =============================
client.login(TOKEN);