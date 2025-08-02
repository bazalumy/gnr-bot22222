const { Client, GatewayIntentBits, Partials, EmbedBuilder, PermissionsBitField } = require('discord.js');
const express = require('express');
const app = express();
require('dotenv').config();

const TOKEN = process.env.TOKEN;

const CHANNELS = {
  PROMO: 'promoção',
  DESPROMO: 'rebaixamentos',
  LOG_ENTRADA: 'entradas',
  LOG_SAIDA: 'saidas',
  AJUDA: 'registros',
  REPORTES: 'exonerados',
  ANUNCIOS: 'anuncios',
  PUNICOES: 'advertencia'
};

const hierarchy = [
  'Recruta', 'Guarda', 'Cabo', 'Sargento',
  'Alferes', 'Tenente', 'Capitão',
  'Tenente-Coronel', 'General-Comandante'
];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

client.once('ready', () => {
  console.log(`🤖 Bot ligado como ${client.user.tag}`);
});

client.on('guildMemberAdd', member => {
  const canal = member.guild.channels.cache.find(c => c.name === CHANNELS.LOG_ENTRADA);
  if (canal) canal.send(`📥 ${member.user.tag} entrou no servidor.`);
});

client.on('guildMemberRemove', member => {
  const canal = member.guild.channels.cache.find(c => c.name === CHANNELS.LOG_SAIDA);
  if (canal) canal.send(`📤 ${member.user.tag} saiu do servidor.`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  const args = message.content.trim().split(/ +/g);
  const comando = args.shift().toLowerCase();
  const membro = message.mentions.members.first();
  const getChannel = (name) => message.guild.channels.cache.find(c => c.name === name);

  if (comando === '!promover') {
    if (!membro) return message.reply('❗ Menciona um utilizador.');
    const idx = hierarchy.findIndex(r => membro.roles.cache.some(role => role.name.toLowerCase() === r.toLowerCase()));
    if (idx === -1 || idx === hierarchy.length - 1) return message.reply('⚠️ Cargo inválido ou já está no topo.');
    const oldRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === hierarchy[idx].toLowerCase());
    const newRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === hierarchy[idx + 1].toLowerCase());
    await membro.roles.remove(oldRole).catch(() => {});
    await membro.roles.add(newRole).catch(() => {});
    const embed = new EmbedBuilder().setTitle('🆙 Promoção').setDescription(`${membro} passou de **${oldRole.name}** para **${newRole.name}**!`).setColor('Green').setTimestamp();
    getChannel(CHANNELS.PROMO)?.send({ embeds: [embed] });
    message.reply(`✅ ${membro} promovido.`);
  }

  if (comando === '!despromover') {
    if (!membro) return message.reply('❗ Menciona um utilizador.');
    const idx = hierarchy.findIndex(r => membro.roles.cache.some(role => role.name.toLowerCase() === r.toLowerCase()));
    if (idx <= 0) return message.reply('⚠️ Cargo inválido ou já está no nível mais baixo.');
    const oldRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === hierarchy[idx].toLowerCase());
    const newRole = message.guild.roles.cache.find(r => r.name.toLowerCase() === hierarchy[idx - 1].toLowerCase());
    await membro.roles.remove(oldRole).catch(() => {});
    await membro.roles.add(newRole).catch(() => {});
    const embed = new EmbedBuilder().setTitle('📉 Despromoção').setDescription(`${membro} passou de **${oldRole.name}** para **${newRole.name}**.`).setColor('Red').setTimestamp();
    getChannel(CHANNELS.DESPROMO)?.send({ embeds: [embed] });
    message.reply(`✅ ${membro} despromovido.`);
  }

  if (comando === '!ajuda') {
    const embed = new EmbedBuilder()
      .setTitle('📋 Comandos Disponíveis')
      .setDescription(`
**!promover @user** - Promove um membro
**!despromover @user** - Despromove um membro
**!ajuda** - Mostra este menu
      `)
      .setColor('Blue')
      .setFooter({ text: 'GNR BOT | BVB' });
    getChannel(CHANNELS.AJUDA)?.send({ embeds: [embed] }) || message.channel.send({ embeds: [embed] });
  }
});

client.login(TOKEN);

app.get('/', (req, res) => res.send('Bot GNR BVB ativo.'));
app.listen(3000, () => console.log('🌐 Servidor HTTP iniciado.'));