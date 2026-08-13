export function redactUrl(url: string): string {
  try {
    const u = new URL(url);
    const params = Array.from(u.searchParams.keys());
    const sensitive = ['token','access_token','auth','authorization','api_key','apikey','key','secret','password','passwd','session','sessionid','jwt','code','credential'];
    params.forEach((p) => {
      if (sensitive.includes(p.toLowerCase())) u.searchParams.set(p, 'REDACTED');
    });
    return u.toString();
  } catch (e) {
    return url;
  }
}
