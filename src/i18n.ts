// Interface translation for 3lljay's QueryLoL.
//
// The upstream code is English and keeps being updated, so the translation
// is applied to the rendered page instead of to the components: a
// MutationObserver rewrites text nodes and a few attributes from a dictionary
// (exact strings, then templates with {0}-style holes). This keeps the
// upstream files almost untouched, so merging its updates stays easy; a new
// upstream string simply shows in English until it is added here.
// Champion, item, rune and summoner spell names come from Data Dragon's
// fr_FR data, matched against en_US.

export type Lang = "en" | "fr";

const LANG_KEY = "lang";

export function getLang(): Lang {
  const v = localStorage.getItem(LANG_KEY);
  if (v === "en" || v === "fr") return v;
  return navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function setLang(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  // Text already rewritten cannot be told apart from text React wrote, so a
  // reload is the clean way back to English (and to French). The overlay
  // window reloads through the storage event below.
  window.location.reload();
}

// ---------------------------------------------------------------------------
// Dictionary: exact strings (trimmed)
// ---------------------------------------------------------------------------

const FR: Record<string, string> = {
  // Navigation, header, phases
  "Lobby": "Accueil",
  "Champion select": "Sélection",
  "In game": "En jeu",
  "Post-game": "Après-match",
  "Screens": "Écrans",
  "Follow the game": "Suivre la partie",
  "Switch to the new phase's screen automatically when the phase changes": "Passer automatiquement à l'écran de la nouvelle phase quand elle change",
  "Nothing to show yet in this session": "Rien à afficher pour l'instant dans cette session",
  "No champion select yet in this session": "Pas encore de sélection des champions dans cette session",
  "No game yet in this session": "Pas encore de partie dans cette session",
  "No finished game yet in this session": "Pas encore de partie terminée dans cette session",
  "current phase": "phase en cours",
  "Looking for the League client": "Recherche du client League",
  "Scanning for League Client": "Recherche du client League",
  "Auto-builds · Counters · Pick recommendations": "Builds auto · Counters · Recommandations de picks",
  "Optimal runes, spells & items — auto-applied": "Runes, sorts et objets optimaux, appliqués automatiquement",
  "Counter-based pick & ban suggestions": "Suggestions de picks et de bans selon les counters",
  "Post-game analysis with MVP & stats": "Analyse d'après-match avec MVP et statistiques",
  "Update & Restart": "Mettre à jour et redémarrer",
  "Updating...": "Mise à jour…",
  "Waiting for champion select...": "En attente de la sélection des champions…",

  // Settings
  "Settings": "Paramètres",
  "Language": "Langue",
  "Queue and champion select": "File d'attente et sélection",
  "Match found notification": "Notification de partie trouvée",
  "While the app is in the background": "Quand l'appli est en arrière-plan",
  "Auto-apply build": "Appliquer le build automatiquement",
  "Runes, spells and items when you lock in": "Runes, sorts et objets dès que vous verrouillez",
  "Voice cues": "Annonces vocales",
  "Recall ready, objective spawns, wards": "Retour possible, apparition des objectifs, balises",
  "Flash key": "Touche du Saut éclair",
  "Read from your recent games": "Déduit de vos parties récentes",
  "Keep OP.GG's order": "Garder l'ordre d'OP.GG",
  "Overlay": "Overlay",
  "hold TAB": "maintenir TAB",
  "Overlay position": "Position de l'overlay",
  "Top-left": "En haut à gauche",
  "Top-right": "En haut à droite",
  "Bottom-left": "En bas à gauche",
  "Bottom-right": "En bas à droite",
  "Center": "Centre",
  "Recording": "Enregistrement",
  "Record games": "Enregistrer les parties",
  "Keeps the last 10 · about 1.6 GB each": "Garde les 10 dernières · environ 1,6 Go chacune",
  "Region": "Région",
  "for OP.GG data": "pour les données OP.GG",
  "Off": "Désactivé",

  // Common words
  "Your team": "Votre équipe",
  "Enemy team": "Équipe ennemie",
  "Victory": "Victoire",
  "Defeat": "Défaite",
  "Win": "Victoire",
  "Loss": "Défaite",
  "You": "Vous",
  "you": "vous",
  "Your": "Votre",
  "Ally": "Allié",
  "Enemy": "Ennemi",
  "Unknown": "Inconnu",
  "Loading": "Chargement",
  "Done": "Terminé",
  "Start": "Début",
  "All": "Tous",
  "Today": "Aujourd'hui",
  "more": "de plus",
  "available": "disponible",
  "games": "parties",
  "games ·": "parties ·",
  "gold": "or",
  "streak": "série",
  "Role": "Rôle",
  "Spell": "Sort",
  "Buy": "Acheter",
  "Use it": "Utiliser",
  "Show less": "Afficher moins",
  "Show fewer": "Afficher moins",
  "CS/min": "CS/min",
  "Data Dragon version:": "Version de Data Dragon :",
  "Mark": "Marquer",
  "Close profile": "Fermer le profil",
  "Player profile": "Profil du joueur",
  "Loading player profile…": "Chargement du profil…",
  "No match history available": "Aucun historique disponible",
  "← Back": "← Retour",
  "Back": "Retour",

  // Positions and queues
  "Top": "Top",
  "Jungle": "Jungle",
  "Mid": "Mid",
  "Bot": "Bot",
  "Support": "Support",
  "ALL ROLES": "TOUS LES RÔLES",
  "Ranked": "Classée",
  "Ranked Solo": "Classée solo",
  "Ranked Flex": "Classée flexible",
  "Normal": "Normale",
  "Normal Draft": "Normale (draft)",
  "Normal Blind": "Normale (aveugle)",
  "Quickplay": "Partie rapide",
  "Practice": "Entraînement",
  "Practice Tool": "Outil d'entraînement",
  "Queue filter": "Filtre de file",

  // Champion select
  "Recommended": "Recommandés",
  "ARAM Bench": "Banc ARAM",
  "Swap this champion in": "Échanger contre ce champion",
  "Pick a champion...": "Choisissez un champion…",
  "Waiting for picks...": "En attente des picks…",
  "Suggested bans": "Bans suggérés",
  "Bans": "Bans",
  "vs": "vs",
  "Applied to client": "Appliqué au client",
  "Apply": "Appliquer",
  "Apply this build": "Appliquer ce build",
  "Fetching optimal build...": "Recherche du build optimal…",
  "Your champion's win rate against this pick (OP.GG)": "Taux de victoire de votre champion contre ce pick (OP.GG)",
  "Estimated from power curves: OP.GG has too few games for this matchup": "Estimé d'après les courbes de puissance : OP.GG a trop peu de parties pour ce matchup",
  "RECOMMENDED BUILD": "BUILD RECOMMANDÉ",
  "ALT PATHS": "AUTRES CHEMINS",
  "Adjusted for your lane opponent": "Ajusté à votre adversaire de lane",
  "Share of builds: all games → this matchup": "Part des builds : toutes les parties → ce matchup",
  "Players build the same as in any other matchup.": "Les joueurs buildent comme dans n'importe quel autre matchup.",
  "Keystone": "Rune principale",
  "Boots": "Bottes",
  "Popular": "Populaire",
  "Best WR": "Meilleur WR",
  "Lane plan": "Plan de lane",
  "Level plan": "Plan par niveau",
  "Matchup": "Matchup",
  "+ Note": "+ Note",
  "Write a note for this matchup; it shows here next time": "Écrivez une note pour ce matchup ; elle s'affichera ici la prochaine fois",
  "Your comp": "Votre compo",
  "You vs their team": "Vous contre leur équipe",
  "Early": "Début",
  "Late": "Fin",
  "Physical": "Physique",
  "Magic": "Magique",
  "True": "Brut",
  "magic": "magiques",
  "physical ·": "physiques ·",
  "Heavy AD": "Très AD",
  "Heavy AP": "Très AP",
  "Mixed": "Mixte",
  "AD diversity": "Diversité AD",
  "AP diversity": "Diversité AP",
  "hard CC": "CC dur",
  "Shields": "Boucliers",
  "Antiheal": "Anti-soin",
  "Anti-Shield": "Anti-bouclier",
  "Enemy MR": "RM ennemie",
  "Enemy armor": "Armure ennemie",
  "Your MR": "Votre RM",
  "Your armor": "Votre armure",
  "Armor": "Armure",
  "Magic Resist": "Résistance magique",
  "Health": "PV",
  "Tenacity": "Ténacité",
  "Attack Speed": "Vitesse d'attaque",
  "Ability Haste": "Accélération de compétence",
  "Move Speed": "Vitesse de déplacement",
  "Adaptive Force": "Force adaptative",
  "Health Scaling": "PV (progressifs)",
  "Cost": "Coût",
  "Range": "Portée",
  "Burst comp — pick threats and end fights fast": "Compo burst : éliminez les menaces et finissez les combats vite",
  "No frontline — carries exposed in teamfights": "Pas de frontline : carries exposés en teamfight",
  "No reliable engage — wait for enemy initiation": "Pas d'engage fiable : attendez l'initiation ennemie",
  "Scaling carries with no peel — vulnerable to dive": "Carries qui scalent sans peel : vulnérables au dive",
  "Invisibility threats — clear enemy traps after lvl 9": "Menaces d'invisibilité : nettoyez les pièges ennemis après le niveau 9",
  "Invisibility threats — clear enemy wards & trinkets": "Menaces d'invisibilité : nettoyez les balises et trinkets ennemis",
  "Favorable matchup — play confidently": "Matchup favorable : jouez en confiance",
  "Unfavorable matchup — play safe and outfarm": "Matchup défavorable : jouez prudemment et farmez plus",
  "Skill matchup — punish mistakes": "Matchup de skill : punissez les erreurs",
  "Even early — skill matchup": "Début équilibré : matchup de skill",
  "Even mid game — focus on objectives": "Milieu de partie équilibré : concentrez-vous sur les objectifs",
  "Slight early advantage — look for trades": "Léger avantage en début de partie : cherchez les échanges",
  "Slight early disadvantage — trade carefully": "Léger désavantage en début de partie : échangez prudemment",
  "Strong mid game — roam and skirmish": "Milieu de partie fort : roamez et escarmouchez",
  "Enemy stronger mid game — avoid solo fights": "Ennemi plus fort en milieu de partie : évitez les combats en solo",
  "Enemy outscales — press your lead early": "L'ennemi scale mieux : exploitez votre avance tôt",
  "You outscale — survive early, win late": "Vous scalez mieux : survivez au début, gagnez en fin de partie",
  "You win early — snowball your advantage": "Vous gagnez le début : faites boule de neige",
  "Enemy spike": "Pic ennemi",
  "Enemy spike window.": "Fenêtre de pic ennemi.",
  "spike at": "pic au niveau",
  "Ult ready": "Ulti prêt",
  "Ults ready": "Ultis prêts",
  "Ult rank 2": "Ulti rang 2",
  "R rank 2": "R rang 2",
  "R rank 3": "R rang 3",
  "Item 2 spike": "Pic au 2ᵉ objet",
  "Lvl 2 spike": "Pic niveau 2",
  "Lvl 3 spike": "Pic niveau 3",
  "Lvl 2 all-in": "All-in niveau 2",
  "Lvl 3 kill": "Kill niveau 3",
  "Respect lvl 3": "Respectez le niveau 3",
  "Respect their R": "Respectez leur R",
  "Watch their R": "Surveillez leur R",
  "Avoid their ult": "Évitez leur ulti",
  "Ultra-safe": "Ultra prudent",
  "Vision": "Vision",
  "vs average": "vs moyenne",
  "vs role average": "vs moyenne du rôle",
  "Place wards": "Posez des balises",
  "Stealth Ward": "Balise furtive",
  "Oracle Lens": "Lentille d'oracle",
  "Farsight Alteration": "Altération de longue-vue",
  "1 charge, places a stealth ward (90s vision)": "1 charge, pose une balise furtive (90 s de vision)",
  "Reveals & disables nearby invisible wards & traps": "Révèle et désactive les balises et pièges invisibles proches",
  "Long-range scouting ward that doesn't grant vision around it": "Balise de reconnaissance à longue portée qui ne donne pas de vision autour d'elle",
  "Long-range matchup — scout safely from distance": "Matchup à distance : repérez de loin en sécurité",

  // Lobby: daily summary, pool, goals, LP, history
  "LP today": "LP aujourd'hui",
  "LP progress": "Progression LP",
  "· consider a break": "· pensez à faire une pause",
  "Champion pool": "Pool de champions",
  "Core": "Piliers",
  "Consider dropping": "À mettre de côté",
  "No verdict yet": "Pas encore de verdict",
  "without a verdict.": "sans verdict.",
  "Early results above your average. A few more games will confirm it.": "Premiers résultats au-dessus de votre moyenne. Quelques parties de plus le confirmeront.",
  "Not enough games on one champion to tell form from luck.": "Pas assez de parties sur un même champion pour distinguer la forme de la chance.",
  "Closest to baseline:": "Le plus proche de la référence :",
  "best game": "meilleure partie",
  "Areas to improve": "Points à améliorer",
  "Consider taking a 30-minute break before queueing again.": "Pensez à faire une pause de 30 minutes avant de relancer.",
  "losses in a row in ranked": "défaites d'affilée en classée",
  "Goal": "Objectif",
  "Goal metric": "Statistique visée",
  "Set goal": "Fixer un objectif",
  "Save goal": "Enregistrer l'objectif",
  "Pick one thing to work on. Each ranked or normal game is checked against it.": "Choisissez un point à travailler. Chaque partie classée ou normale est évaluée par rapport à lui.",
  "No games with this goal in the last 7 days yet.": "Aucune partie avec cet objectif ces 7 derniers jours.",
  "Deaths": "Morts",
  "Kill participation": "Participation aux kills",
  "Damage share": "Part des dégâts",
  "Vision score/min": "Score de vision/min",
  "Recent matches": "Parties récentes",
  "Win rate": "Taux de victoire",
  "Perfect": "Parfait",
  "Triple": "Triple",
  "Quadra": "Quadra",
  "Penta": "Penta",
  "HIGH WR": "WR ÉLEVÉ",

  // In game
  "Game state": "État de la partie",
  "Game time": "Temps de jeu",
  "Team gold": "Or des équipes",
  "Objectives": "Objectifs",
  "Waiting for the game to load…": "En attente du chargement de la partie…",
  "Waiting for game data...": "En attente des données de la partie…",
  "· game over": "· partie terminée",
  "Blue side": "Côté bleu",
  "Red side": "Côté rouge",
  "Gold difference with your lane opponent": "Écart d'or avec votre adversaire de lane",
  "Gold advantage": "Avance en or",
  "Dragon Soul": "Âme du dragon",
  "Drake": "Dragon",
  "Dragon": "Dragon",
  "Elder": "Dragon ancestral",
  "Baron": "Baron",
  "Herald": "Héraut",
  "Rift Herald": "Héraut de la Faille",
  "Elder Dragon": "Dragon ancestral",
  "Voidgrubs": "Larves du Néant",
  "Inhibitor": "Inhibiteur",
  "CONSIDER": "À ENVISAGER",
  "Up": "Disponible",

  // Post-game
  "Match summary": "Résumé du match",
  "MVP of your team": "MVP de votre équipe",
  "Scoreboard": "Tableau des scores",
  "· gold marks the best in each team": "· l'or indique le meilleur de chaque équipe",
  "Bar metric": "Statistique des barres",
  "Damage": "Dégâts",
  "Gold": "Or",
  "Share": "Part",
  "Share of the team's damage": "Part des dégâts de l'équipe",
  "KP": "KP",
  "CS": "CS",
  "Items": "Objets",
  "DMG share": "Part des dégâts",
  "Damage dealt": "Dégâts infligés",
  "Damage taken": "Dégâts subis",
  "Damage/min": "Dégâts/min",
  "Gold/min": "Or/min",
  "Vision/min": "Vision/min",
  "vision/min": "vision/min",
  "absorbs": "absorbe",
  "Mistakes to review": "Erreurs à revoir",
  "Performance ·": "Performance ·",
  "Per 1k gold": "Pour 1 000 d'or",

  // Recordings
  "Recordings": "Enregistrements",
  "Game recording": "Enregistrement de la partie",
  "Watch recording": "Voir l'enregistrement",
  "Watch the recording of this game": "Voir l'enregistrement de cette partie",
  "Your game is ready to watch": "Votre partie est prête à être visionnée",
  "This game is being recorded": "Cette partie est en cours d'enregistrement",
  "The last game wasn't fully recorded": "La dernière partie n'a pas été entièrement enregistrée",
  "Recording is off. Turn on Record games to capture your next game.": "L'enregistrement est désactivé. Activez « Enregistrer les parties » pour capturer la prochaine.",
  "Turn on Record games to start.": "Activez « Enregistrer les parties » pour commencer.",
  "Every game is recorded automatically. Keep the ones worth reviewing.": "Chaque partie est enregistrée automatiquement. Gardez celles qui valent la peine d'être revues.",
  "Recordings you keep show up here and are never deleted automatically.": "Les enregistrements que vous gardez apparaissent ici et ne sont jamais supprimés automatiquement.",
  "Your next game will show up here.": "Votre prochaine partie apparaîtra ici.",
  "Select one to watch it": "Sélectionnez-en un pour le regarder",
  "Keep": "Garder",
  "Kept": "Gardé",
  "Keep recording": "Garder l'enregistrement",
  "Unkeep recording": "Ne plus garder l'enregistrement",
  "Kept: never deleted automatically": "Gardé : jamais supprimé automatiquement",
  "Kept. It will never be deleted automatically.": "Gardé. Il ne sera jamais supprimé automatiquement.",
  "· never deleted": "· jamais supprimés",
  "· oldest replaced first": "· les plus anciens remplacés d'abord",
  "recent games": "parties récentes",
  "used": "utilisés",
  "freed": "libérés",
  "Delete recording": "Supprimer l'enregistrement",
  "Recording deleted": "Enregistrement supprimé",
  "Interrupted": "Interrompu",
  "Open folder": "Ouvrir le dossier",
  "Show in Explorer": "Afficher dans l'Explorateur",
  "Show in Finder": "Afficher dans le Finder",
  "Recording player": "Lecteur d'enregistrement",
  "Close player": "Fermer le lecteur",
  "Play": "Lecture",
  "Pause": "Pause",
  "Playback speed": "Vitesse de lecture",
  "Back 5 seconds": "Reculer de 5 secondes",
  "Forward 5 seconds": "Avancer de 5 secondes",
  "Previous moment": "Moment précédent",
  "Next moment": "Moment suivant",
  "Key moments": "Moments clés",
  "Kills": "Kills",
  "Mistakes": "Erreurs",
  "First kill": "Premier kill",
  "Gold lead": "Avance en or",
  "Double kill": "Double kill",
  "Triple kill": "Triple kill",
  "Quadra kill": "Quadra kill",
  "Penta kill": "Penta kill",
  "Every kind of moment is filtered out.": "Tous les types de moments sont filtrés.",
  "No key moments were captured for this game. The timeline still works for scrubbing.": "Aucun moment clé n'a été capturé pour cette partie. La frise reste utilisable pour naviguer.",
  "This video can't be played. The file may have been moved or deleted.": "Impossible de lire cette vidéo. Le fichier a peut-être été déplacé ou supprimé.",
  "Export a clip": "Exporter un clip",
  "Mark a start and an end to save a clip you can share.": "Marquez un début et une fin pour enregistrer un clip à partager.",
  "Set start": "Définir le début",
  "Set end": "Définir la fin",
  "Clear clip": "Effacer le clip",
  "Export MP4": "Exporter en MP4",
  "Exporting…": "Export…",
  "Copied without re-encoding: starts on the keyframe up to 2 s before the start": "Copié sans réencodage : démarre sur l'image clé jusqu'à 2 s avant le début",
  "Screen Recording permission needed": "Autorisation d'enregistrement de l'écran requise",
  "Open System Settings": "Ouvrir les Réglages Système",
  "Windows": "Windows",
  "with": "avec",

  // Backend: key moments, events, mistakes
  "Kill": "Kill",
  "Assist": "Assistance",
  "You died": "Vous êtes mort",
  "Nexus destroyed": "Nexus détruit",
  "Ace": "Ace",
  "Double Kill": "Double kill",
  "Triple Kill": "Triple kill",
  "Quadra Kill": "Quadra kill",
  "Penta Kill": "Penta kill",
  "Multi Kill": "Multi kill",
  "First death before 3:00": "Première mort avant 3:00",
  "Gold in your pocket does nothing in a fight": "L'or en poche ne sert à rien en combat",
  "An early death costs the first levels and the lane": "Une mort précoce coûte les premiers niveaux et la lane",
  "Walked back into the same fight": "Retour dans le même combat",
  "Waves crashing without you are lost gold and experience": "Les vagues qui s'écrasent sans vous, c'est de l'or et de l'expérience perdus",
  "Your vision score did not move: no ward of yours was up": "Votre score de vision n'a pas bougé : aucune de vos balises n'était posée",

  // Summoner spells (Live Client raw names and display names)
  "Flash": "Saut éclair",
  "Ignite": "Embrasement",
  "Teleport": "Téléportation",
  "Smite": "Châtiment",
  "Heal": "Soins",
  "Barrier": "Barrière",
  "Exhaust": "Fatigue",
  "Cleanse": "Purge",
  "Ghost": "Fantôme",
  "Clarity": "Clarté",

  // Lane / jungle / support plans (champ select level plan and overlay)
  "ALL-IN with R": "ALL-IN avec R",
  "All-in with R": "All-in avec R",
  "All-in bot": "All-in bot",
  "ENGAGE + R": "ENGAGE + R",
  "Engage + peel": "Engage + peel",
  "Engage lvl 2": "Engage niveau 2",
  "Engage with ult": "Engagez avec l'ulti",
  "Backline + peel": "Backline + peel",
  "Backline peel": "Peel de la backline",
  "Cede minor obj": "Laissez les objectifs mineurs",
  "Cede prio": "Laissez la prio",
  "Counter-gank": "Contre-gank",
  "Defensive clear": "Clear défensif",
  "Defensive farm": "Farm défensif",
  "Defensive ward": "Balise défensive",
  "Dive + obj": "Dive + objectif",
  "Dragon prep": "Préparation du dragon",
  "End game": "Fin de partie",
  "Farm + prio": "Farm + prio",
  "Farm + split": "Farm + split",
  "Farm hidden": "Farmez caché",
  "Farm opposite side": "Farmez du côté opposé",
  "Farm safe": "Farmez prudemment",
  "Fight obj": "Combattez pour l'objectif",
  "First trade": "Premier échange",
  "Force 2v2": "Forcez le 2v2",
  "Force 5v5": "Forcez le 5v5",
  "Force baron": "Forcez le Baron",
  "Force elder": "Forcez l'ancestral",
  "Freeze + farm": "Freeze + farm",
  "Freeze + ward": "Freeze + balise",
  "Freeze near tower": "Freeze près de la tour",
  "Full clear": "Full clear",
  "Full clear +": "Full clear +",
  "Gank + contest": "Gank + contest",
  "Gank strong side": "Gankez le côté fort",
  "Gank with ult": "Gankez avec l'ulti",
  "Group for obj": "Groupez pour l'objectif",
  "Group safe": "Groupez prudemment",
  "Hold wave": "Gardez la vague",
  "Invade": "Invade",
  "Kite + peel": "Kite + peel",
  "Last-hit safe": "Last-hit prudent",
  "Mutual trade": "Échange mutuel",
  "Obj or dive": "Objectif ou dive",
  "Obj vision": "Vision des objectifs",
  "Open obj": "Ouvrez l'objectif",
  "Pathing + ward": "Pathing + balise",
  "Peel + flank": "Peel + flanc",
  "Peel / kite": "Peel / kite",
  "Peel only": "Peel uniquement",
  "Peel teamfight": "Peel en teamfight",
  "Pick + obj": "Pick + objectif",
  "Pick + peel": "Pick + peel",
  "Pick teamfight": "Pick puis teamfight",
  "Poke + wave": "Poke + vague",
  "Powerfarm": "Powerfarm",
  "Pressure bot": "Pression bot",
  "Protect ADC": "Protégez l'ADC",
  "Pure backline": "Backline pure",
  "Pure peel": "Peel pur",
  "Push + roam": "Push + roam",
  "Push + trade": "Push + échange",
  "Push prio": "Prio de push",
  "Push prio · roam": "Prio de push · roam",
  "Push wave": "Poussez la vague",
  "R rank 2 + obj": "R rang 2 + objectif",
  "Reactive picks": "Picks réactifs",
  "Roam + pick": "Roam + pick",
  "Roam + vision": "Roam + vision",
  "Roam mid": "Roam mid",
  "Rotate to obj": "Rotation vers l'objectif",
  "Scuttle + track": "Carapateur + suivi",
  "Set up Herald vision": "Préparez la vision du Héraut",
  "Setup baron": "Préparez le Baron",
  "Setup fights": "Préparez les combats",
  "Setup vision for first dragon": "Préparez la vision du premier dragon",
  "Side lane prio": "Prio en side lane",
  "Solokill": "Solokill",
  "Solokill + roam": "Solokill + roam",
  "Split or dive": "Split ou dive",
  "Teamfight": "Teamfight",
  "Teamfight only": "Teamfight uniquement",
  "Track + vision": "Suivi + vision",
  "Trade lvl 3": "Échange niveau 3",
  "Ult ready + obj": "Ulti prêt + objectif",
  "Wait for jungler": "Attendez le jungler",
  "Ward + peel": "Balise + peel",
  "Ward obj": "Balisez l'objectif",
  "Ward safe": "Balisez prudemment",
  "Wave + roam": "Vague + roam",
  "Ask for prio, don't reveal cooldowns without help.": "Demandez la prio, ne révélez pas vos cooldowns sans aide.",
  "Avoid all-ins without flash up — top deaths cost dragon tempo": "Évitez les all-ins sans Saut éclair : les morts au top coûtent le tempo du dragon",
  "Baron vision control, ping team to group.": "Contrôlez la vision du Baron, pinguez l'équipe pour grouper.",
  "Baron/elemental drake nearby — control pinks + wards.": "Baron ou dragon élémentaire proche : contrôlez pinks et balises.",
  "Behind the ADC, react to engage — don't open.": "Derrière l'ADC, réagissez à l'engage, n'ouvrez pas.",
  "Behind the carry, engage only reactively.": "Derrière le carry, n'engagez qu'en réaction.",
  "Behind the carry, only reactive peel.": "Derrière le carry, peel en réaction uniquement.",
  "Big lead — look for kills, roam mid after push.": "Grosse avance : cherchez les kills, roamez mid après avoir poussé.",
  "Both at lvl 3 — look for a short trade if the enemy misses a skill.": "Tous les deux niveau 3 : cherchez un échange court si l'ennemi rate un sort.",
  "Both have a spike here — only commit if their cooldowns are out or your jungler is close.": "Pic des deux côtés : n'engagez que si leurs cooldowns sont utilisés ou si votre jungler est proche.",
  "Both have ult — play reactive until they use theirs first.": "Ultis des deux côtés : jouez en réaction jusqu'à ce qu'ils utilisent le leur.",
  "Buy a control ward every back, ward objectives 30s before spawn": "Achetez une balise de contrôle à chaque retour, balisez les objectifs 30 s avant leur apparition",
  "Buy a control ward every recall, oracle lens after 9, sweep before objectives": "Une balise de contrôle à chaque retour, lentille d'oracle après le niveau 9, nettoyez avant les objectifs",
  "Buy control wards, use trinket on cooldown": "Achetez des balises de contrôle, utilisez le trinket dès qu'il est rechargé",
  "Clean clear to lvl 3 — set up a gank in the lane with prio.": "Clear propre jusqu'au niveau 3 : préparez un gank sur la lane qui a la prio.",
  "Clean last-hits, win the push to first item if possible.": "Last-hits propres, gagnez le push jusqu'au premier objet si possible.",
  "Clear without invading — don't give first blood to counter-jungle.": "Clearez sans invader : ne donnez pas le premier sang au contre-jungle.",
  "Contest scuttle, track the enemy jungler via wards.": "Disputez le carapateur, suivez le jungler ennemi avec des balises.",
  "Control baron vision, force obj — your lead scales.": "Contrôlez la vision du Baron, forcez l'objectif : votre avance grandit.",
  "Control vision around the major objective, look for picks first.": "Contrôlez la vision autour de l'objectif majeur, cherchez d'abord les picks.",
  "Counter-jungle when lanes have prio, take scuttle and rift Herald": "Contre-junglez quand les lanes ont la prio, prenez le carapateur et le Héraut",
  "Deep ward by their raptors / Krugs": "Balise profonde près de leurs raptors / Krugs",
  "Deep ward in their jungle entrance": "Balise profonde à l'entrée de leur jungle",
  "Deep wards, cede the wave, wait for jungler — don't die.": "Balises profondes, laissez la vague, attendez le jungler : ne mourez pas.",
  "Deep wards, track enemy jungler, avoid skirmishes.": "Balises profondes, suivez le jungler ennemi, évitez les escarmouches.",
  "Default lane control — ward bushes and objectives": "Contrôle de lane classique : balisez les buissons et les objectifs",
  "Defensive vision, react to enemy engage.": "Vision défensive, réagissez à l'engage ennemi.",
  "Defensive wards only, avoid skirmishes.": "Balises défensives uniquement, évitez les escarmouches.",
  "Defensive wards, cede prio, don't die.": "Balises défensives, laissez la prio, ne mourez pas.",
  "Dive towers in lanes ahead, secure dragon.": "Divez les tours des lanes en avance, sécurisez le dragon.",
  "Don't 1v1 lanes when behind — path to scuttle and reset tempo": "Pas de 1v1 en lane quand vous êtes en retard : allez au carapateur et réinitialisez le tempo",
  "Don't auto-attack into enemy engage range without flash up": "N'attaquez pas à portée d'engage ennemi sans Saut éclair",
  "Don't commit — cede if they threaten.": "N'engagez pas : cédez s'ils menacent.",
  "Don't fight without summs/ult unless you have prio + jungle nearby": "Ne combattez pas sans sorts d'invocateur ni ulti, sauf avec la prio et le jungler à côté",
  "Don't force dragon without team, farm to core items.": "Ne forcez pas le dragon sans l'équipe, farmez jusqu'aux objets principaux.",
  "Don't go alone — only fight with numbers favor.": "N'y allez pas seul : combattez seulement en supériorité numérique.",
  "Don't trade, protect the ADC in lane.": "N'échangez pas, protégez l'ADC en lane.",
  "Dragon pit + control ward on river": "Fosse du dragon + balise de contrôle dans la rivière",
  "Drop control ward in their bot/top river when ahead": "Posez une balise de contrôle dans leur rivière bot/top quand vous êtes en avance",
  "Drop yellow ward in tri/river while support roams": "Posez une balise jaune au tri-bush ou en rivière pendant que le support roame",
  "Elder/baron — commit, your lead decides late game.": "Ancestral ou Baron : engagez, votre avance décide de la fin de partie.",
  "Engage only when ADC has resources — selfless deaths still lose tempo": "N'engagez que si l'ADC a ses ressources : une mort de sacrifice coûte quand même du tempo",
  "Everyone has ult — set up coordinated engage with the ADC.": "Tout le monde a son ulti : préparez un engage coordonné avec l'ADC.",
  "Farm + wait for enemy ganks to react.": "Farmez et attendez les ganks ennemis pour réagir.",
  "Farm the wave farthest from them.": "Farmez la vague la plus éloignée d'eux.",
  "Fast clear — don't contest scuttle without prio.": "Clear rapide : ne disputez pas le carapateur sans prio.",
  "Fast clear, prio scuttle, set up first gank.": "Clear rapide, prio sur le carapateur, préparez le premier gank.",
  "First item complete — prio wave and look for roams.": "Premier objet terminé : prio sur la vague et cherchez les roams.",
  "First trade window with full kit. Punish bad positioning.": "Première fenêtre d'échange avec le kit complet. Punissez le mauvais placement.",
  "First two items break the matchup — race the enemy ADC's spike": "Les deux premiers objets font basculer le matchup : devancez le pic de l'ADC ennemi",
  "First window — trade with superior stats.": "Première fenêtre : échangez avec de meilleures stats.",
  "Focus on dying less in trades and teamfights": "Concentrez-vous sur mourir moins en échanges et en teamfights",
  "Focus on last-hitting under tower — top ADCs have 9+ CS/min by 14m": "Travaillez les last-hits sous la tour : les meilleurs ADC ont 9+ CS/min à 14 min",
  "Force fight around dragon/herald.": "Forcez le combat autour du dragon ou du Héraut.",
  "Freeze near tower, ask for a gank.": "Freeze près de la tour, demandez un gank.",
  "Full build + lead — close out decisive fights.": "Build complet + avance : remportez les combats décisifs.",
  "Full clear into the enemy side — you have the tempo and stats.": "Full clear puis côté ennemi : vous avez le tempo et les stats.",
  "Full kit — long trade comes out ahead.": "Kit complet : l'échange long tourne en votre faveur.",
  "Full kit — punish enemy cooldowns.": "Kit complet : punissez les cooldowns ennemis.",
  "Full-clear before ganking unless lane is shoving in — don't power-farm camps off cooldown": "Full clear avant de ganker, sauf si une lane pousse vers vous : ne farmez pas les camps hors rythme",
  "Gank the lane with prio, contest scuttle with the lead.": "Gankez la lane qui a la prio, disputez le carapateur avec l'avance.",
  "Hit lvl 2 first — all-in with stat advantage.": "Passez niveau 2 en premier : all-in avec l'avantage de stats.",
  "Hit lvl 2 first — look for all-in with your ADC.": "Passez niveau 2 en premier : cherchez l'all-in avec votre ADC.",
  "If the wave is pushed, roam mid to help with ult.": "Si la vague est poussée, roamez mid pour aider avec l'ulti.",
  "Improve CS and look for plate gold": "Améliorez vos CS et allez chercher l'or des plaques",
  "Initiate fights at dragon/baron — your damage decides.": "Lancez les combats au dragon ou au Baron : vos dégâts font la différence.",
  "Jungle: clear vision before invades and objectives": "Jungle : nettoyez la vision avant les invades et les objectifs",
  "Lane bush before minions spawn": "Buisson de lane avant l'arrivée des sbires",
  "Lane bush on the side jungle is pathing toward": "Buisson de lane du côté vers lequel le jungler se dirige",
  "Lane bush opposite to your side": "Buisson de lane du côté opposé au vôtre",
  "Late game: peel for the ADC, react to enemy frontline.": "Fin de partie : peelez pour l'ADC, réagissez à la frontline ennemie.",
  "Late game: positioning decides everything. Stay with team.": "Fin de partie : le placement décide de tout. Restez avec l'équipe.",
  "Late: look for picks before the major objective.": "Fin de partie : cherchez des picks avant l'objectif majeur.",
  "Late: pick before fight, peel backline.": "Fin de partie : pick avant le combat, peelez la backline.",
  "Late: pick before fights, leverage frontline.": "Fin de partie : pick avant les combats, appuyez-vous sur la frontline.",
  "Late: positioning — your lead decides the fight.": "Fin de partie : placement, votre avance décide du combat.",
  "Lead + ult — coordinated all-in with the ADC.": "Avance + ulti : all-in coordonné avec l'ADC.",
  "Lead + ult — force all-in when their cooldowns are out.": "Avance + ulti : forcez l'all-in quand leurs cooldowns sont utilisés.",
  "Let them spend ult before committing.": "Laissez-les utiliser leur ulti avant d'engager.",
  "Long trades with the ADC — you dominate this window.": "Échanges longs avec l'ADC : vous dominez cette fenêtre.",
  "Look for all-in when their abilities are on cooldown.": "Cherchez l'all-in quand leurs compétences sont en recharge.",
  "Look for ganks in the lane with prio — your tempo is better.": "Cherchez les ganks sur la lane qui a la prio : votre tempo est meilleur.",
  "Lvl 1-2 no commitment — respect enemy cooldowns.": "Niveaux 1-2 sans engagement : respectez les cooldowns ennemis.",
  "Mid-game: baron, elemental drake, ping team to group.": "Milieu de partie : Baron, dragon élémentaire, pinguez l'équipe pour grouper.",
  "Mid-game: group with team for objectives, don't isolate.": "Milieu de partie : groupez avec l'équipe pour les objectifs, ne vous isolez pas.",
  "No extended trades. Wait for jungler or their key cooldown.": "Pas d'échanges prolongés. Attendez le jungler ou leur cooldown clé.",
  "No trades — just farm until you have a window.": "Pas d'échanges : farmez jusqu'à avoir une fenêtre.",
  "Only fight with numbers advantage or decisive obj.": "Combattez seulement en supériorité numérique ou pour un objectif décisif.",
  "Only fight with team, don't isolate.": "Combattez seulement avec l'équipe, ne vous isolez pas.",
  "Only show up for crucial fights — anywhere else is risk.": "Ne venez qu'aux combats cruciaux : ailleurs, c'est du risque.",
  "Open fights from a safe flank, peel for the carry.": "Ouvrez les combats depuis un flanc sûr, peelez pour le carry.",
  "Open with ult — your kit dominates this window.": "Ouvrez avec l'ulti : votre kit domine cette fenêtre.",
  "Pick or engage when ADC has full cooldowns.": "Pick ou engage quand l'ADC a tous ses cooldowns.",
  "Pick safer trades when down — mid spikes hard with first item": "Choisissez des échanges plus sûrs quand vous êtes en retard : le mid a un gros pic au premier objet",
  "Pixel bush / tri-bush to spot ganks": "Buisson pixel / tri-bush pour repérer les ganks",
  "Pixel bush before lvl 6 to spot jungler": "Buisson pixel avant le niveau 6 pour repérer le jungler",
  "Pixel bush in your river": "Buisson pixel dans votre rivière",
  "Pixel ward + side-river bushes after lvl 6 to track jungler": "Balise au pixel + buissons de rivière après le niveau 6 pour suivre le jungler",
  "Plate gold + lane prio is your biggest income lever": "L'or des plaques et la prio de lane sont votre plus gros levier de revenus",
  "Play safe, let team initiate.": "Jouez prudemment, laissez l'équipe initier.",
  "Position behind frontline — being alive in fights > getting kills": "Placez-vous derrière la frontline : rester en vie dans les combats compte plus que les kills",
  "Practice last-hitting in practice tool": "Entraînez les last-hits dans l'outil d'entraînement",
  "Practice mid-wave management — push for plates / jungle invade with prio": "Travaillez la gestion des vagues au mid : poussez pour les plaques ou l'invade avec la prio",
  "Pressure wave, look for trades up to the item lead.": "Mettez la pression sur la vague, cherchez les échanges jusqu'à l'avance en objets.",
  "Prio dragon/herald. Opportunistic ganks when waves are slow.": "Prio dragon ou Héraut. Ganks opportunistes quand les vagues sont lentes.",
  "Prio wave and roam mid — control the next objective.": "Prio sur la vague et roam mid : contrôlez le prochain objectif.",
  "Prio wave, roam mid/jungle with your lead.": "Prio sur la vague, roamez mid ou jungle avec votre avance.",
  "Protect the ADC late — don't open fights.": "Protégez l'ADC en fin de partie : n'ouvrez pas les combats.",
  "Push side lane or dive towers if team has the lead.": "Poussez une side lane ou divez les tours si l'équipe est en avance.",
  "Push side, rotate to obj when TP is ready.": "Poussez la side, rejoignez l'objectif quand la TP est prête.",
  "Push wave, win first tower if obj is safe.": "Poussez la vague, prenez la première tour si l'objectif est sûr.",
  "R rank 2 + item — force fight around dragon/herald.": "R rang 2 + objet : forcez le combat autour du dragon ou du Héraut.",
  "R rank 2 + item — force fight, win the map.": "R rang 2 + objet : forcez le combat, prenez le contrôle de la carte.",
  "R rank 2 — look for teamfight around the objective.": "R rang 2 : cherchez le teamfight autour de l'objectif.",
  "Reach core items, wait for an enemy mistake.": "Atteignez vos objets principaux, attendez une erreur ennemie.",
  "Reaching second item — major powerspike, look for a window.": "Deuxième objet en vue : gros pic de puissance, cherchez une fenêtre.",
  "Respect their ult — play under tower.": "Respectez leur ulti : jouez sous la tour.",
  "Review positioning and map awareness": "Revoyez votre placement et votre lecture de la carte",
  "River + control ward in dragon pit": "Rivière + balise de contrôle dans la fosse du dragon",
  "River bush near tri": "Buisson de rivière près du tri-bush",
  "River bush — they may invade top early": "Buisson de rivière : ils peuvent invader top tôt",
  "Roam mid after push to force another kill.": "Roamez mid après avoir poussé pour forcer un autre kill.",
  "Roam mid when bot wave is shoved — your impact is map-wide": "Roamez mid quand la vague bot est poussée : votre impact couvre toute la carte",
  "Rotate to objectives. If a lane has prio, look for dives.": "Allez sur les objectifs. Si une lane a la prio, cherchez les dives.",
  "Safe poke, manage wave to avoid jungle dives.": "Poke prudent, gérez la vague pour éviter les dives du jungler.",
  "Scuttle bush + raptors deep ward": "Buisson du carapateur + balise profonde aux raptors",
  "Scuttle bush before contesting": "Buisson du carapateur avant de le disputer",
  "Second item complete — fight before they get there.": "Deuxième objet terminé : combattez avant qu'ils n'y arrivent.",
  "Second ult point — look for 5v5 fights around objectives.": "Deuxième point d'ulti : cherchez les 5v5 autour des objectifs.",
  "Second ult rank + item 2 — force a fight if obj is close.": "Ulti rang 2 + 2ᵉ objet : forcez un combat si l'objectif est proche.",
  "Short trades — you win HP exchanges.": "Échanges courts : vous gagnez les échanges de PV.",
  "Side river bush facing the strongest gank lane": "Buisson de rivière face à la lane la plus gankable",
  "Side-roams + plate gold compound — don't overstay for last cs": "Roams latéraux + or des plaques s'additionnent : ne restez pas pour les derniers CS",
  "Stay backline, wait for their support to burn CC.": "Restez en backline, attendez que leur support utilise son CC.",
  "Stay out of fights — wait for the team to engage.": "Restez hors des combats : attendez que l'équipe engage.",
  "Support: clear enemy vision around bot/objective": "Support : nettoyez la vision ennemie autour du bot et des objectifs",
  "Take support quest items, don't steal lane farm — your gold/min is normal": "Prenez les objets de quête de support, ne volez pas le farm : votre or/min est normal",
  "Their kit + lvl 3 can punish — don't approach.": "Leur kit au niveau 3 peut punir : n'approchez pas.",
  "Their topside jungle entrance": "Leur entrée de jungle côté top",
  "Track enemy jungle path via wards on routes": "Suivez le trajet du jungler ennemi avec des balises sur ses chemins",
  "Track enemy jungler — invades cost games more than missed ganks": "Suivez le jungler ennemi : les invades font perdre plus de parties que les ganks ratés",
  "Track enemy jungler — most top deaths come from missed gank tracking": "Suivez le jungler ennemi : la plupart des morts au top viennent d'un gank pas vu venir",
  "Track scuttle, ward enemy jungle entrances": "Surveillez le carapateur, balisez les entrées de la jungle ennemie",
  "Trade efficiently between waves so you can last-hit on cooldown": "Échangez efficacement entre les vagues pour last-hit sans rien rater",
  "Tri-bush (blue side) / River bush (red side)": "Tri-bush (côté bleu) / buisson de rivière (côté rouge)",
  "Tri-bush + river when herald spawns": "Tri-bush + rivière à l'apparition du Héraut",
  "Tri-bush or river bush by side. Vision control from min 2.": "Tri-bush ou buisson de rivière selon le côté. Contrôle de vision dès la 2ᵉ minute.",
  "Tri-bush or river — don't push into enemy bush.": "Tri-bush ou rivière : n'avancez pas dans un buisson ennemi.",
  "Ult maxed. Full build — look for a decisive teamfight.": "Ulti au max. Build complet : cherchez un teamfight décisif.",
  "Use ult in the first fight. Set up first dragon/herald.": "Utilisez l'ulti dans le premier combat. Préparez le premier dragon ou Héraut.",
  "Use ult to close a gank in the favorable lane.": "Utilisez l'ulti pour conclure un gank sur la lane favorable.",
  "Vision around enemy obj — don't contest without team.": "Vision autour de l'objectif ennemi : ne disputez pas sans l'équipe.",
  "Vision saves lives — wards block hooks and engage": "La vision sauve des vies : les balises bloquent les grabs et les engages",
  "Wait for enemy engage, reactive flank — don't open.": "Attendez l'engage ennemi, flanc en réaction : n'ouvrez pas.",
  "Ward river, prep for first dragon. Don't die in vision.": "Balisez la rivière, préparez le premier dragon. Ne mourez pas en vue.",
  "Ward tri/river before lvl 6, deep ward after Herald": "Balisez tri-bush/rivière avant le niveau 6, balise profonde après le Héraut",
  "Watch lvl 1 invade — ward your strong-side buff": "Attention à l'invade niveau 1 : balisez le buff de votre côté fort",
  "Way behind — don't push, don't risk, minimal farm.": "Très en retard : ne poussez pas, ne prenez pas de risque, farm minimal.",
  "Way behind — farm safe jungle, don't die.": "Très en retard : farmez la jungle en sécurité, ne mourez pas.",
  "Your job is keeping the carry alive, not initiating.": "Votre rôle est de garder le carry en vie, pas d'initier.",
  "Your opponent dominates — kite at range, play reactive.": "Votre adversaire domine : kitez à distance, jouez en réaction.",
  "Your ult wins the 1v1 — commit if their cooldowns are out.": "Votre ulti gagne le 1v1 : engagez si leurs cooldowns sont utilisés.",

  // Dragon types (Live Client) and team names
  "Fire": "Dragon infernal",
  "Water": "Dragon de l'océan",
  "Earth": "Dragon de la montagne",
  "Air": "Dragon des nuages",
  "Hextech": "Dragon hextech",
  "Chemtech": "Dragon chimtech",
  "Fire Dragon": "Dragon infernal",
  "Water Dragon": "Dragon de l'océan",
  "Earth Dragon": "Dragon de la montagne",
  "Air Dragon": "Dragon des nuages",
  "Hextech Dragon": "Dragon hextech",
  "Chemtech Dragon": "Dragon chimtech",
  "red": "rouge",
  "blue": "bleu",
  "ORDER": "bleue",
  "CHAOS": "rouge",
};

// ---------------------------------------------------------------------------
// Templates: {0}, {1}… match any text; captured parts are translated too
// ---------------------------------------------------------------------------

const FR_TEMPLATES: [string, string][] = [
  // Recordings and lobby
  ["{0}d ago", "il y a {0} j"],
  ["{0}h ago", "il y a {0} h"],
  ["{0}m ago", "il y a {0} min"],
  ["Today {0}", "Aujourd'hui {0}"],
  ["Yesterday {0}", "Hier {0}"],
  ["Show all {0}", "Tout afficher ({0})"],
  ["Watch {0} from {1}", "Voir la partie ({0}) du {1}"],
  ["Opens at your {0} · {1}", "S'ouvre sur votre {0} · {1}"],
  ["Saved to Downloads · {0}", "Enregistré dans Téléchargements · {0}"],
  ["Keep: exempt from the last-{0} rotation", "Garder : exclu de la rotation des {0} dernières"],
  ["Stays among your last {0} games, then makes room for newer ones.", "Reste parmi vos {0} dernières parties, puis laisse la place aux suivantes."],
  ["{0} key moments", "{0} moments clés"],
  ["{0} deaths", "{0} morts"],
  ["{0} ranked games", "{0} parties classées"],
  ["{0} recent SR games", "{0} parties récentes sur la Faille"],
  ["{0}W Streak", "Série de {0} victoires"],
  ["{0} · {1} games · {2}% win rate", "{0} · {1} parties · {2} % de victoires"],
  ["{0}W {1}L · {2} KDA", "{0}V {1}D · {2} KDA"],
  ["your average over {0} games", "votre moyenne sur {0} parties"],
  ["your average over {0} games is {1}%", "votre moyenne sur {0} parties est de {1} %"],
  ["{0} in the last {1} games: {2}", "{0} sur les {1} dernières parties : {2}"],
  ["LP over the last {0} games, from {1} to {2}", "LP sur les {0} dernières parties, de {1} à {2}"],
  ["Your historical winrate after a 3-loss streak drops from {0}% to {1}%. Consider taking a 30-minute break.", "Après 3 défaites d'affilée, votre taux de victoire passe de {0} % à {1} %. Pensez à faire une pause de 30 minutes."],
  ["At or above your {0} average with a winning record. Queue these first.", "Au niveau ou au-dessus de votre moyenne en {0}, avec un bilan positif. Jouez-les en priorité."],
  ["Below your {0} average so far. Review a replay, or bench it while you climb.", "En dessous de votre moyenne en {0} pour l'instant. Revoyez un replay, ou mettez-le de côté le temps de grimper."],
  ["{0} per game against your {1} average", "{0} par partie par rapport à votre moyenne en {1}"],
  ["vs your {0} average: {1}", "vs votre moyenne en {0} : {1}"],
  ["Target {0}", "Objectif : {0}"],
  ["{0} benchmark", "Référence {0}"],
  ["Profile of {0}", "Profil de {0}"],
  ["Premade group {0} — likely queuing together (based on shared recent games)", "Groupe {0} : jouent probablement ensemble (d'après leurs parties récentes communes)"],
  ["Update failed: {0}", "Échec de la mise à jour : {0}"],

  // Champ select
  ["Average win rate: {0}% vs {1}%", "Taux de victoire moyen : {0} % contre {1} %"],
  ["Meta {0}% · Counter {1} · Synergy {2}", "Méta {0} % · Counter {1} · Synergie {2}"],
  ["{0}% WR / {1}% pick", "{0} % WR / {1} % pick"],
  ["{0} — {1}% WR / {2}% pick", "{0} — {1} % WR / {2} % pick"],
  ["Lane {0} vs {1} · early {2}, late {3}", "Lane {0} contre {1} · début {2}, fin {3}"],
  ["Games where {0} was on the enemy team, in any role, from your last {1} on this champion", "Parties où {0} était dans l'équipe ennemie, à n'importe quel rôle, parmi vos {1} dernières sur ce champion"],
  ["Your games against {0} in the same role, from your last {1} on this champion", "Vos parties contre {0} au même rôle, parmi vos {1} dernières sur ce champion"],
  ["Note for the matchup against {0}", "Note pour le matchup contre {0}"],
  ["e.g. vs {0}: what to respect, when to trade", "ex. contre {0} : ce qu'il faut respecter, quand échanger"],
  ["{0}\n\nClick to edit", "{0}\n\nCliquez pour modifier"],
  ["Click when {0} is used", "Cliquez quand {0} est utilisé"],
  ["{0} AD champions — stack armor", "{0} champions AD : empilez l'armure"],
  ["{0} AP champions — stack MR", "{0} champions AP : empilez la RM"],
  ["{0} AD champions", "{0} champions AD"],
  ["{0} AP champions", "{0} champions AP"],
  ["{0} hard-CC champs — get tenacity", "{0} champions à CC dur : prenez de la ténacité"],
  ["Heavy healing ({0})", "Beaucoup de soins ({0})"],
  ["Heavy healing: {0}", "Beaucoup de soins : {0}"],
  ["Heavy shielding: {0}", "Beaucoup de boucliers : {0}"],
  ["Healing: {0}", "Soins : {0}"],
  ["{0} shielders ({1})", "{0} donneurs de boucliers ({1})"],
  ["Heavy scaling ({0}) — play for late game", "Beaucoup de scaling ({0}) : jouez pour la fin de partie"],
  ["Solid frontline ({0}) — peel-friendly comp", "Frontline solide ({0}) : compo propice au peel"],
  ["Strong engage ({0} champs) — initiate teamfights", "Engage fort ({0} champions) : initiez les teamfights"],
  ["{0}% AD threat · {1} carrying", "Menace AD {0} % · {1} porte l'équipe"],
  ["{0}% AP threat · {1} carrying", "Menace AP {0} % · {1} porte l'équipe"],
  ["{0} enemies stacking {1} · {2}", "{0} ennemis empilent {1} · {2}"],
  ["{0} is stronger early — farm safely", "{0} est plus fort en début de partie : farmez prudemment"],
  ["{0} outscales — end early", "{0} scale mieux : finissez tôt"],
  ["{0} power spike — respect ult", "Pic de puissance de {0} : respectez l'ulti"],
  ["{0} dominates early — play aggressive", "{0} domine le début : jouez agressif"],
  ["{0} outscales — play for late", "{0} scale mieux : jouez pour la fin de partie"],
  ["{0} power spike — look for all-in", "Pic de puissance de {0} : cherchez l'all-in"],
  ["vs {0} jungler", "contre un jungler {0}"],
  ["Cost {0}", "Coût {0}"],
  ["Range {0}", "Portée {0}"],
  ["Champ {0}", "Champion {0}"],

  // In game and overlay
  ["{0} gold ahead", "{0} d'or d'avance"],
  ["{0} gold behind", "{0} d'or de retard"],
  ["{0} completed {1}", "{0} a terminé {1}"],
  ["Recall ready, {0}", "Retour possible : {0}"],
  ["B · {0} ready", "B · {0} possible"],
  ["{0} spawning in 30 seconds", "{0} apparaît dans 30 secondes"],
  ["Your team · {0} side", "Votre équipe · côté {0}"],
  ["· {0} side", "· côté {0}"],
  ["Enemy team · {0} side", "Équipe ennemie · côté {0}"],
  ["Placed: {0} | Killed: {1}", "Posées : {0} | Détruites : {1}"],
  ["Ally {0} killed", "{0} tué par vos alliés"],
  ["Enemy {0} killed", "{0} tué par l'ennemi"],
  ["? {0} killed", "{0} tué"],
  ["Ally turret destroyed", "Tourelle détruite par vos alliés"],
  ["Enemy turret destroyed", "Tourelle détruite par l'ennemi"],
  ["Ally inhibitor destroyed", "Inhibiteur détruit par vos alliés"],
  ["Enemy inhibitor destroyed", "Inhibiteur détruit par l'ennemi"],
  ["{0} aced!", "Ace de l'équipe {0} !"],
  ["{0} Dragon", "Dragon {0}"],
  ["You killed {0}", "Vous avez tué {0}"],
  ["Killed by {0}", "Tué par {0}"],
  ["{0} killed {1}", "{0} a tué {1}"],

  // Post-game
  ["{0} · {1} · {2}% win", "{0} · {1} · {2} % de victoire"],
  ["{0} at {1}: watch", "{0} à {1} : voir"],
  ["{0} armor and {1} MR.", "{0} d'armure et {1} de RM."],

  // Mistakes (backend)
  ["Died with {0} gold unspent", "Mort avec {0} d'or non dépensé"],
  ["Back and spend before fighting: you died at {0} holding {1} gold.", "Rentrez dépenser avant de combattre : vous êtes mort à {0} avec {1} d'or en poche."],
  ["Play the first minutes safer: your first death came at {0}.", "Jouez les premières minutes plus prudemment : votre première mort est arrivée à {0}."],
  ["Died again {0}s after respawning", "Mort à nouveau {0} s après la réapparition"],
  ["After a death, regroup before rejoining: at {0} you died again {1} s after respawning.", "Après une mort, regroupez-vous avant de revenir : à {0}, vous êtes mort à nouveau {1} s après la réapparition."],
  ["No CS for {0} in lane", "Aucun CS pendant {0} en lane"],
  ["{0} more stretch over {1} before 14:00", "{0} autre période de plus de {1} avant 14:00"],
  ["{0} more stretches over {1} before 14:00", "{0} autres périodes de plus de {1} avant 14:00"],
  ["Stay on your waves in lane: from {0} you went {1} without a last hit.", "Restez sur vos vagues : à partir de {0}, vous avez passé {1} sans last-hit."],
  ["No vision for {0} late in the game", "Aucune vision pendant {0} en fin de partie"],
  ["Keep a ward up in the late game: from {0} your vision score stood still for {1}.", "Gardez une balise posée en fin de partie : à partir de {0}, votre score de vision est resté figé pendant {1}."],
];

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

const names: Map<string, string> = new Map();

type Compiled = { re: RegExp; out: string; order: number[] };
const compiled: Compiled[] = FR_TEMPLATES.map(([src, out]) => ({
  re: new RegExp("^" + src.split(/\{\d\}/).map(escapeRe).join("([\\s\\S]+?)") + "$"),
  out,
  order: [...src.matchAll(/\{(\d)\}/g)].map(x => Number(x[1])),
}));

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function translate(core: string, depth = 0): string | null {
  const exact = FR[core] || names.get(core);
  if (exact) return exact;
  if (depth > 2 || !/[A-Za-z]{2}/.test(core)) return null;
  for (const { re, out, order } of compiled) {
    const m = core.match(re);
    if (!m) continue;
    // Holes map to groups in order; {n} in `out` may be reordered.
    const parts: string[] = [];
    order.forEach((n, i) => { const g = m[i + 1]; parts[n] = translate(g.trim(), depth + 1) ?? g; });
    return out.replace(/\{(\d)\}/g, (_, n) => parts[Number(n)] ?? "");
  }
  // Composite strings: "A — B", "A · B", "A: B" whose parts are known.
  // Every separator is tried; a split where every part is known wins,
  // otherwise the one that translates the most parts.
  let best: { out: string; known: number } | null = null;
  for (const sep of [" · ", " — ", ": "]) {
    if (!core.includes(sep)) continue;
    const parts = core.split(sep);
    const tr = parts.map(p => translate(p.trim(), depth + 1));
    const known = tr.filter(t => t != null).length;
    if (!known) continue;
    const out = parts.map((p, i) => tr[i] ?? p).join(sep === ": " ? " : " : sep);
    if (known === parts.length) return out;
    if (!best || known > best.known) best = { out, known };
  }
  return best?.out ?? null;
}

/** Translate a string for code paths that do not go through the page (voice cues). */
export function tr(s: string): string {
  if (getLang() !== "fr") return s;
  return translate(s.trim()) ?? s;
}

const SKIP = "script, style, textarea, input, [data-no-i18n], .lg-player-name, .summoner-name, .profile-name, .pg-player-name";
const ATTRS = ["title", "aria-label", "placeholder"];

function translateText(node: Text) {
  const v = node.nodeValue;
  if (!v || !/[A-Za-z]/.test(v)) return;
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP)) return;
  const m = v.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!m || !m[2]) return;
  const t = translate(m[2]);
  if (t != null && t !== m[2]) node.nodeValue = m[1] + t + m[3];
}

function translateAttrs(el: Element) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v || !/[A-Za-z]/.test(v)) continue;
    const t = translate(v.trim());
    if (t != null && t !== v) el.setAttribute(a, t);
  }
}

function translateTree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { translateText(root as Text); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (el.closest(SKIP)) return;
  translateAttrs(el);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null = walker.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) translateText(n as Text);
    else translateAttrs(n as Element);
    n = walker.nextNode();
  }
}

/** Champion, item, rune and summoner spell names from Data Dragon, en_US → fr_FR. */
async function loadNames() {
  try {
    const versions: string[] = await (await fetch("https://ddragon.leagueoflegends.com/api/versions.json")).json();
    const v = versions[0];
    const get = (loc: string, file: string) =>
      fetch(`https://ddragon.leagueoflegends.com/cdn/${v}/data/${loc}/${file}`).then(r => r.json());
    const files = ["champion.json", "item.json", "summoner.json"];
    for (const f of files) {
      const [en, fr] = await Promise.all([get("en_US", f), get("fr_FR", f)]);
      for (const id of Object.keys(en.data)) {
        const a = en.data[id]?.name, b = fr.data[id]?.name;
        if (a && b && a !== b && !FR[a]) names.set(a, b);
      }
    }
    const [enR, frR] = await Promise.all([get("en_US", "runesReforged.json"), get("fr_FR", "runesReforged.json")]);
    const runeNames = (tree: any[]) => {
      const m = new Map<number, string>();
      for (const t of tree) { m.set(t.id, t.name); for (const s of t.slots) for (const r of s.runes) m.set(r.id, r.name); }
      return m;
    };
    const frMap = runeNames(frR);
    for (const [id, name] of runeNames(enR)) {
      const b = frMap.get(id);
      if (b && b !== name && !FR[name]) names.set(name, b);
    }
    translateTree(document.body);
  } catch {
    // Offline or Data Dragon down: names stay in English.
  }
}

/** Start translating the page. Call once per window, before rendering. */
export function initI18n() {
  window.addEventListener("storage", e => { if (e.key === LANG_KEY) window.location.reload(); });
  document.documentElement.lang = getLang();
  if (getLang() !== "fr") return;
  const obs = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === "characterData") translateText(m.target as Text);
      else if (m.type === "attributes") translateAttrs(m.target as Element);
      else m.addedNodes.forEach(translateTree);
    }
  });
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  translateTree(document.body);
  loadNames();
}
