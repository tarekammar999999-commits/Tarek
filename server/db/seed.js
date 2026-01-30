import pool from './config.js';

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Starting database seeding...');
    
    // Seed channels
    const channels = [
      { name: 'OSN Movies First', osn_id: 'osn_movies_first', aliases: ['Movies First', 'OSN Movies First HD'] },
      { name: 'OSN Movies Action', osn_id: 'osn_movies_action', aliases: ['Movies Action', 'Action'] },
      { name: 'OSN Movies Comedy', osn_id: 'osn_movies_comedy', aliases: ['Movies Comedy', 'Comedy'] },
      { name: 'OSN Series First', osn_id: 'osn_series_first', aliases: ['Series First', 'OSN Series First HD'] },
      { name: 'OSN Sports 1', osn_id: 'osn_sports_1', aliases: ['Sports 1', 'OSN Sports 1 HD'] },
      { name: 'OSN Sports 2', osn_id: 'osn_sports_2', aliases: ['Sports 2', 'OSN Sports 2 HD'] },
      { name: 'OSN Living', osn_id: 'osn_living', aliases: ['Living', 'OSN Living HD'] },
      { name: 'OSN News', osn_id: 'osn_news', aliases: ['News', 'OSN News HD'] },
      { name: 'OSN Kids', osn_id: 'osn_kids', aliases: ['Kids', 'OSN Kids HD'] },
    ];
    
    console.log('Inserting channels...');
    for (const channel of channels) {
      await client.query(
        `INSERT INTO channels (name, osn_id, aliases) 
         VALUES ($1, $2, $3) 
         ON CONFLICT (osn_id) DO NOTHING`,
        [channel.name, channel.osn_id, channel.aliases]
      );
    }
    
    // Seed sample programs
    const channelIds = await client.query('SELECT id, name FROM channels');
    
    console.log('Inserting sample programs...');
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const samplePrograms = [
      {
        channel: 'OSN Movies First',
        title: 'The Dark Knight',
        type: 'movie',
        description: 'Batman faces the Joker in this epic superhero thriller.',
        start: new Date(tomorrow.setHours(20, 0, 0, 0)),
        duration: 152 // minutes
      },
      {
        channel: 'OSN Movies Action',
        title: 'Mission Impossible: Fallout',
        type: 'movie',
        description: 'Ethan Hunt and his team race against time after a mission goes wrong.',
        start: new Date(tomorrow.setHours(21, 30, 0, 0)),
        duration: 147
      },
      {
        channel: 'OSN Series First',
        title: 'Breaking Bad',
        type: 'episode',
        description: 'Walter White begins his transformation.',
        season: 1,
        episode: 1,
        start: new Date(tomorrow.setHours(22, 0, 0, 0)),
        duration: 58
      },
      {
        channel: 'OSN Movies Comedy',
        title: 'The Hangover',
        type: 'movie',
        description: 'Three friends wake up after a wild bachelor party with no memory of the previous night.',
        start: new Date(tomorrow.setHours(19, 0, 0, 0)),
        duration: 100
      },
      {
        channel: 'OSN Sports 1',
        title: 'Premier League Live',
        type: 'sport',
        description: 'Live coverage of the Premier League match.',
        start: new Date(tomorrow.setHours(18, 0, 0, 0)),
        duration: 120
      },
    ];
    
    for (const program of samplePrograms) {
      const channel = channelIds.rows.find(c => c.name === program.channel);
      if (!channel) continue;
      
      const endTime = new Date(program.start.getTime() + program.duration * 60000);
      
      const result = await client.query(
        `INSERT INTO programs (channel_id, title, type, description, season, episode, start_time, end_time, date, raw_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING id`,
        [
          channel.id,
          program.title,
          program.type,
          program.description,
          program.season || null,
          program.episode || null,
          program.start,
          endTime,
          program.start.toISOString().split('T')[0],
          JSON.stringify(program)
        ]
      );
      
      // Insert into search table
      await client.query(
        `INSERT INTO program_search (program_id, searchable_title, searchable_description)
         VALUES ($1, $2, $3)`,
        [result.rows[0].id, program.title, program.description]
      );
    }
    
    console.log('✅ Database seeding completed successfully!');
    console.log(`Inserted ${channels.length} channels and ${samplePrograms.length} sample programs`);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
