//! In-game numbers the Live Client API does not give directly: the full value
//! of the items in a bag, and how long an enemy summoner spell takes to come
//! back. Adapted from the calculations in victorcarmo2003's fork
//! (ishtartec/query-lol-desktop PR #9), without its native HUD.

use crate::models::Cooldown;
use serde::Deserialize;
use std::collections::HashMap;
use std::sync::{LazyLock, RwLock};

// --- Shared table (the same file the frontend imports) ---

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct GameTables {
    spell_cooldowns: HashMap<i64, f64>,
}

static TABLES: LazyLock<GameTables> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../../src/game-data.json")).expect("src/game-data.json is valid")
});

// --- Summoner spell cooldowns ---

const TELEPORT: i64 = 12;
const SMITE: i64 = 11;
/// When Teleport becomes Unleashed Teleport, in game time.
const UNLEASHED_AT: f64 = 600.0;
/// What the top lane quest takes off Unleashed Teleport. The game does not
/// report who has finished it.
const TOP_QUEST_CUT: f64 = 30.0;
/// Summoner spell haste of Ionian Boots of Lucidity, their upgrade, and the
/// Cosmic Insight rune.
const BOOTS_HASTE: [(i64, f64); 2] = [(3158, 10.0), (3171, 20.0)];
const INSIGHT_HASTE: f64 = 18.0;

/// Whether a top laner has finished the lane quest, worked out from the
/// points: 1200, of which being in lane gives some 0.95 to 1.85 a second
/// from 1:05 on, turret plates included.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Quest { No, Maybe, Done }

pub fn top_quest(game_time: f64, level: i64, cs: i64, takedowns: i64, turrets: i64, epics: i64) -> Quest {
    let in_lane = (game_time - 65.0).max(0.0);
    let earned = (2 * cs + 15 * takedowns + 50 * turrets + 30 * epics) as f64;
    // Only the quest lifts the level cap past 18.
    if level > 18 || earned + 0.95 * in_lane >= 1200.0 { Quest::Done }
        else if earned + 1.85 * in_lane >= 1200.0 { Quest::Maybe }
        else { Quest::No }
}

/// Cooldown of a spell used now, or None for the ones not worth timing
/// (Smite, unknown). `inspiration` is whether the player has that rune tree.
pub fn spell_cooldown(spell: i64, level: i64, items: &[i64], inspiration: bool, quest: Quest, game_time: f64) -> Option<Cooldown> {
    if spell == SMITE { return None; }
    let unleashed = spell == TELEPORT && game_time >= UNLEASHED_AT;
    let base = if unleashed {
        // 330 s at level 1 down to 240 s at level 18.
        330.0 - 90.0 * (level.clamp(1, 18) - 1) as f64 / 17.0
    } else {
        *TABLES.spell_cooldowns.get(&spell)?
    };
    let boots = BOOTS_HASTE.iter().filter(|(id, _)| items.contains(id)).map(|(_, haste)| *haste).fold(0.0, f64::max);
    let with = |cut: f64, haste: f64| (base - cut) * 100.0 / (100.0 + haste);
    let cut = |done: bool| if unleashed && done { TOP_QUEST_CUT } else { 0.0 };
    let (sure, best) = (cut(quest == Quest::Done), cut(quest != Quest::No));
    Some(Cooldown {
        full: with(sure, boots),
        earliest: with(best, if inspiration { boots + INSIGHT_HASTE } else { boots }),
        with_rune: inspiration.then(|| with(sure, boots + INSIGHT_HASTE)),
    })
}

// --- Full item prices ---

static ITEM_TOTALS: LazyLock<RwLock<HashMap<i64, f64>>> = LazyLock::new(Default::default);

/// What an item is worth in full. The Live Client's own `price` is only the
/// cost of the last combine (325 for a 3000 gold Kraken Slayer), so it is
/// just the fallback while the catalog has not loaded.
pub fn item_value(id: i64, combine_price: f64) -> f64 {
    ITEM_TOTALS.read().unwrap().get(&id).copied().unwrap_or(combine_price)
}

/// Loads the item catalog once at startup, retrying while there is no network.
pub async fn load_catalog() {
    loop {
        match fetch_catalog().await {
            Ok(items) if !items.is_empty() => {
                log::info!("Item catalog loaded: {} items", items.len());
                *ITEM_TOTALS.write().unwrap() = items;
                return;
            }
            Ok(_) => log::warn!("Item catalog came back empty"),
            Err(e) => log::warn!("Item catalog not loaded: {}", e),
        }
        tokio::time::sleep(std::time::Duration::from_secs(30)).await;
    }
}

async fn fetch_catalog() -> Result<HashMap<i64, f64>, reqwest::Error> {
    const CDN: &str = "https://ddragon.leagueoflegends.com";
    let versions: Vec<String> = reqwest::get(format!("{CDN}/api/versions.json")).await?.json().await?;
    let Some(version) = versions.first() else { return Ok(Default::default()) };
    let raw: serde_json::Value = reqwest::get(format!("{CDN}/cdn/{version}/data/en_US/item.json")).await?.json().await?;
    Ok(raw["data"].as_object().into_iter().flatten()
        .filter_map(|(id, item)| Some((id.parse().ok()?, item["gold"]["total"].as_f64()?)))
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn flash_with_lucidity_and_insight() {
        let cd = spell_cooldown(4, 10, &[3158], true, Quest::No, 900.0).unwrap();
        assert!((cd.full - 300.0 * 100.0 / 110.0).abs() < 0.01);
        assert!((cd.earliest - 300.0 * 100.0 / 128.0).abs() < 0.01);
        assert!(cd.with_rune.is_some());
    }

    #[test]
    fn unleashed_teleport_scales_with_level() {
        let early = spell_cooldown(TELEPORT, 1, &[], false, Quest::No, 300.0).unwrap();
        let lvl1 = spell_cooldown(TELEPORT, 1, &[], false, Quest::No, 700.0).unwrap();
        let lvl18 = spell_cooldown(TELEPORT, 18, &[], false, Quest::Done, 1800.0).unwrap();
        assert_eq!(early.full, TABLES.spell_cooldowns[&TELEPORT]);
        assert_eq!(lvl1.full, 330.0);
        assert_eq!(lvl18.full, 240.0 - TOP_QUEST_CUT);
    }

    #[test]
    fn smite_is_not_timed() {
        assert!(spell_cooldown(SMITE, 5, &[], false, Quest::No, 100.0).is_none());
    }

    #[test]
    fn item_value_falls_back_to_combine_price() {
        assert_eq!(item_value(-1, 325.0), 325.0);
    }
}
