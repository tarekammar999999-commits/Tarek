const API_BASE = '/api';

export async function searchPrograms(params) {
  const queryParams = new URLSearchParams();
  
  Object.keys(params).forEach(key => {
    if (params[key]) {
      queryParams.append(key, params[key]);
    }
  });

  const response = await fetch(`${API_BASE}/search?${queryParams.toString()}`);
  const result = await response.json();
  
  if (!result.success) {
    throw new Error(result.message || 'Search failed');
  }
  
  return result.data;
}

export async function getChannels() {
  const response = await fetch(`${API_BASE}/channels`);
  const result = await response.json();
  
  if (!result.success) {
    throw new Error(result.message || 'Failed to fetch channels');
  }
  
  return result.data;
}

export async function getProgram(id) {
  const response = await fetch(`${API_BASE}/programs/${id}`);
  const result = await response.json();
  
  if (!result.success) {
    throw new Error(result.message || 'Failed to fetch program');
  }
  
  return result.data;
}

export async function getSchedule(channel, date) {
  const params = new URLSearchParams();
  if (date) params.append('date', date);
  
  const response = await fetch(`${API_BASE}/schedule/${channel}?${params.toString()}`);
  const result = await response.json();
  
  if (!result.success) {
    throw new Error(result.message || 'Failed to fetch schedule');
  }
  
  return result.data;
}

export async function triggerEPGUpdate() {
  const response = await fetch(`${API_BASE}/schedule/fetch`, {
    method: 'POST',
  });
  const result = await response.json();
  
  if (!result.success) {
    throw new Error(result.message || 'Failed to update EPG');
  }
  
  return result.data;
}
