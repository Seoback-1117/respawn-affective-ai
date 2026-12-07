// RESPAWN · Riot API 중계 함수 (Vercel Serverless Function)
// 브라우저는 Riot API를 직접 호출할 수 없으므로(CORS 미지원 + 키 노출 금지),
// 이 함수가 서버에서 RIOT_API_KEY 환경변수로 대신 호출하고 '감정 분석에 필요한 요약 수치'만 돌려준다.
//
// GET /api/riot?name=닉네임&tag=KR1&platform=kr&count=10

const PLATFORM_TO_REGION = {
  kr: 'asia', jp1: 'asia',
  na1: 'americas', br1: 'americas', la1: 'americas', la2: 'americas',
  euw1: 'europe', eun1: 'europe', tr1: 'europe', ru: 'europe',
  oc1: 'sea', sg2: 'sea', tw2: 'sea', vn2: 'sea',
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOW_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const key = process.env.RIOT_API_KEY;
  if (!key) return res.status(500).json({ error: '서버에 RIOT_API_KEY 환경변수가 설정되지 않았어요.' });

  const { name, tag, platform = 'kr', count = '10' } = req.query || {};
  if (!name || !tag) return res.status(400).json({ error: 'Riot ID(닉네임#태그)를 입력해 주세요.' });
  const plat = String(platform).toLowerCase();
  const region = PLATFORM_TO_REGION[plat];
  if (!region) return res.status(400).json({ error: '지원하지 않는 서버(platform)예요.' });
  const n = Math.min(Math.max(parseInt(count, 10) || 10, 1), 15);

  const riot = async (host, path) => {
    const r = await fetch(`https://${host}.api.riotgames.com${path}`, { headers: { 'X-Riot-Token': key } });
    if (!r.ok) { const e = new Error(`Riot ${r.status}`); e.status = r.status; throw e; }
    return r.json();
  };

  try {
    // 1) Riot ID → PUUID (account-v1은 americas/asia/europe 라우팅만 지원)
    const accHost = region === 'sea' ? 'asia' : region;
    const acc = await riot(accHost, `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`);

    // 2) 최근 매치 ID 목록
    const ids = await riot(region, `/lol/match/v5/matches/by-puuid/${acc.puuid}/ids?start=0&count=${n}`);

    // 3) 매치 상세 → 본인 기록만 요약 (다른 플레이어 정보는 반환하지 않음)
    const details = await Promise.all(ids.map(id => riot(region, `/lol/match/v5/matches/${id}`).catch(() => null)));
    const matches = details.filter(Boolean).map(m => {
      const info = m.info;
      const p = info.participants.find(x => x.puuid === acc.puuid);
      if (!p) return null;
      const teamKills = info.participants.filter(x => x.teamId === p.teamId).reduce((s, x) => s + x.kills, 0);
      return {
        id: m.metadata.matchId,
        win: !!p.win,
        champ: p.championName,
        k: p.kills, d: p.deaths, a: p.assists,
        cs: (p.totalMinionsKilled || 0) + (p.neutralMinionsKilled || 0),
        dur: info.gameDuration,                                   // 초
        end: info.gameEndTimestamp || (info.gameStartTimestamp + info.gameDuration * 1000),
        queue: info.queueId,
        pos: p.teamPosition || '',
        kp: teamKills ? (p.kills + p.assists) / teamKills : 0,     // 킬 관여율
        dmg: p.totalDamageDealtToChampions || 0,
        remake: !!p.gameEndedInEarlySurrender || info.gameDuration < 300,
        surrender: !!p.gameEndedInSurrender,
      };
    }).filter(Boolean).sort((a, b) => b.end - a.end);

    res.setHeader('Cache-Control', 's-maxage=60');
    return res.status(200).json({ riotId: `${acc.gameName}#${acc.tagLine}`, platform: plat, matches });
  } catch (e) {
    const st = e.status || 500;
    const msg = st === 401 || st === 403 ? 'Riot API 키가 유효하지 않아요. 서버의 RIOT_API_KEY 설정을 확인해 주세요. (그동안 데모·직접 입력으로 분석할 수 있어요)'
      : st === 404 ? '해당 Riot ID를 찾을 수 없어요. 닉네임#태그와 서버를 확인해 주세요.'
      : st === 429 ? '요청 한도를 초과했어요. 1~2분 후 다시 시도해 주세요.'
      : 'Riot API 호출 중 오류가 발생했어요.';
    return res.status(st).json({ error: msg });
  }
};
