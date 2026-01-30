# API Examples

This file contains practical examples of using the OSN EPG API.

## Base URL

```
http://localhost:3000/api
```

## Authentication

Currently, the API does not require authentication. For production deployments, consider adding API keys or OAuth.

## Example Requests

### 1. Search for Programs

#### Basic Search
```bash
curl "http://localhost:3000/api/search?q=batman"
```

#### Search with Filters
```bash
# Search for movies only
curl "http://localhost:3000/api/search?q=batman&type=movie"

# Search on specific channel
curl "http://localhost:3000/api/search?q=batman&channel=osn_movies_first"

# Search with date range
curl "http://localhost:3000/api/search?q=batman&from=2024-01-15&to=2024-01-20"

# Combine all filters
curl "http://localhost:3000/api/search?q=batman&type=movie&channel=osn_movies_first&from=2024-01-15&to=2024-01-20"
```

#### Pagination
```bash
# Get first 10 results
curl "http://localhost:3000/api/search?q=batman&limit=10&offset=0"

# Get next 10 results
curl "http://localhost:3000/api/search?q=batman&limit=10&offset=10"
```

### 2. Autocomplete

```bash
# Get suggestions for "bat"
curl "http://localhost:3000/api/search/autocomplete?q=bat"
```

Response:
```json
{
  "success": true,
  "data": [
    "Batman",
    "Batman Begins",
    "The Dark Knight",
    "Battle of the Bastards"
  ]
}
```

### 3. Get Program Details

```bash
# Get program by ID
curl "http://localhost:3000/api/programs/1"
```

Response:
```json
{
  "success": true,
  "data": {
    "program": {
      "id": 1,
      "title": "The Dark Knight",
      "type": "movie",
      "description": "Batman faces the Joker...",
      "channel_name": "OSN Movies First",
      "start_time": "2024-01-15T20:00:00Z",
      "end_time": "2024-01-15T22:32:00Z"
    },
    "showtimes": [
      {
        "id": 1,
        "channel_name": "OSN Movies First",
        "start_time": "2024-01-15T20:00:00Z",
        "end_time": "2024-01-15T22:32:00Z"
      },
      {
        "id": 5,
        "channel_name": "OSN Movies Action",
        "start_time": "2024-01-16T22:00:00Z",
        "end_time": "2024-01-17T00:32:00Z"
      }
    ]
  }
}
```

### 4. List All Channels

```bash
curl "http://localhost:3000/api/channels"
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "OSN Movies First",
      "osn_id": "osn_movies_first",
      "aliases": ["Movies First", "OSN Movies First HD"],
      "active": true,
      "program_count": 150
    }
  ]
}
```

### 5. Get Channel Schedule

```bash
# Get today's schedule for a channel
curl "http://localhost:3000/api/schedule/osn_movies_first"

# Get schedule for specific date
curl "http://localhost:3000/api/schedule/osn_movies_first?date=2024-01-15"
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Morning Movie",
      "start_time": "2024-01-15T08:00:00Z",
      "end_time": "2024-01-15T10:00:00Z",
      "channel_name": "OSN Movies First"
    },
    {
      "id": 2,
      "title": "Afternoon Movie",
      "start_time": "2024-01-15T14:00:00Z",
      "end_time": "2024-01-15T16:30:00Z",
      "channel_name": "OSN Movies First"
    }
  ]
}
```

### 6. Trigger EPG Update

```bash
curl -X POST "http://localhost:3000/api/schedule/fetch"
```

Response:
```json
{
  "success": true,
  "message": "EPG update completed",
  "data": {
    "saved": 150,
    "total": 150
  },
  "lastUpdate": "2024-01-15T10:30:00Z"
}
```

### 7. Get Update Status

```bash
curl "http://localhost:3000/api/schedule/status"
```

Response:
```json
{
  "success": true,
  "lastUpdate": "2024-01-15T10:30:00Z",
  "upcomingPrograms": 450
}
```

## JavaScript/Node.js Examples

### Using fetch

```javascript
// Search for programs
async function searchPrograms(query) {
  const response = await fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(query)}`);
  const data = await response.json();
  return data.data;
}

// Get program details
async function getProgramDetails(id) {
  const response = await fetch(`http://localhost:3000/api/programs/${id}`);
  const data = await response.json();
  return data.data;
}

// Trigger EPG update
async function updateEPG() {
  const response = await fetch('http://localhost:3000/api/schedule/fetch', {
    method: 'POST'
  });
  const data = await response.json();
  return data;
}
```

### Using axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
});

// Search for programs
const searchPrograms = async (query) => {
  const { data } = await api.get('/search', {
    params: { q: query }
  });
  return data.data;
};

// Get channels
const getChannels = async () => {
  const { data } = await api.get('/channels');
  return data.data;
};

// Get schedule
const getSchedule = async (channel, date) => {
  const { data } = await api.get(`/schedule/${channel}`, {
    params: { date }
  });
  return data.data;
};
```

## Python Examples

```python
import requests

BASE_URL = 'http://localhost:3000/api'

# Search for programs
def search_programs(query, **filters):
    params = {'q': query, **filters}
    response = requests.get(f'{BASE_URL}/search', params=params)
    return response.json()['data']

# Get channels
def get_channels():
    response = requests.get(f'{BASE_URL}/channels')
    return response.json()['data']

# Get schedule
def get_schedule(channel, date=None):
    params = {'date': date} if date else {}
    response = requests.get(f'{BASE_URL}/schedule/{channel}', params=params)
    return response.json()['data']

# Trigger EPG update
def update_epg():
    response = requests.post(f'{BASE_URL}/schedule/fetch')
    return response.json()
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (dev mode only)"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (missing or invalid parameters)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

## Rate Limiting

Currently, there is no rate limiting. For production deployments, consider implementing rate limiting to prevent abuse.

## CORS

CORS is enabled for all origins in development. For production, configure specific allowed origins in `server/index.js`.
