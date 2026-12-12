require('dotenv').config();
const settings = {
  packname: 'Knight Bot',
  author: '‎',
  botName: "Knight Bot",
  botOwner: 'Professor', // Your name
  ownerNumber: (process.env.OWNER_NUMBER || '').replace(/\D/g, ''), // Set OWNER_NUMBER in your .env file
  giphyApiKey: 'qnl7ssQChTdPjsKta2Ax2LMaGXz303tq',
  commandMode: "public",
  maxStoreMessages: 20, 
  storeWriteInterval: 10000,
  description: "This is a bot for managing group commands and automating tasks.",
  version: "3.0.7",
  updateZipUrl: "https://github.com/Json-mwanga/Knightbot-MD-new/archive/refs/heads/main.zip",
};

module.exports = settings;
