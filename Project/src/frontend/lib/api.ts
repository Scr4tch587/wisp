import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getApiBaseUrl = () => {
  return process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
};

export const API_BASE_URL = getApiBaseUrl();
console.log('API Base URL:', API_BASE_URL);
console.log('Expo Config Host URI:', Constants.expoConfig?.hostUri);

export type WispParsedVersion = {
  id: string;
  wisp_id: string;
  idx: number;
  title: string;
  description: string | null;
  priority: 'low' | 'medium' | 'high';
  deadline: string | null;
  category: string | null;
  confidence: number | null;
  created_at: string;
};

export type Wisp = {
  id: string;
  user_id: string;
  transcript: string | null;
  status: 'pending' | 'in_progress' | 'done';
  selected_parsed_version_id: string | null;
  audio_url: string | null;
  notion_page_id: string | null;
  parsed_versions: WispParsedVersion[];
  created_at: string;
  updated_at: string;
};

export async function fetchWisps(token: string): Promise<Wisp[]> {
  console.log(`Attempting to fetch wisps from: ${API_BASE_URL}/wisps/`);
  try {
    // Test connectivity to external secure site
    try {
      const testResp = await fetch('https://www.google.com', { method: 'HEAD' });
      console.log('Connectivity test (Google):', testResp.status);
    } catch (e) {
      console.error('Connectivity test (Google) failed:', e);
    }

    const response = await fetch(`${API_BASE_URL}/wisps/`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('Fetch wisps response status:', response.status);

    if (!response.ok) {
      const text = await response.text();
      console.error('Fetch wisps error body:', text);
      throw new Error(`Failed to fetch wisps: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('Fetch wisps fetch error:', error);
    throw error;
  }
}

export async function fetchWisp(wispId: string, token: string): Promise<Wisp> {
  const response = await fetch(`${API_BASE_URL}/wisps/${wispId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch wisp: ${response.status}`);
  }

  return response.json();
}

export async function updateWisp(
  wispId: string,
  updates: {
    status?: string;
    selected_parsed_version_id?: string;
  },
  token: string
): Promise<Wisp> {
  const response = await fetch(`${API_BASE_URL}/wisps/${wispId}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error(`Failed to update wisp: ${response.status}`);
  }

  return response.json();
}

export async function deleteWisp(wispId: string, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/wisps/${wispId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete wisp: ${response.status}`);
  }
}

export async function updateParsedVersion(
  wispId: string,
  versionId: string,
  updates: {
    title?: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high';
    deadline?: string | null;
    category?: string;
  },
  token: string
): Promise<WispParsedVersion> {
  const response = await fetch(`${API_BASE_URL}/wisps/${wispId}/parsed-versions/${versionId}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error(`Failed to update parsed version: ${response.status}`);
  }

  return response.json();
}

export async function sendWispToNotion(wispId: string, token: string): Promise<{ success: boolean; notion_page_id?: string; notion_url?: string }> {
  const response = await fetch(`${API_BASE_URL}/notion/send?wisp_id=${wispId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
     const text = await response.text();
     // Try to parse error detail
     try {
         const errorJson = JSON.parse(text);
         if (errorJson.detail) {
             throw new Error(errorJson.detail);
         }
     } catch (e) {
         // ignore
     }
    throw new Error(`Failed to send to Notion: ${response.status} ${text}`);
  }

  return response.json();
}

// Helper to format relative time
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

// Helper to format exact date as YYYY-MM-DD
export function formatExactDate(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is 0-indexed
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}