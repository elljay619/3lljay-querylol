// Pick and ban suggestions in champion select. The ranking comes from
// advisor.rs; this file only shows it. Adapted from victorcarmo2003's fork
// (ishtartec/query-lol-desktop PR #9), English only; the bans are this fork's.
import type { ReactNode } from "react";
import type { ChampionMap } from "./recordings";
import "./pick-advisor.css";

interface Pick {
  champion_id: number;
  win_rate: number;
  games: number;
  estimated: boolean;
  worst: { champion_id: number; win_rate: number } | null;
  overall: number;
  mastery_level: number;
  mastery_points: number;
  recent_games: number;
  fills: string[];
}

export interface BanPick {
  champion_id: number;
  pick_rate: number;
  win_rate: number;
  beats: { champion_id: number; win_rate: number; games: number; sure: boolean } | null;
  score: number;
}

export interface PickAdvice {
  rank: string;
  position: string;
  opponent: number | null;
  opponent_estimated: boolean;
  likely: { champion_id: number; pick_rate: number }[];
  best: Pick | null;
  yours: Pick[];
  counters: Pick[];
  strongest: Pick[];
  current: Pick | null;
  swap: { from: Pick; to: Pick } | null;
  mastery_loaded: boolean;
  bans?: BanPick[];
  duo?: DuoAdvice | null;
}

export interface DuoPick {
  champion_id: number;
  win_rate: number;
  games: number;
  together: number;
  yours: boolean;
  mastery_points: number;
}

export interface DuoAdvice { adc: number; picks: DuoPick[] }

const LANE: Record<string, string> = { top: "top", jungle: "jungle", mid: "mid", adc: "bot", support: "support" };
const FILLS: Record<string, string> = {
  magic: "Brings magic damage", physical: "Brings physical damage", frontline: "Brings a frontline",
  engage: "Brings engage", peel: "Brings peel", sustain: "Brings healing", cc: "Brings crowd control",
};
const RANK: Record<string, string> = {
  iron: "Iron", bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum",
  emerald: "Emerald", diamond: "Diamond", master_plus: "Master or above",
};

const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`;
const tone = (wr: number) => wr >= 0.51 ? "pa-good" : wr < 0.49 ? "pa-bad" : "";

function points(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
}

function experience(p: Pick, masteryLoaded: boolean): string {
  if (p.mastery_points > 0) return `Mastery ${p.mastery_level} · ${points(p.mastery_points)}`;
  if (p.recent_games > 0) return p.recent_games === 1 ? "1 recent game" : `${p.recent_games} recent games`;
  return masteryLoaded ? "You never played it" : "";
}

function useIcons(champions: ChampionMap, iconUrl: (key: string) => string) {
  const name = (id: number) => champions[id]?.name ?? "...";
  const icon = (id: number, size: number) => champions[id]
    ? <img src={iconUrl(champions[id].key)} alt="" width={size} height={size} />
    : <span className="pa-noicon" style={{ width: size, height: size }} />;
  return { name, icon };
}

export function PickAdvisor({ advice, champions, iconUrl, splashUrl, onPick }: {
  advice: PickAdvice; champions: ChampionMap;
  iconUrl: (key: string) => string; splashUrl: (key: string) => string;
  onPick: (championId: number) => void;
}) {
  const { name, icon } = useIcons(champions, iconUrl);
  const lane = LANE[advice.position] ?? advice.position;
  const known = advice.opponent !== null;
  const rival = known ? name(advice.opponent!) : "";
  const rate = (p: Pick) => (
    <span className={`pa-wr ${tone(p.win_rate)}`} title={
      [known ? `Against ${rival}` : "Average against the most common enemies in the lane",
        `${p.games.toLocaleString()} games${p.estimated ? " (few: an estimate)" : ""}`,
        `${pct(p.overall)} against everyone`].join(" · ")}>
      {p.estimated && "≈"}{pct(p.win_rate)}
    </span>
  );

  const { current, swap, best } = advice;
  const versus: ReactNode = known ? <>against <b>{rival}</b></> : "against the most common enemies";
  let verdict: ReactNode = null;
  if (swap) {
    verdict = <><b>{name(swap.from.champion_id)}</b> struggles {versus} ({pct(swap.from.win_rate, 0)}). You also play <b>{name(swap.to.champion_id)}</b>, which does better: {pct(swap.to.win_rate, 0)}.</>;
  } else if (current) {
    const how = current.win_rate >= 0.51 ? "does well" : current.win_rate < 0.49 ? "struggles" : "is even";
    verdict = <><b>{name(current.champion_id)}</b> {how} {versus} ({pct(current.win_rate, 0)}).</>;
  }

  /** Why the headline is the headline, in the player's terms. */
  const why = (p: Pick) => {
    const yours = p.mastery_points >= 50_000 ? "You know this one well. " : p.mastery_points >= 10_000 ? "You already play this one. " : "";
    return <>
      {yours}Wins {pct(p.win_rate)} {versus}{p.estimated ? ", an estimate: there are few games." : "."}
      {p.worst && p.worst.win_rate < 0.49 && <> Careful with <b>{name(p.worst.champion_id)}</b>: {pct(p.worst.win_rate, 0)}.</>}
    </>;
  };

  const row = (p: Pick, value: ReactNode) => (
    <button type="button" key={p.champion_id} className="pa-row" onClick={() => onPick(p.champion_id)}>
      {icon(p.champion_id, 34)}
      <span className="pa-row-text">
        <span className="pa-row-name">{name(p.champion_id)}</span>
        <span className="pa-row-sub">{experience(p, advice.mastery_loaded)}</span>
      </span>
      {value}
    </button>
  );
  // The headline is not repeated in the lists.
  const group = (title: string, hint: string, picks: Pick[], empty: string, value = rate) => {
    const list = picks.filter(p => p.champion_id !== best?.champion_id).slice(0, 4);
    return (
      <div className="pa-group">
        <h4 className="q-label">{title}</h4>
        <p className="pa-hint">{hint}</p>
        {list.length > 0 ? list.map(p => row(p, value(p))) : <p className="pa-empty">{empty}</p>}
      </div>
    );
  };
  const overall = (p: Pick) => <span className={`pa-wr ${tone(p.overall)}`} title="Win rate in this lane, against everyone">{pct(p.overall)}</span>;

  // With the team's ADC known, a support player sees who pairs best with them.
  const duo = advice.duo && advice.duo.picks.length > 0 ? (() => {
    const adc = name(advice.duo!.adc);
    const picks = current ? advice.duo!.picks.filter(p => p.champion_id !== current.champion_id).slice(0, 4) : advice.duo!.picks;
    const mine = current && advice.duo!.picks.find(p => p.champion_id === current.champion_id);
    const together = (v: number) => Math.abs(v) >= 0.005
      ? <span className={`pa-duo-syn ${v > 0 ? "pa-good" : "pa-bad"}`}>{v > 0 ? "+" : "−"}{(Math.abs(v) * 100).toFixed(1)}</span> : null;
    return (
      <div className="pa-duo">
        <h4 className="q-label">With your {icon(advice.duo!.adc, 18)} {adc}</h4>
        <p className="pa-hint">
          {mine ? <>{name(mine.champion_id)} + {adc}: <span className={tone(mine.win_rate)}>{pct(mine.win_rate)}</span> together{mine.together >= 0.005 ? ", they work well together" : mine.together <= -0.005 ? ", below what each does alone" : ""}. </> : null}
          Win rate of the pair · <span className="pa-good">+</span> / <span className="pa-bad">−</span> points the pair wins beyond each champion alone
        </p>
        <div className="pa-chips">
          {picks.map(p => (
            <button type="button" key={p.champion_id} className={`pa-chip ${p.yours ? "pa-chip-yours" : ""}`} onClick={() => onPick(p.champion_id)}
              title={`${p.games.toLocaleString()} games together${p.yours ? " · one of yours" : ""}`}>
              {icon(p.champion_id, 24)} {name(p.champion_id)} <span className={`pa-wr ${tone(p.win_rate)}`}>{pct(p.win_rate)}</span>{together(p.together)}
            </button>
          ))}
        </div>
      </div>
    );
  })() : null;

  // Something is hovered: its build is on screen, so only say if it is a good
  // idea and offer the way out.
  if (current) {
    const options = [...(swap ? [swap.to] : []), ...advice.yours, ...advice.counters]
      .filter((p, i, all) => all.findIndex(o => o.champion_id === p.champion_id) === i).slice(0, 4);
    return (
      <section className={`pa pa-compact ${swap ? "pa-warn" : ""}`} aria-label="Champion suggestions">
        <p className="pa-verdict">{verdict}</p>
        <div className="pa-chips">
          {options.map(p => (
            <button type="button" key={p.champion_id} className={`pa-chip ${p.champion_id === swap?.to.champion_id ? "is-main" : ""}`}
              onClick={() => onPick(p.champion_id)}>
              {icon(p.champion_id, 24)} {name(p.champion_id)} {rate(p)}
            </button>
          ))}
        </div>
        {duo}
      </section>
    );
  }

  return (
    <section className="pa" aria-label="Champion suggestions">
      <header className="pa-head">
        <div>
          <h3>Who to pick: {lane}</h3>
          <p className="pa-source">{known ? `Worked out against ${rival}` : "Changes once your lane opponent picks"} · {RANK[advice.rank] ?? advice.rank} data, worldwide</p>
        </div>
        {known ? (
          <span className="pa-rival">against {icon(advice.opponent!, 22)} <b>{rival}</b>{advice.opponent_estimated && " (likely lane)"}</span>
        ) : advice.likely.length > 0 && (
          <span className="pa-rival" title="How often each one shows up in this lane">
            Most common in the lane:
            {advice.likely.map(o => <span key={o.champion_id} className="pa-likely" title={name(o.champion_id)}>{icon(o.champion_id, 22)} {pct(o.pick_rate, 0)}</span>)}
          </span>
        )}
      </header>

      {best && (
        <div className="pa-best">
          {champions[best.champion_id] && <div className="pa-best-art" style={{ backgroundImage: `url(${splashUrl(champions[best.champion_id].key)})` }} />}
          <div className="pa-best-body">
            <span className="q-label">{!advice.yours.some(p => p.champion_id === best.champion_id) && !swap ? "Best pick"
              : known ? `Your best against ${rival}` : "Safe pick among yours"}</span>
            <h2>{name(best.champion_id)}</h2>
            <p className="pa-best-why">
              {verdict ?? why(best)}
            </p>
            <div className="pa-tags">
              {experience(best, advice.mastery_loaded) && <span>{experience(best, advice.mastery_loaded)}</span>}
              {best.fills.map(f => <span key={f}>{FILLS[f] ?? f}</span>)}
            </div>
          </div>
          <div className="pa-best-side">
            <span className="pa-best-wr">{rate(best)}</span>
            <button type="button" className="q-btn q-btn-primary" onClick={() => onPick(best.champion_id)}>Select</button>
          </div>
        </div>
      )}

      <div className="pa-groups">
        {group("Your champions", known ? `Win rate against ${rival}` : "Win rate against the most common", advice.yours, "None of yours has mastery in this lane.")}
        {group(known ? `Beat ${rival}` : "Beat the most common", "Even if you do not play them", advice.counters, "No other with a clear edge.")}
        {group("Strongest this patch", "Win rate in the lane against everyone", advice.strongest, "No data right now.", overall)}
      </div>
      {duo}
    </section>
  );
}

/** Who to ban, for the player's own champions in their lane. */
export function BanAdvisor({ bans, lane, champions, iconUrl, onBan }: {
  bans: BanPick[]; lane: string; champions: ChampionMap;
  iconUrl: (key: string) => string; onBan: (championId: number) => void;
}) {
  const { name, icon } = useIcons(champions, iconUrl);
  const judged = [...new Set(bans.map(b => b.beats?.champion_id).filter((id): id is number => !!id))];
  const forWhom = judged.length === 1 ? `Against your ${name(judged[0])}`
    : judged.length > 1 ? `Against your ${judged.map(name).join(", ")}`
    : "Strongest in the lane (no champion of yours to judge by)";
  return (
    <div className="pa-bans">
      <h4 className="cs-team-label cs-team-enemy">Suggested bans</h4>
      <p className="pa-hint">{forWhom} · {LANE[lane] ?? lane} lane. Hover your pick to tune it.</p>
      {bans.map(b => (
        <button type="button" key={b.champion_id} className="pa-row" onClick={() => onBan(b.champion_id)}
          title={`Shows up in ${pct(b.pick_rate)} of games in this lane · ${pct(b.win_rate)} win rate there${b.beats && !b.beats.sure ? " · few games of this matchup: an estimate" : ""}`}>
          {icon(b.champion_id, 34)}
          <span className="pa-row-text">
            <span className="pa-row-name">{name(b.champion_id)}</span>
            <span className="pa-row-sub">
              {b.beats
                ? <>{judged.length > 1 ? `Your ${name(b.beats.champion_id)}: ` : "You win "}
                    <span className={tone(b.beats.win_rate)}>{b.beats.sure ? "" : "≈"}{pct(b.beats.win_rate, 1)}</span>
                    {` · ${b.beats.games.toLocaleString()} games · ${pct(b.pick_rate, 0)} of games`}</>
                : `${pct(b.win_rate, 1)} WR · ${pct(b.pick_rate, 0)} picked`}
            </span>
          </span>
          <span className="ban-threat">Ban</span>
        </button>
      ))}
    </div>
  );
}
