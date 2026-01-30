#!/usr/bin/env node

// Quick setup test to verify all files are in place

import fs from 'fs';
import path from 'path';

const requiredFiles = [
  'package.json',
  'vite.config.js',
  'index.html',
  '.env.example',
  'README.md',
  'server/index.js',
  'server/db/config.js',
  'server/db/schema.sql',
  'server/db/migrate.js',
  'server/db/seed.js',
  'server/epg/fetcher.js',
  'server/routes/schedule.js',
  'server/routes/search.js',
  'server/routes/programs.js',
  'server/routes/channels.js',
  'src/main.jsx',
  'src/App.jsx',
  'src/api.js',
  'src/components/Header.jsx',
  'src/components/SearchBar.jsx',
  'src/components/Filters.jsx',
  'src/components/Results.jsx',
  'src/components/ProgramCard.jsx',
  'src/components/ProgramModal.jsx',
];

console.log('🔍 Checking required files...\n');

let allPresent = true;

for (const file of requiredFiles) {
  const exists = fs.existsSync(file);
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${file}`);
  if (!exists) allPresent = false;
}

console.log('\n' + '='.repeat(50));

if (allPresent) {
  console.log('✅ All required files are present!');
  console.log('\n📋 Next steps:');
  console.log('1. Setup database: npm run db:migrate');
  console.log('2. Add sample data: npm run db:seed');
  console.log('3. Start application: npm run dev');
  process.exit(0);
} else {
  console.log('❌ Some files are missing!');
  console.log('Please check the setup.');
  process.exit(1);
}
