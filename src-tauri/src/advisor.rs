//! Which champion to pick: matchup data, the player's own mastery and what
//! the team is missing. Pure logic, so every rule here can be tested.
//! From victorcarmo2003's fork (ishtartec/query-lol-desktop PR #9); the ban
//! suggestions (`advise_bans`) are this fork's.

use crate::models::{DraftPlayer, MatchHistoryEntry};
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::sync::LazyLock;

// --- Champion traits (the same file the frontend imports) ---

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Traits {
    healers: HashSet<i64>,
    engage: HashSet<i64>,
    frontline: HashSet<i64>,
    peel: HashSet<i64>,
    burst: HashSet<i64>,
    hard_cc: HashSet<i64>,
    magic_damage: HashSet<i64>,
}

static TRAITS: LazyLock<Traits> = LazyLock::new(|| {
    #[derive(Deserialize)]
    struct File { traits: Traits }
    serde_json::from_str::<File>(include_str!("../../src/game-data.json")).expect("src/game-data.json is valid").traits
});

// --- Lanes ---

/// (League client name, OP.GG name)
pub const LANES: [(&str, &str); 5] = [
    ("top", "top"), ("jungle", "jungle"), ("middle", "mid"), ("bottom", "adc"), ("utility", "support"),
];

fn lane_index(position: &str) -> Option<usize> {
    let p = position.to_ascii_lowercase();
    LANES.iter().position(|(lcu, opgg)| p == *lcu || p == *opgg)
}

/// The client hides enemy lanes in most queues. Fills the blanks with the
/// likeliest arrangement: one enemy per lane, by how often each champion is
/// played there.
pub fn estimate_lanes(enemies: &mut [DraftPlayer], rates: &HashMap<i64, [f64; 5]>) {
    let mut free: Vec<usize> = (0..5)
        .filter(|&i| !enemies.iter().any(|e| lane_index(&e.position) == Some(i)))
        .collect();
    let blanks: Vec<usize> = enemies.iter().enumerate()
        .filter(|(_, e)| e.position.is_empty() && rates.contains_key(&e.champion_id))
        .map(|(i, _)| i)
        .collect();
    let odds: Vec<[f64; 5]> = blanks.iter().map(|&i| rates[&enemies[i].champion_id]).collect();

    fn best(odds: &[[f64; 5]], free: &mut Vec<usize>) -> (f64, Vec<usize>) {
        let Some((first, rest)) = odds.split_first() else { return (1.0, vec![]) };
        let mut top = (-1.0, vec![]);
        for i in 0..free.len() {
            let lane = free.remove(i);
            let (p, mut lanes) = best(rest, free);
            free.insert(i, lane);
            let p = p * first[lane].max(0.001);
            if p > top.0 { lanes.insert(0, lane); top = (p, lanes); }
        }
        top
    }
    for (i, lane) in blanks.into_iter().zip(best(&odds, &mut free).1) {
        enemies[i].position = LANES[lane].0.to_string();
        enemies[i].position_estimated = true;
    }
}

/// The player's lane when the queue does not assign one: the one they play most.
pub fn main_lane(history: &[MatchHistoryEntry]) -> Option<&'static str> {
    let mut games = [0; 5];
    for i in history.iter().filter_map(|m| lane_index(&m.position)) { games[i] += 1; }
    let (i, n) = games.into_iter().enumerate().max_by_key(|&(_, n)| n)?;
    (n > 0).then_some(LANES[i].1)
}

// --- Inputs ---

#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Mastery { pub level: i64, pub points: i64 }

/// A champion as played in the player's lane.
#[derive(Debug, Clone, Copy)]
pub struct LaneChampion { pub id: i64, pub win_rate: f64, pub pick_rate: f64 }

/// How a champion did against another. `wins` and `weight` count the games of
/// other ranks and of the last patch for less; `games` is the plain count.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Record { pub wins: f64, pub weight: f64, pub games: i64 }

impl Record {
    pub fn add(&mut self, wins: i64, games: i64, weight: f64) {
        self.wins += wins as f64 * weight;
        self.weight += games as f64 * weight;
        self.games += games;
    }
}

/// A champion's record against each other champion in the lane.
pub type Matchups = HashMap<i64, Record>;

pub struct Draft<'a> {
    /// The rank the statistics come from.
    pub rank: &'a str,
    pub position: &'a str,
    pub lane: &'a [LaneChampion],
    /// The enemy in the player's lane, once picked.
    pub opponent: Option<i64>,
    pub opponent_estimated: bool,
    pub matchups: &'a HashMap<i64, std::sync::Arc<Matchups>>,
    pub allies: &'a [i64],
    /// Banned, or picked by someone else.
    pub taken: &'a HashSet<i64>,
    /// What the client lets the player pick; empty when it did not say.
    pub pickable: &'a HashSet<i64>,
    pub hovered: Option<i64>,
    pub mastery: &'a HashMap<i64, Mastery>,
    pub recent: &'a HashMap<i64, i64>,
}

// --- Output ---

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Opponent { pub champion_id: i64, pub pick_rate: f64, pub win_rate: f64 }

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Threat { pub champion_id: i64, pub win_rate: f64 }

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Pick {
    pub champion_id: i64,
    /// Expected win rate against the lane opponent, or against the likely
    /// ones while nobody was picked.
    pub win_rate: f64,
    /// Games of that matchup behind `win_rate`; few means mostly an estimate.
    pub games: i64,
    /// Win rate in this lane against everyone.
    pub overall: f64,
    pub mastery_level: i64,
    pub mastery_points: i64,
    pub recent_games: i64,
    /// What the team lacks and this champion brings.
    pub fills: Vec<String>,
    /// Too few games of these matchups: `win_rate` is mostly what both
    /// champions' averages suggest.
    pub estimated: bool,
    /// The likely opponent this champion does worst against, while nobody was
    /// picked.
    pub worst: Option<Threat>,
    /// Orders the suggestions; not a win chance.
    pub score: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Swap { pub from: Pick, pub to: Pick }

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PickAdvice {
    pub rank: String,
    pub position: String,
    pub opponent: Option<i64>,
    pub opponent_estimated: bool,
    /// Who usually shows up in this lane, while the opponent is unknown.
    pub likely: Vec<Opponent>,
    /// One of the player's own champions whenever there is one.
    pub best: Option<Pick>,
    pub yours: Vec<Pick>,
    pub counters: Vec<Pick>,
    pub strongest: Vec<Pick>,
    pub current: Option<Pick>,
    /// "This one struggles here, take that one": both are champions the
    /// player knows.
    pub swap: Option<Swap>,
    pub mastery_loaded: bool,
    /// Who to ban, while the ban phase is on.
    #[serde(default)]
    pub bans: Vec<BanPick>,
    /// Supports that do well with the team's ADC, for a support player.
    #[serde(default)]
    pub duo: Option<DuoAdvice>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DuoAdvice {
    /// The team's ADC.
    pub adc: i64,
    pub picks: Vec<DuoPick>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DuoPick {
    pub champion_id: i64,
    /// Expected win rate of the pair.
    pub win_rate: f64,
    /// Games the pair played together.
    pub games: i64,
    /// What the pair wins beyond both champions' own win rates: the synergy.
    pub together: f64,
    /// One of the player's own champions.
    pub yours: bool,
    pub mastery_points: i64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BanThreat {
    /// The player's champion it beats.
    pub champion_id: i64,
    /// The player's win rate there.
    pub win_rate: f64,
    /// Games of that matchup behind it.
    pub games: i64,
    /// Enough games for the matchup's own record to count.
    pub sure: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BanPick {
    pub champion_id: i64,
    /// How often it is played in the lane.
    pub pick_rate: f64,
    /// Its win rate in the lane against everyone.
    pub win_rate: f64,
    /// The player's champion it does best against, and the player's win rate
    /// there; None when the player has no champion of their own to judge by.
    pub beats: Option<BanThreat>,
    /// Orders the list: the win rate a ban is expected to save.
    pub score: f64,
}

// --- Rules ---

/// Lane matchups differ by about 3 points either way, so a matchup needs some
/// 250 games before its own win rate says more than the two champions' general
/// ones do.
const PRIOR_GAMES: f64 = 250.0;
/// What it takes to count as one of the player's champions: a couple of recent
/// games is trying one out, not knowing it.
const KNOWN_POINTS: i64 = 10_000;
const KNOWN_RECENT: i64 = 5;
/// Champions rarer than this in the lane are mostly played by specialists, and
/// their win rate says little about what anyone else would get.
const COMMON_PICK_RATE: f64 = 0.01;
const LIKELY_OPPONENTS: usize = 5;

/// The champions most often played in the lane that are still available.
pub fn likely_opponents(lane: &[LaneChampion], taken: &HashSet<i64>) -> Vec<Opponent> {
    let mut all: Vec<_> = lane.iter().filter(|c| !taken.contains(&c.id)).collect();
    all.sort_by(|a, b| b.pick_rate.total_cmp(&a.pick_rate));
    all.into_iter().take(LIKELY_OPPONENTS)
        .map(|c| Opponent { champion_id: c.id, pick_rate: c.pick_rate, win_rate: c.win_rate })
        .collect()
}

/// `me`'s win rate against `them`, given their record against each other.
fn expected(me: f64, them: f64, wins: f64, weight: f64) -> f64 {
    (wins + PRIOR_GAMES * (me - (them - 0.5))) / (weight + PRIOR_GAMES)
}

/// `data` is the opponent's record.
fn matchup(me: &LaneChampion, opponent: &Opponent, data: Option<&Matchups>) -> (f64, Record) {
    let r = data.and_then(|m| m.get(&me.id)).copied().unwrap_or_default();
    (expected(me.win_rate, opponent.win_rate, r.weight - r.wins, r.weight), r)
}

/// The champion's win rate against everyone it has a record with.
#[allow(dead_code)] // kept from the upstream fork; not shown here yet
pub fn win_rates(id: i64, lane: &[LaneChampion], data: &Matchups) -> HashMap<i64, f64> {
    let overall = |id| lane.iter().find(|c: &&LaneChampion| c.id == id).map_or(0.5, |c| c.win_rate);
    data.iter().map(|(other, r)| (*other, expected(overall(id), overall(*other), r.wins, r.weight))).collect()
}

/// Rough value of knowing the champion, in win rate: from -6 points on a
/// first game to +3 at 100k mastery points. Recent games add a little.
fn familiarity(mastery: Mastery, recent: i64, mastery_loaded: bool) -> f64 {
    let known = ((1.0 + mastery.points as f64 / 1000.0).ln() / 101f64.ln()).clamp(0.0, 1.0);
    let base = if mastery_loaded { -0.06 + 0.09 * known } else { 0.0 };
    base + 0.0025 * recent.min(4) as f64
}

fn team_fit(id: i64, allies: &[i64]) -> (f64, Vec<String>) {
    let t = &*TRAITS;
    let (mut bonus, mut fills) = (0.0, vec![]);
    if allies.is_empty() { return (bonus, fills); }

    let magic = allies.iter().filter(|a| t.magic_damage.contains(a)).count() as i64;
    let lead = 2 * magic - allies.len() as i64; // > 0: mostly magic damage
    let mine = t.magic_damage.contains(&id);
    if (mine && lead <= -2) || (!mine && lead >= 2) {
        bonus += 0.18;
        fills.push(if mine { "magic" } else { "physical" }.to_string());
    } else if (mine && lead >= 3) || (!mine && lead <= -3) {
        bonus -= 0.15;
    }
    for (set, name, weight, enough) in [
        (&t.frontline, "frontline", 0.20, 1), (&t.engage, "engage", 0.15, 1), (&t.peel, "peel", 0.12, 1),
        (&t.healers, "sustain", 0.10, 1), (&t.hard_cc, "cc", 0.10, 2),
    ] {
        if set.contains(&id) && allies.iter().filter(|a| set.contains(a)).count() < enough {
            bonus += weight;
            fills.push(name.to_string());
        }
    }
    if t.burst.contains(&id) && allies.iter().filter(|a| t.burst.contains(a)).count() >= 3 { bonus -= 0.10; }
    fills.truncate(2);
    // A good fit is worth at most about 2 points of win rate here.
    (bonus.clamp(-0.25, 0.45) * 0.04, fills)
}

pub fn advise(d: &Draft) -> PickAdvice {
    let likely = if d.opponent.is_some() { vec![] } else { likely_opponents(d.lane, d.taken) };
    let facing = match d.opponent {
        Some(id) => vec![Opponent {
            champion_id: id,
            pick_rate: 1.0,
            win_rate: d.lane.iter().find(|c| c.id == id).map_or(0.5, |c| c.win_rate),
        }],
        None => likely.clone(),
    };
    let mastery_loaded = !d.mastery.is_empty();

    let evaluate = |c: &LaneChampion| {
        let (mut win, mut weight, mut games, mut sample, mut rivals) = (0.0, 0.0, 0, 0.0, 0);
        let mut worst: Option<Threat> = None;
        for o in facing.iter().filter(|o| o.champion_id != c.id) {
            let (wr, record) = matchup(c, o, d.matchups.get(&o.champion_id).map(|m| &**m));
            win += wr * o.pick_rate;
            weight += o.pick_rate;
            games += record.games;
            sample += record.weight;
            rivals += 1;
            if d.opponent.is_none() && worst.as_ref().is_none_or(|w| wr < w.win_rate) {
                worst = Some(Threat { champion_id: o.champion_id, win_rate: wr });
            }
        }
        let win_rate = if weight > 0.0 { win / weight } else { c.win_rate };
        let mastery = d.mastery.get(&c.id).copied().unwrap_or_default();
        let recent_games = d.recent.get(&c.id).copied().unwrap_or(0);
        let (fit, fills) = team_fit(c.id, d.allies);
        let trust = (c.pick_rate / COMMON_PICK_RATE).clamp(0.0, 1.0);
        let likely_result = if win_rate > 0.5 { 0.5 + (win_rate - 0.5) * trust } else { win_rate };
        Pick {
            champion_id: c.id, win_rate, games, overall: c.win_rate,
            mastery_level: mastery.level, mastery_points: mastery.points, recent_games, fills,
            estimated: sample < PRIOR_GAMES * rivals as f64, worst,
            score: likely_result + familiarity(mastery, recent_games, mastery_loaded) + fit,
        }
    };
    // The hovered champion is judged even when the client no longer lists it
    // as pickable: it is the one the player is asking about.
    let mut picks: Vec<Pick> = d.lane.iter()
        .filter(|c| !d.taken.contains(&c.id))
        .filter(|c| d.pickable.is_empty() || d.pickable.contains(&c.id) || d.hovered == Some(c.id))
        .map(evaluate).collect();
    picks.sort_by(|a, b| b.score.total_cmp(&a.score));

    let known = |p: &&Pick| p.mastery_points >= KNOWN_POINTS || p.recent_games >= KNOWN_RECENT;
    let current = d.hovered.and_then(|id| picks.iter().find(|p| p.champion_id == id)).cloned();
    let main = picks.iter().filter(known).max_by_key(|p| (p.mastery_points, p.recent_games));
    let swap = current.as_ref().or(main).and_then(|from| {
        let to = picks.iter().filter(known)
            .find(|p| p.champion_id != from.champion_id && p.win_rate >= from.win_rate + 0.015 && p.score > from.score)?;
        (from.win_rate < 0.49).then(|| Swap { from: from.clone(), to: to.clone() })
    });

    let mut shown: HashSet<i64> = d.hovered.into_iter().collect();
    let mut take = |list: Vec<&Pick>, n: usize| -> Vec<Pick> {
        let list: Vec<Pick> = list.into_iter().filter(|p| !shown.contains(&p.champion_id)).take(n).cloned().collect();
        shown.extend(list.iter().map(|p| p.champion_id));
        list
    };
    // One more than the screen lists: the headline takes one out.
    let yours = take(picks.iter().filter(known).collect(), 5);
    let mut by_matchup: Vec<&Pick> = picks.iter().filter(|p| p.win_rate > 0.505 && !p.estimated).collect();
    by_matchup.sort_by(|a, b| b.win_rate.total_cmp(&a.win_rate));
    let counters = take(by_matchup, 4);
    let common: HashSet<i64> = d.lane.iter().filter(|c| c.pick_rate >= 0.02).map(|c| c.id).collect();
    let mut by_overall: Vec<&Pick> = picks.iter().filter(|p| common.contains(&p.champion_id)).collect();
    by_overall.sort_by(|a, b| b.overall.total_cmp(&a.overall));
    let strongest = take(by_overall, 4);

    // The advice and the headline must not disagree.
    let best = swap.as_ref().map(|s| s.to.clone()).or_else(|| {
        // `yours` is already in order of score.
        yours.first().or_else(|| counters.iter().chain(&strongest).max_by(|a, b| a.score.total_cmp(&b.score))).cloned()
    });
    PickAdvice {
        rank: d.rank.to_string(),
        position: d.position.to_string(), opponent: d.opponent, opponent_estimated: d.opponent_estimated,
        likely, best, yours, counters, strongest, current, swap, mastery_loaded,
        bans: vec![], duo: None,
    }
}

/// Below this share of the lane's games a champion is not worth a ban.
const BAN_MIN_PICK_RATE: f64 = 0.01;
const BANS_SHOWN: usize = 3;
/// The player's own champions a ban is judged for.
const BAN_POOL: usize = 3;
/// A matchup needs this many games before its own record is shown.
const BAN_MIN_GAMES: i64 = 100;

/// The champions a ban is judged for: the one the player intends to play
/// (declared or hovered), else the ones they play most in this lane.
pub fn ban_pool(d: &Draft, intent: Option<i64>) -> Vec<i64> {
    if let Some(id) = intent.or(d.hovered).filter(|id| *id > 0) { return vec![id]; }
    let mut pool = known_champions(d);
    pool.truncate(BAN_POOL);
    pool
}

/// Who to ban: every champion played in the lane is weighed by how often it
/// shows up there times the win rate it costs the player's champions
/// (`ban_pool`), read from those champions' own matchup records (`own`,
/// keyed by the player's champion). With no champion to judge by, the
/// strongest common champions of the lane.
pub fn advise_bans(d: &Draft, pool: &[i64], own: &HashMap<i64, std::sync::Arc<Matchups>>) -> Vec<BanPick> {
    let lane_wr = |id: i64| d.lane.iter().find(|c| c.id == id).map_or(0.5, |c| c.win_rate);
    let mut bans: Vec<BanPick> = d.lane.iter()
        .filter(|o| o.pick_rate >= BAN_MIN_PICK_RATE && !d.taken.contains(&o.id) && !pool.contains(&o.id))
        .filter_map(|o| {
            let (cost, beats) = if pool.is_empty() {
                (o.win_rate - 0.5, None)
            } else {
                // My win rate against `o`, from my own record against it.
                let rates: Vec<(i64, f64, i64)> = pool.iter().map(|&me| {
                    let r = own.get(&me).and_then(|m| m.get(&o.id)).copied().unwrap_or_default();
                    (me, expected(lane_wr(me), o.win_rate, r.wins, r.weight), r.games)
                }).collect();
                let mine = rates.iter().map(|(_, wr, _)| wr).sum::<f64>() / rates.len() as f64;
                let worst = rates.iter().copied().min_by(|a, b| a.1.total_cmp(&b.1));
                (0.5 - mine, worst.map(|(id, wr, games)| BanThreat { champion_id: id, win_rate: wr, games, sure: games >= BAN_MIN_GAMES }))
            };
            (cost > 0.0).then(|| BanPick { champion_id: o.id, pick_rate: o.pick_rate, win_rate: o.win_rate, beats, score: o.pick_rate * cost })
        })
        .collect();
    bans.sort_by(|a, b| b.score.total_cmp(&a.score));
    bans.truncate(BANS_SHOWN);
    bans
}

/// Pairs shown besides the player's own champions.
const DUO_SHOWN: usize = 5;

/// The player's own champions in the lane (mastery or recent games), most
/// played first.
pub fn known_champions(d: &Draft) -> Vec<i64> {
    let known = |id: &i64| d.mastery.get(id).is_some_and(|m| m.points >= KNOWN_POINTS)
        || d.recent.get(id).is_some_and(|&n| n >= KNOWN_RECENT);
    let mut pool: Vec<i64> = d.lane.iter().map(|c| c.id).filter(known).collect();
    pool.sort_by_key(|id| std::cmp::Reverse((d.mastery.get(id).map_or(0, |m| m.points), d.recent.get(id).copied().unwrap_or(0))));
    pool
}

/// Which support to play with the team's ADC. `with_adc` is the ADC's record
/// with each support (from the ADC's page); `with_support` each support's
/// record with the ADC (from the support's own page, for supports the ADC's
/// top ten leaves out). The same games seen from either side: the larger
/// sample is kept, never both. Shown: the best pairs, and the player's own
/// champions wherever they rank.
pub fn advise_duo(d: &Draft, adc: i64, adc_win_rate: f64, with_adc: &Matchups, with_support: &HashMap<i64, std::sync::Arc<Matchups>>) -> DuoAdvice {
    let known = known_champions(d);
    let allowed = |id: i64| id != adc && !d.taken.contains(&id)
        && (d.pickable.is_empty() || d.pickable.contains(&id) || d.hovered == Some(id));
    let mut ids: Vec<i64> = with_adc.keys().copied().chain(known.iter().copied()).chain(d.hovered).collect();
    ids.sort_unstable();
    ids.dedup();
    let mut picks: Vec<DuoPick> = ids.into_iter().filter(|&id| allowed(id)).filter_map(|id| {
        let own = d.lane.iter().find(|c| c.id == id)?.win_rate;
        let a = with_adc.get(&id).copied().unwrap_or_default();
        let b = with_support.get(&id).and_then(|m| m.get(&adc)).copied().unwrap_or_default();
        let r = if b.weight > a.weight { b } else { a };
        if r.games == 0 { return None; }
        // expected(me, 1 - adc) starts from own + adc - 0.5: the pair with
        // no synergy at all.
        let win_rate = expected(own, 1.0 - adc_win_rate, r.wins, r.weight);
        Some(DuoPick {
            champion_id: id, win_rate, games: r.games,
            together: win_rate - (own + adc_win_rate - 0.5),
            yours: known.contains(&id),
            mastery_points: d.mastery.get(&id).map_or(0, |m| m.points),
        })
    }).collect();
    picks.sort_by(|a, b| b.win_rate.total_cmp(&a.win_rate));
    let mut shown = 0;
    picks.retain(|p| { shown += 1; shown <= DUO_SHOWN || p.yours || d.hovered == Some(p.champion_id) });
    DuoAdvice { adc, picks }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Arc;

    const GAREN: i64 = 86;
    const DARIUS: i64 = 122;
    const MALPHITE: i64 = 54;
    const FIORA: i64 = 114;
    const TEEMO: i64 = 17;

    struct Case {
        lane: Vec<LaneChampion>, matchups: HashMap<i64, Arc<Matchups>>, taken: HashSet<i64>,
        pickable: HashSet<i64>, mastery: HashMap<i64, Mastery>, recent: HashMap<i64, i64>,
        opponent: Option<i64>, hovered: Option<i64>, allies: Vec<i64>,
    }

    impl Case {
        fn new() -> Case {
            let c = |id, win_rate, pick_rate| LaneChampion { id, win_rate, pick_rate };
            Case {
                lane: vec![c(GAREN, 0.51, 0.08), c(DARIUS, 0.50, 0.07), c(MALPHITE, 0.51, 0.05), c(FIORA, 0.50, 0.04), c(TEEMO, 0.52, 0.03)],
                // Darius beats Garen, loses to Malphite and loses harder to Fiora.
                matchups: [(DARIUS, Arc::new([(GAREN, record(1100, 2000)), (MALPHITE, record(940, 2000)), (FIORA, record(880, 2000)), (TEEMO, record(1000, 2000))].into()))].into(),
                taken: [DARIUS].into(), pickable: HashSet::new(),
                mastery: [(GAREN, Mastery { level: 20, points: 200_000 }), (MALPHITE, Mastery { level: 7, points: 60_000 })].into(),
                recent: HashMap::new(), opponent: Some(DARIUS), hovered: None, allies: vec![],
            }
        }
        fn run(&self) -> PickAdvice {
            advise(&Draft {
                rank: "platinum", position: "top", lane: &self.lane, opponent: self.opponent, opponent_estimated: false, matchups: &self.matchups,
                allies: &self.allies, taken: &self.taken, pickable: &self.pickable, hovered: self.hovered,
                mastery: &self.mastery, recent: &self.recent,
            })
        }
    }
    fn record(wins: i64, games: i64) -> Record {
        let mut r = Record::default();
        r.add(wins, games, 1.0);
        r
    }
    fn ids(picks: &[Pick]) -> Vec<i64> { picks.iter().map(|p| p.champion_id).collect() }

    fn draft(c: &Case) -> Draft<'_> {
        Draft {
            rank: "platinum", position: "top", lane: &c.lane, opponent: c.opponent, opponent_estimated: false, matchups: &c.matchups,
            allies: &c.allies, taken: &c.taken, pickable: &c.pickable, hovered: c.hovered,
            mastery: &c.mastery, recent: &c.recent,
        }
    }

    /// The player's own records: Garen loses to Darius, Malphite to Fiora.
    fn own() -> HashMap<i64, Arc<Matchups>> {
        [(GAREN, Arc::new([(DARIUS, record(880, 2000)), (TEEMO, record(1000, 2000))].into())),
         (MALPHITE, Arc::new([(FIORA, record(900, 2000)), (DARIUS, record(1060, 2000))].into()))].into()
    }

    #[test]
    fn bans_what_beats_the_intended_champion() {
        let c = Case { taken: HashSet::new(), opponent: None, ..Case::new() };
        let d = draft(&c);
        let garen = advise_bans(&d, &ban_pool(&d, Some(GAREN)), &own());
        assert_eq!(garen.first().map(|b| b.champion_id), Some(DARIUS));
        let malphite = advise_bans(&d, &ban_pool(&d, Some(MALPHITE)), &own());
        assert_eq!(malphite.first().map(|b| b.champion_id), Some(FIORA));
        assert!(malphite.iter().all(|b| b.champion_id != MALPHITE));
        assert!(malphite[0].beats.as_ref().is_some_and(|t| t.sure && t.champion_id == MALPHITE));
    }

    #[test]
    fn without_intent_judges_for_the_main_champions() {
        let c = Case { taken: HashSet::new(), opponent: None, ..Case::new() };
        let d = draft(&c);
        assert_eq!(ban_pool(&d, None), [GAREN, MALPHITE]);
    }

    #[test]
    fn duo_keeps_the_larger_sample_and_the_players_own_support() {
        let c = Case { taken: HashSet::new(), opponent: None, ..Case::new() };
        let d = draft(&c);
        // ADC 222 at 50%. From the ADC's page: Teemo strong together, Fiora
        // weak. Garen (the player's) is only on his own page.
        let with_adc: Matchups = [(TEEMO, record(1200, 2000)), (FIORA, record(900, 2000))].into();
        let with_support = [(GAREN, Arc::new(Matchups::from([(222, record(520, 1000))])))].into();
        let duo = advise_duo(&d, 222, 0.5, &with_adc, &with_support);
        let ids: Vec<i64> = duo.picks.iter().map(|p| p.champion_id).collect();
        assert_eq!(ids.first(), Some(&TEEMO));
        assert!(ids.contains(&GAREN) && duo.picks.iter().find(|p| p.champion_id == GAREN).unwrap().yours);
        assert!(duo.picks.iter().find(|p| p.champion_id == FIORA).unwrap().together < 0.0);
        // Taken champions never show.
        let taken: HashSet<i64> = [TEEMO].into();
        let d2 = Draft { taken: &taken, ..draft(&c) };
        assert!(advise_duo(&d2, 222, 0.5, &with_adc, &with_support).picks.iter().all(|p| p.champion_id != TEEMO));
    }

    #[test]
    fn no_ban_for_what_is_already_banned() {
        let c = Case { opponent: None, ..Case::new() }; // Darius is taken
        let d = draft(&c);
        assert!(advise_bans(&d, &ban_pool(&d, Some(GAREN)), &own()).iter().all(|b| b.champion_id != DARIUS));
    }

    #[test]
    fn without_own_champions_bans_the_strongest_common_ones() {
        let c = Case { taken: HashSet::new(), opponent: None, mastery: HashMap::new(), ..Case::new() };
        let d = draft(&c);
        let bans = advise_bans(&d, &ban_pool(&d, None), &HashMap::new());
        // Only champions above 50% in the lane, weighed by how often they
        // show up: Garen (+1 point, 8%) 0.08%, Teemo (+2, 3%) 0.06%,
        // Malphite (+1, 5%) 0.05%; Darius and Fiora (50%) cost nothing.
        let ids: Vec<i64> = bans.iter().map(|b| b.champion_id).collect();
        assert_eq!(ids, [GAREN, TEEMO, MALPHITE]);
    }

    #[test]
    fn swaps_a_countered_main_for_another_known_champion() {
        let a = Case::new().run();
        let swap = a.swap.unwrap();
        assert_eq!((swap.from.champion_id, swap.to.champion_id), (GAREN, MALPHITE));
        assert!(swap.from.win_rate < 0.47 && swap.to.win_rate > 0.52);
        assert_eq!(a.best.unwrap().champion_id, MALPHITE);
    }

    #[test]
    fn a_counter_the_player_never_played_is_listed_apart() {
        let a = Case::new().run();
        assert_eq!(ids(&a.yours), [MALPHITE, GAREN]);
        assert_eq!(ids(&a.counters), [FIORA]);
        assert_eq!(ids(&a.strongest), [TEEMO]);
    }

    #[test]
    fn no_swap_when_the_hovered_champion_is_fine() {
        let a = Case { hovered: Some(MALPHITE), ..Case::new() }.run();
        assert_eq!(a.swap, None);
        assert_eq!(a.current.unwrap().champion_id, MALPHITE);
        assert!(!ids(&a.yours).contains(&MALPHITE));
    }

    #[test]
    fn never_suggests_what_cannot_be_picked() {
        let mut c = Case::new();
        c.pickable = [GAREN, TEEMO, FIORA].into();
        c.taken.insert(FIORA);
        let a = c.run();
        let all: Vec<i64> = [&a.yours, &a.counters, &a.strongest].into_iter().flat_map(|l| ids(l)).collect();
        assert_eq!(all, [GAREN, TEEMO]);
        assert_eq!(a.swap, None);
    }

    #[test]
    fn small_samples_barely_move_the_estimate() {
        let me = LaneChampion { id: GAREN, win_rate: 0.51, pick_rate: 0.1 };
        let them = Opponent { champion_id: DARIUS, pick_rate: 1.0, win_rate: 0.50 };
        let (few, _) = matchup(&me, &them, Some(&[(GAREN, record(0, 10))].into()));
        let (many, _) = matchup(&me, &them, Some(&[(GAREN, record(1200, 3000))].into()));
        assert!(few < 0.54, "{few}");
        assert!(many > 0.58, "{many}");
    }

    #[test]
    fn both_sides_of_a_matchup_agree() {
        let c = Case::new();
        let theirs = &c.matchups[&DARIUS];
        let (garen, _) = matchup(&c.lane[0], &Opponent { champion_id: DARIUS, pick_rate: 1.0, win_rate: 0.50 }, Some(theirs));
        let darius = win_rates(DARIUS, &c.lane, theirs)[&GAREN];
        assert!((garen + darius - 1.0).abs() < 1e-9, "{garen} {darius}");
    }

    #[test]
    fn before_the_opponent_shows_up_uses_the_likely_ones() {
        let mut c = Case { opponent: None, ..Case::new() };
        c.taken.clear();
        let a = c.run();
        assert_eq!(a.likely.iter().map(|o| o.champion_id).collect::<Vec<_>>(), [GAREN, DARIUS, MALPHITE, FIORA, TEEMO]);
        assert!(a.best.is_some());
        c.lane.clear();
        assert_eq!(c.run().best, None);
    }

    #[test]
    fn a_rare_pick_tried_twice_does_not_beat_the_players_own() {
        const ZAC: i64 = 154;
        let mut c = Case { opponent: None, allies: vec![202, 53], ..Case::new() }; // Jhin, Blitzcrank
        c.taken.clear();
        c.lane.push(LaneChampion { id: ZAC, win_rate: 0.545, pick_rate: 0.006 });
        c.mastery = [(DARIUS, Mastery { level: 42, points: 437_000 }), (GAREN, Mastery { level: 7, points: 51_000 }),
            (ZAC, Mastery { level: 2, points: 6_000 })].into();
        c.recent = [(ZAC, 3)].into();
        let a = c.run();
        assert!([DARIUS, GAREN].contains(&a.best.unwrap().champion_id));
        assert!(!ids(&a.yours).contains(&ZAC));
    }

    #[test]
    fn names_the_worst_likely_opponent_until_one_is_picked() {
        let mut c = Case { opponent: None, ..Case::new() };
        c.taken.clear();
        let garen = c.run().yours.into_iter().find(|p| p.champion_id == GAREN).unwrap();
        assert_eq!(garen.worst.unwrap().champion_id, DARIUS);
        let known = Case::new().run().yours;
        assert!(known.iter().all(|p| p.worst.is_none() && !p.estimated));
    }

    #[test]
    fn team_needs_are_reported() {
        let a = Case { allies: vec![238, 157, 222], ..Case::new() }.run(); // Zed, Yasuo, Jinx
        let malphite = a.yours.iter().find(|p| p.champion_id == MALPHITE).unwrap();
        assert_eq!(malphite.fills, ["magic", "frontline"]);
    }

    #[test]
    fn enemy_lanes_are_estimated_together() {
        let p = |id, position: &str| DraftPlayer { champion_id: id, position: position.into(), is_local: false, position_estimated: false };
        let rates = HashMap::from([
            (1, [0.6, 0.0, 0.4, 0.0, 0.0]), // mostly top, but...
            (2, [1.0, 0.0, 0.0, 0.0, 0.0]), // ...this one is only ever top
            (3, [0.0, 0.0, 0.9, 0.0, 0.1]),
        ]);
        let mut team = [p(1, ""), p(2, ""), p(0, "")];
        estimate_lanes(&mut team, &rates);
        assert_eq!(team.each_ref().map(|e| e.position.as_str()), ["middle", "top", ""]);
        assert!(team[0].position_estimated && !team[2].position_estimated);
        // A lane the client did report is kept and not given twice.
        let mut team = [p(1, ""), p(3, "middle")];
        estimate_lanes(&mut team, &rates);
        assert_eq!(team.each_ref().map(|e| e.position.as_str()), ["top", "middle"]);
        assert!(!team[1].position_estimated);
    }
}
