export interface ScanHistoryItem {
  id: string;
  url: string;
  title: string;
  timestamp: number;
  overallScore: number | null;
  securityScore?: number | null;
  performanceScore?: number | null;
  seoScore?: number | null;
  accessibilityScore?: number | null;
  result?: any;
}

export async function saveScan(scan: ScanHistoryItem) {
  try {
    const key = 'scanHistory';
    const data = await chrome.storage.local.get(key);
    const history = (data[key] || []) as ScanHistoryItem[];
    history.unshift(scan);
    const trimmed = history.slice(0, 50);
    await chrome.storage.local.set({ [key]: trimmed });
  } catch (e) {
    console.warn('Failed to save scan', e);
  }
}

export async function getHistory(): Promise<ScanHistoryItem[]> {
  const data = await chrome.storage.local.get('scanHistory');
  return data['scanHistory'] || [];
}

export async function saveLastScan(scan: any) {
  await chrome.storage.local.set({ lastScan: scan });
}

export async function getLastScan(): Promise<any | null> {
  const data = await chrome.storage.local.get('lastScan');
  return data['lastScan'] || null;
}
