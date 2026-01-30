import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import * as cheerio from 'cheerio';
import { query } from '../db/config.js';

class EPGFetcher {
  constructor() {
    this.sources = [
      process.env.EPG_SOURCE_PRIMARY,
      process.env.EPG_SOURCE_FALLBACK,
    ].filter(Boolean);
    
    this.lastUpdate = null;
  }

  async fetchFromXMLTV(url) {
    try {
      console.log(`Fetching XMLTV data from: ${url}`);
      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; OSN-EPG-Fetcher/1.0)'
        }
      });
      
      const xmlData = await parseStringPromise(response.data);
      return this.parseXMLTV(xmlData);
    } catch (error) {
      console.error(`Failed to fetch from ${url}:`, error.message);
      throw error;
    }
  }

  parseXMLTV(xmlData) {
    const programs = [];
    
    if (!xmlData.tv || !xmlData.tv.programme) {
      return programs;
    }

    for (const prog of xmlData.tv.programme) {
      try {
        const channelId = prog.$.channel;
        const title = prog.title?.[0]?._ || prog.title?.[0] || '';
        const description = prog.desc?.[0]?._ || prog.desc?.[0] || '';
        const category = prog.category?.[0]?._ || prog.category?.[0] || '';
        
        const startStr = prog.$.start;
        const stopStr = prog.$.stop;
        
        const startTime = this.parseXMLTVTime(startStr);
        const endTime = this.parseXMLTVTime(stopStr);
        
        if (!startTime || !endTime) continue;

        const episodeInfo = this.extractEpisodeInfo(prog, title);
        const programType = this.determineProgramType(category, episodeInfo);

        programs.push({
          channelId,
          title: episodeInfo.cleanTitle || title,
          type: programType,
          description,
          season: episodeInfo.season,
          episode: episodeInfo.episode,
          startTime,
          endTime,
          date: startTime.toISOString().split('T')[0],
          rawData: prog
        });
      } catch (error) {
        console.error('Error parsing program:', error);
      }
    }

    return programs;
  }

  parseXMLTVTime(timeStr) {
    if (!timeStr) return null;
    
    // XMLTV format: YYYYMMDDHHmmss +TZOFFSET
    const match = timeStr.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
    if (!match) return null;

    const [, year, month, day, hour, minute, second] = match;
    return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`);
  }

  extractEpisodeInfo(prog, title) {
    const result = {
      season: null,
      episode: null,
      cleanTitle: title
    };

    // Check for episode-num in XMLTV
    if (prog['episode-num']) {
      for (const epNum of prog['episode-num']) {
        if (epNum.$ && epNum.$.system === 'onscreen') {
          const match = epNum._.match(/S(\d+)E(\d+)/i);
          if (match) {
            result.season = parseInt(match[1]);
            result.episode = parseInt(match[2]);
          }
        }
      }
    }

    // Extract from title
    const patterns = [
      /S(\d{1,2})E(\d{1,2})/i,
      /Season\s+(\d{1,2})\s+Episode\s+(\d{1,2})/i,
      /(\d{1,2})x(\d{1,2})/,
    ];

    for (const pattern of patterns) {
      const match = title.match(pattern);
      if (match) {
        result.season = result.season || parseInt(match[1]);
        result.episode = result.episode || parseInt(match[2]);
        result.cleanTitle = title.replace(pattern, '').trim();
        break;
      }
    }

    return result;
  }

  determineProgramType(category, episodeInfo) {
    const categoryLower = category.toLowerCase();
    
    if (categoryLower.includes('movie') || categoryLower.includes('film')) {
      return 'movie';
    }
    if (episodeInfo.season || episodeInfo.episode || 
        categoryLower.includes('series') || categoryLower.includes('episode')) {
      return 'episode';
    }
    if (categoryLower.includes('sport')) {
      return 'sport';
    }
    if (categoryLower.includes('news')) {
      return 'news';
    }
    if (categoryLower.includes('documentary')) {
      return 'documentary';
    }
    
    return 'show';
  }

  async generateMockData() {
    console.log('Generating mock EPG data for demonstration...');
    
    const programs = [];
    const now = new Date();
    
    const channels = await query('SELECT id, osn_id FROM channels WHERE active = true');
    
    const movieTitles = [
      'The Shawshank Redemption',
      'Inception',
      'The Matrix',
      'Interstellar',
      'The Godfather',
      'Pulp Fiction',
      'The Dark Knight Rises',
      'Forrest Gump',
      'Fight Club',
      'Goodfellas'
    ];

    const seriesTitles = [
      'Game of Thrones',
      'Breaking Bad',
      'The Crown',
      'Stranger Things',
      'The Mandalorian',
      'Westworld',
      'House of Cards',
      'The Witcher',
      'Succession',
      'Better Call Saul'
    ];

    const sportEvents = [
      'Premier League Live',
      'NBA Finals',
      'UEFA Champions League',
      'Formula 1 Grand Prix',
      'Tennis Masters'
    ];

    for (const channel of channels.rows) {
      for (let day = 0; day < 7; day++) {
        const date = new Date(now);
        date.setDate(date.getDate() + day);
        date.setHours(6, 0, 0, 0);

        let currentTime = new Date(date);
        
        while (currentTime.getHours() < 24) {
          let title, type, duration, description, season, episode;

          if (channel.osn_id.includes('sport')) {
            title = sportEvents[Math.floor(Math.random() * sportEvents.length)];
            type = 'sport';
            duration = 120 + Math.floor(Math.random() * 60);
            description = `Live coverage of ${title}`;
          } else if (channel.osn_id.includes('series')) {
            title = seriesTitles[Math.floor(Math.random() * seriesTitles.length)];
            type = 'episode';
            duration = 45 + Math.floor(Math.random() * 30);
            season = Math.floor(Math.random() * 5) + 1;
            episode = Math.floor(Math.random() * 12) + 1;
            description = `${title} - Season ${season}, Episode ${episode}`;
          } else {
            title = movieTitles[Math.floor(Math.random() * movieTitles.length)];
            type = 'movie';
            duration = 90 + Math.floor(Math.random() * 60);
            description = `${title} - An epic cinematic experience`;
          }

          const startTime = new Date(currentTime);
          const endTime = new Date(currentTime.getTime() + duration * 60000);

          programs.push({
            channelId: channel.id,
            title,
            type,
            description,
            season,
            episode,
            startTime,
            endTime,
            date: startTime.toISOString().split('T')[0],
            rawData: { mock: true }
          });

          currentTime = endTime;
        }
      }
    }

    return programs;
  }

  async fetchAndParse() {
    let programs = [];
    
    // Try to fetch from configured sources
    for (const source of this.sources) {
      if (!source) continue;
      
      try {
        programs = await this.fetchFromXMLTV(source);
        console.log(`Successfully fetched ${programs.length} programs from ${source}`);
        break;
      } catch (error) {
        console.error(`Failed to fetch from ${source}:`, error.message);
        continue;
      }
    }

    // Fallback to mock data if no sources worked
    if (programs.length === 0) {
      console.log('No EPG sources available, generating mock data...');
      programs = await this.generateMockData();
    }

    return programs;
  }

  async savePrograms(programs) {
    const client = await query('SELECT 1');
    let savedCount = 0;

    console.log(`Saving ${programs.length} programs to database...`);

    for (const program of programs) {
      try {
        // Find or create channel
        let channelId = program.channelId;
        
        if (typeof channelId === 'string') {
          const channelResult = await query(
            'SELECT id FROM channels WHERE osn_id = $1',
            [channelId]
          );
          
          if (channelResult.rows.length === 0) {
            const insertResult = await query(
              'INSERT INTO channels (name, osn_id) VALUES ($1, $2) RETURNING id',
              [channelId, channelId]
            );
            channelId = insertResult.rows[0].id;
          } else {
            channelId = channelResult.rows[0].id;
          }
        }

        // Insert program
        const result = await query(
          `INSERT INTO programs (channel_id, title, type, description, season, episode, start_time, end_time, date, raw_data)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT DO NOTHING
           RETURNING id`,
          [
            channelId,
            program.title,
            program.type,
            program.description,
            program.season,
            program.episode,
            program.startTime,
            program.endTime,
            program.date,
            JSON.stringify(program.rawData)
          ]
        );

        if (result.rows.length > 0) {
          // Insert into search table
          await query(
            `INSERT INTO program_search (program_id, searchable_title, searchable_description)
             VALUES ($1, $2, $3)
             ON CONFLICT (program_id) DO UPDATE
             SET searchable_title = $2, searchable_description = $3`,
            [result.rows[0].id, program.title, program.description]
          );
          savedCount++;
        }
      } catch (error) {
        console.error('Error saving program:', error.message);
      }
    }

    this.lastUpdate = new Date();
    console.log(`✅ Saved ${savedCount} programs to database`);
    
    return { saved: savedCount, total: programs.length };
  }

  async updateEPG() {
    try {
      console.log('Starting EPG update...');
      const programs = await this.fetchAndParse();
      const result = await this.savePrograms(programs);
      console.log('EPG update completed:', result);
      return result;
    } catch (error) {
      console.error('EPG update failed:', error);
      throw error;
    }
  }

  getLastUpdate() {
    return this.lastUpdate;
  }
}

export default new EPGFetcher();
