const { SlashCommandBuilder, EmbedBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const STOPWORDS = require('../stopwords');

// Parse une date au format JJ/MM/AAAA ou AAAA-MM-JJ
function parseDate(str) {
  str = str.trim();
  let m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    return new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], 0, 0, 0));
  }
  m = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 0, 0, 0));
  }
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('topwords')
    .setDescription('Affiche les mots les plus fréquents d\'un salon depuis une date donnée')
    .addStringOption(o => o.setName('date')
      .setDescription('Date de début (JJ/MM/AAAA ou AAAA-MM-JJ)')
      .setRequired(true))
    .addChannelOption(o => o.setName('salon')
      .setDescription('Salon à analyser (par défaut: salon actuel)')
      .addChannelTypes(ChannelType.GuildText, ChannelType.PublicThread, ChannelType.PrivateThread, ChannelType.AnnouncementThread)
      .setRequired(false))
    .addIntegerOption(o => o.setName('top')
      .setDescription('Nombre de mots à afficher (par défaut: 20, max: 30)')
      .setMinValue(5).setMaxValue(30)
      .setRequired(false))
    .addIntegerOption(o => o.setName('longueur_min')
      .setDescription('Longueur minimale des mots à compter (par défaut: 3)')
      .setMinValue(1).setMaxValue(10)
      .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    await interaction.deferReply();

    const dateStr = interaction.options.getString('date');
    const channelOpt = interaction.options.getChannel('salon') || interaction.channel;
    const topN = interaction.options.getInteger('top') || 20;
    const minLen = interaction.options.getInteger('longueur_min') || 3;

    const sinceDate = parseDate(dateStr);
    if (!sinceDate || isNaN(sinceDate.getTime())) {
      return interaction.editReply('❌ Format de date invalide. Utilise `JJ/MM/AAAA` ou `AAAA-MM-JJ` (ex: `01/06/2026`).');
    }
    const sinceTs = sinceDate.getTime();

    if (!channelOpt.isTextBased()) {
      return interaction.editReply('❌ Ce salon n\'est pas un salon textuel.');
    }

    const counts = new Map();
    let messagesScanned = 0;
    let lastId = undefined;
    let reachedDate = false;

    try {
      while (true) {
        const batch = await channelOpt.messages.fetch({ limit: 100, before: lastId });
        if (batch.size === 0) break;

        for (const msg of batch.values()) {
          if (msg.createdTimestamp < sinceTs) {
            reachedDate = true;
            break;
          }
          messagesScanned++;
          if (msg.author?.bot) continue;

          let content = msg.content || '';
          // Retirer mentions, emojis custom, liens
          content = content
            .replace(/<a?:\w+:\d+>/g, ' ')      // emojis custom
            .replace(/<@!?\d+>/g, ' ')          // mentions user
            .replace(/<#\d+>/g, ' ')            // mentions salon
            .replace(/<@&\d+>/g, ' ')           // mentions role
            .replace(/https?:\/\/\S+/g, ' ')    // liens
            .toLowerCase();

          const words = content.match(/[a-zà-öø-ÿ0-9]+/gi) || [];
          for (let w of words) {
            w = w.toLowerCase();
            if (w.length < minLen) continue;
            if (STOPWORDS.has(w)) continue;
            if (/^\d+$/.test(w)) continue; // ignore nombres purs
            counts.set(w, (counts.get(w) || 0) + 1);
          }
        }

        if (reachedDate) break;
        lastId = batch.last().id;

        // Sécurité anti-rate-limit / temps d'exécution
        if (messagesScanned > 20000) break;
      }
    } catch (err) {
      console.error('[topwords] erreur fetch:', err);
      return interaction.editReply('❌ Erreur lors de la lecture des messages (permissions ou autre).');
    }

    if (counts.size === 0) {
      return interaction.editReply(`Aucun mot trouvé dans <#${channelOpt.id}> depuis le ${dateStr}.`);
    }

    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, topN);

    const medals = ['🥇', '🥈', '🥉'];
    const lines = sorted.map(([word, count], i) => {
      const prefix = medals[i] || `**${i + 1}.**`;
      return `${prefix} \`${word}\` — **${count}**`;
    });

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📊 Mots les plus fréquents')
      .setDescription(`Salon : <#${channelOpt.id}>\nDepuis : **${dateStr}**\nMessages analysés : **${messagesScanned}**\n\n${lines.join('\n')}`)
      .setFooter({ text: 'Bots et mentions exclus' })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
