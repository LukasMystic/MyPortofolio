// Projects added in the December 2026 update. `npm run content:update` adds any of these whose
// title isn't in the database yet; `-- --refresh` also overwrites the ones already there.
// `date` becomes the project's createdAt, which orders the site (newest first); the home page
// shows the six newest featured projects.
// Images live in frontend/public/covers and frontend/public/projects/<slug>/.
// House style for this text: no "·" separators and no en or em dashes; use commas, "to" or a
// new sentence instead. Dots appear only as bullets in lists. Keep partner names (cafés, teams,
// characters) out of the Academy projects: they are confidential.

const img = (url, w, h, caption) => ({ url, w, h, caption });

const projects = [
  {
    title: 'Tangie',
    track: 'App',
    isFeatured: true,
    date: '2026-11-25',
    thumbnailUrl: '/covers/tangie.jpg',
    role: 'Tech lead, DevOps and data',
    team: '6 people',
    stack: ['SwiftUI', 'TCA', 'App Clips', 'MediaPipe', 'Core ML', 'Vapor', 'Azure'],
    shortDescription:
      'An iPhone app and App Clip that gets hearing visitors to a Deaf-run café ready for a first hello in BISINDO, checking their signing on the device.',
    gallery: [
      img('/projects/tangie/1-onboarding.jpg', 700, 1522, 'Onboarding'),
      img('/projects/tangie/2-beranda.jpg', 700, 1522, 'Phrases grouped by situation'),
      img('/projects/tangie/3-kenalan.jpg', 700, 1522, 'Learn a sign, then try it'),
      img('/projects/tangie/4-tunjukkan.jpg', 700, 1522, 'Show the phrase to the barista'),
    ],
    description: `
<p>Tangie is an iPhone app and App Clip for people visiting a Deaf-run café for the first time. Before they order, it helps them learn a short, friendly hello in BISINDO (Indonesian Sign Language), using phrases the café's Deaf baristas chose and signed themselves.</p>
<h2>The problem</h2>
<p>Hearing visitors often want to greet Deaf baristas in their own language but don't know where to start. Most sign-language apps teach long word lists rather than the few phrases you actually need at a counter. We spent weeks with Deaf communities and Deaf-run cafés before choosing this angle, and rebuilt the concept after an Apple review in late October.</p>
<h2>How it works</h2>
<ul>
<li>Scan a QR code at the table to open the App Clip, watch two phrases and try them, with nothing to install.</li>
<li>Practise a phrase in front of the camera. MediaPipe tracks your hands and upper body on the phone.</li>
<li>A Core ML model recognises the sign from about three seconds of movement and tells you whether it matched.</li>
<li>When the result is borderline, a small server asks a language model for a tip on what to adjust. Camera frames never leave the phone, and the server only sees sign IDs and scores.</li>
<li>Progress and check-ins unlock new situations as you go, with no account needed.</li>
</ul>
<h2>What I did</h2>
<ul>
<li>Tech lead and DevOps for a team of six: Git branching, CI, releases, TestFlight, the Xcode project and the shared Swift modules.</li>
<li>Owned the data side of the model, from cleaning the sign videos and extracting landmarks to normalisation and train and test splits. Later I took over the modelling as well.</li>
<li>Built and hosted the Swift Vapor server on Azure Container Apps, set to scale to zero so it costs almost nothing on a student budget.</li>
<li>Kept the app and the server in step with one shared Swift package for the vocabulary and data types.</li>
</ul>
<h2>Result</h2>
<p>Presented at the Challenge 7 final review and shown at the Apple Developer Academy exhibition in November 2026.</p>`,
  },
  {
    title: 'Mapping poverty clusters across Java',
    track: 'Research',
    isFeatured: true,
    date: '2026-11-19',
    thumbnailUrl: '/covers/poverty-java.png',
    role: 'Corresponding author, analysis in R',
    team: 'With Anita Rahayu',
    stack: ['R', 'sf', 'spdep', 'spatialreg'],
    links: [{ label: 'Code and data (Zenodo)', url: 'https://doi.org/10.5281/zenodo.23879479' }],
    shortDescription:
      'Two papers accepted at ICoDiT 2026 (Springer CCIS) on poverty across Java\'s 119 regencies and cities.',
    gallery: [
      img('/projects/poverty-java/fig_M3_lisa_map.jpg', 1600, 758, 'Significant poverty clusters'),
      img('/projects/poverty-java/fig_M5_typology.jpg', 1600, 794, 'Typology of all 119 regencies and cities'),
      img('/projects/poverty-java/fig_M4b_impacts.jpg', 1600, 1015, 'Direct and spillover effects'),
      img('/projects/poverty-java/fig_M3_correlogram.jpg', 1600, 1088, 'How far poverty clustering reaches'),
      img('/projects/poverty-java/fig_M1_weights.jpg', 1600, 758, 'Neighbour links, including the Suramadu Bridge'),
    ],
    description: `
<p>Where poverty clusters decides where help goes, so the maps behind those decisions need to hold up. With my supervisor Anita Rahayu, I wrote two papers for a 2026 BINUS International Research grant, using official 2025 data from Statistics Indonesia (BPS) for all 119 regencies and cities in Java. Both were accepted at ICoDiT 2026 and published in Springer's Communications in Computer and Information Science series.</p>
<h2>Paper 1: neighbours and permutations</h2>
<p>Cluster maps depend on two settings that are rarely reported: how a region's neighbours are defined, and how many random permutations test each cluster.</p>
<ul>
<li>Shared borders find 4 or 5 significant clusters, while nearest-neighbour rules find 13 to 16, partly because island regencies pick up neighbours across the sea.</li>
<li>At 9,999 permutations the cluster count still changed with the random seed. At 99,999 it stayed at 5 for every seed.</li>
<li>Linking Java and Madura through the Suramadu Bridge weakens the overall clustering of poverty.</li>
</ul>
<h2>Paper 2: spillovers and targeting</h2>
<p>Many studies suggest prioritising regions by how much they affect their neighbours. We tested whether that advice holds.</p>
<ul>
<li>A higher Human Development Index goes with lower poverty locally but higher poverty next door, a pattern known as an agglomeration shadow.</li>
<li>That neighbour effect keeps its direction under every weighting scheme but is only clearly significant under one.</li>
<li>A priority ranking built on it shifts a lot within its own uncertainty and mostly follows how many neighbours a region has. We propose that check as a reusable test for spatial rankings.</li>
</ul>
<h2>What I did</h2>
<ul>
<li>Built the full analysis pipeline in R, from the raw BPS tables and boundary maps to every table and figure.</li>
<li>As corresponding author, handled the reviews, rebuttals and camera-ready versions.</li>
<li>Presented both papers at the conference on 19 November 2026 and released the code and data on Zenodo.</li>
</ul>`,
  },
  {
    title: 'RASIO 10.0: forecasting food-system resilience',
    track: 'Research',
    isFeatured: true,
    date: '2026-10-10',
    thumbnailUrl: '/covers/rasio.svg',
    role: 'Team leader, validation and modelling',
    team: '2 people',
    stack: ['Python', 'pandas', 'scikit-learn', 'Gradient boosting', 'Kaggle'],
    shortDescription:
      '3rd place in the RASIO 10.0 Data Science Competition: forecasting a food-system resilience index for 358 Southeast Asian regions.',
    gallery: [
      img('/projects/rasio/medal.jpg', 960, 1280, 'Third-place medal'),
      img('/projects/rasio/certificate.jpg', 1287, 910, 'Winner certificate'),
      img('/projects/rasio/poster.jpg', 856, 1210, 'Competition poster'),
    ],
    description: `
<p>RASIO 10.0 is the data science competition of the Padjadjaran Statistics Olympiad, run by statistics students at Universitas Padjadjaran and open to university students across Southeast Asia. My teammate and I placed third.</p>
<h2>The challenge</h2>
<p>We had to predict the 2026 food-system resilience index for 358 Southeast Asian regions using only the panel data provided, 16 years per region with no outside data allowed. The strongest indicator, a post-harvest assessment score, was missing for the year we had to predict.</p>
<h2>What I did</h2>
<ul>
<li>Led the team and owned validation, the models, the experiment log and both final submissions.</li>
<li>Built a backtest that predicts a year the model has never seen, the same way the real test works.</li>
<li>Found a feature that leaked information from the prediction year and made our score look 3.97 points better than it was, then rebuilt validation so it would catch that kind of mistake.</li>
<li>Wrote evidence rules before each experiment so we only kept improvements that beat the noise. Our backtest picked the model that did best on the private leaderboard, while the public leaderboard would have picked a worse one.</li>
<li>Presented the method in English to three judges in the final round.</li>
</ul>
<h2>Result</h2>
<p>Top 10 of 38 teams in the Kaggle round, then 3rd place overall after the final presentation on 10 October 2026.</p>`,
  },
  {
    title: 'MSLSAM: detecting prompt injection inside the model',
    track: 'Research',
    isFeatured: false,
    date: '2026-11-15',
    thumbnailUrl: '/covers/mslsam.jpg', // the method figure from the paper
    role: 'Experiments, code and analysis',
    team: 'Undergraduate thesis, with Kezia Karen Amelia',
    stack: ['Python', 'PyTorch', 'Transformers', 'scikit-learn', 'Llama-3-8B', 'Qwen3-4B'],
    links: [{ label: 'Code on GitHub', url: 'https://github.com/LukasMystic/MSLSAM' }],
    shortDescription:
      'My thesis, in progress: a prompt-injection detector that reads the LLM\'s own hidden states during the pass the app already runs.',
    gallery: [
      img('/projects/mslsam/comparison.jpg', 1280, 780, 'Compared with published detectors: lower left is better'),
    ],
    description: `
<p>Prompt injection is when instructions hidden in a document, email or web page trick a language model into ignoring the person using it. Most defences add a second model or a filter in front of the LLM, which costs time and money on every request.</p>
<p>MSLSAM takes a different route. It hooks into the model the app already runs, reads how the prompt's internal representation drifts at one layer, and flags injections with a small linear probe. The check rides along on the forward pass the app was doing anyway.</p>
<h2>How I work</h2>
<ul>
<li>30 versions so far, each pre-registered: the design and the success rule are written down before it runs.</li>
<li>Negative results stay in the record, including versions that failed or overturned earlier findings.</li>
<li>Evaluated on more than 20 public datasets, with grouped cross-validation, held-out attack families and frozen models tested on fresh data.</li>
</ul>
<h2>Where it stands</h2>
<ul>
<li>Compared head to head with TaskTracker, Attention Tracker, PIShield and PIGuard.</li>
<li>A cost study measures latency, memory and compute against those baselines.</li>
<li>The next stage tests adaptive attackers who know the defence, on Qwen3-4B and Llama-3.2-3B.</li>
</ul>
<p>This is my undergraduate thesis at BINUS University, written with Kezia Karen Amelia and planned as a conference paper.</p>`,
  },
  {
    title: 'The Red Door',
    track: 'App',
    isFeatured: true,
    date: '2026-09-10',
    thumbnailUrl: '/covers/the-red-door.jpg',
    role: 'Solo: design, code and audio',
    team: 'Just me, about ten working days',
    stack: ['Unity 6', 'C#', 'URP 2D'],
    video: { url: '/projects/the-red-door/clip.mp4', poster: '/projects/the-red-door/clip-poster.jpg' },
    shortDescription:
      'A short, deliberately unforgiving 2D boss-fight demo about resilience, built alone in Unity 6.',
    gallery: [
      img('/projects/the-red-door/poster.jpg', 900, 1272, 'Poster'),
      img('/projects/the-red-door/shot-1.jpg', 1600, 1039, 'Title screen'),
      img('/projects/the-red-door/shot-4.jpg', 1600, 1039, 'The hollow, where the story sits in the world'),
      img('/projects/the-red-door/shot-2.jpg', 1600, 1039, 'The Keeper, phase one'),
      img('/projects/the-red-door/shot-3.jpg', 1600, 1039, 'The red door'),
    ],
    description: `
<p>The Red Door is a short boss demo about resilience. You wake in a hollow with moss grown over your hands, walk east, and meet The Keeper, the guardian that has been keeping the way. Beat it in a three-phase fight and the red door opens. I made it alone for Challenge 6 in about ten working days.</p>
<h2>Design decisions</h2>
<ul>
<li><b>Hard on recovery, fair on warnings.</b> I cut the boss's recovery time by 60% but its warning animations by only 24%, and left phase one close to as designed. The fight is demanding but still readable, because a fight nobody survives long enough to learn isn't hard, just confusing.</li>
<li><b>Story without text boxes.</b> Four lines of story sit in the world and fade as you pass them. They only continue eastward, so the layout teaches the direction without an instruction.</li>
<li><b>Events and states look different.</b> Taking a hit flashes a vignette, while critical health lights the screen edges. The player never has to guess which one they're seeing.</li>
<li><b>The cooldown gauge follows the player,</b> so checking your timing never means looking away from the boss.</li>
<li><b>The boss's reach is measured, not hand-set.</b> Arena limits are found at runtime by checking the floor, so a level change can't create a safe corner by accident.</li>
</ul>
<h2>What I built</h2>
<ul>
<li>A phased boss with a swipe, a charge, a ground slam with twin shockwaves and a committed heavy strike.</li>
<li>Player movement with a dash and brief invincibility, combat, health and respawn checkpoints.</li>
<li>Menus, damage feedback and the in-world story, all built in code at runtime so they need no scene wiring.</li>
<li>A music system with ambience and sound effects. The boss and title themes, the Keeper's voice and the interface sounds were synthesised for the project, and the rest of the art and audio are credited assets.</li>
</ul>
<p>It builds for macOS, Windows and the web.</p>`,
  },
  {
    title: 'duAR',
    track: 'App',
    isFeatured: true,
    date: '2026-08-14',
    thumbnailUrl: '/covers/duar.jpg',
    role: 'Developer: architecture and AR systems',
    team: 'Team project',
    stack: ['SwiftUI', 'RealityKit', 'ARKit', 'CoreMotion', 'Micro-TCA'],
    shortDescription:
      'An augmented-reality chemistry lab where children aged 9 to 11 run the elephant-toothpaste reaction safely on their table.',
    description: `
<p>duAR turns a table into a safe chemistry lab for children aged 9 to 11. They place a virtual volcano and ingredient stations on a real surface, pick up ingredients, tilt the phone to pour, shake it to mix, and watch the elephant-toothpaste reaction foam up in 3D.</p>
<h2>The problem</h2>
<p>Textbooks and videos explain chemical reactions but don't let children experiment, and real experiments are messy and need an adult nearby. We wanted children to learn by doing, with curiosity leading the way rather than instructions.</p>
<h2>Process</h2>
<ul>
<li>Used Apple's principles for augmented reality to shape the experience.</li>
<li>Tested the idea early with a paper and play-dough prototype, then a working proof of concept.</li>
</ul>
<h2>What I did</h2>
<ul>
<li>Designed the data model and the data flow for the experiment.</li>
<li>Built the Entity Component System in RealityKit for placing, picking up and carrying objects and for the eruption.</li>
<li>Connected RealityKit's fast rendering loop to a small state layer in the style of The Composable Architecture, built on SwiftUI.</li>
<li>Merged the team's feature branches into one working app.</li>
</ul>
<h2>Result</h2>
<p>Showcased at the Academy exhibition day in August 2026.</p>`,
  },
  {
    title: 'Cubby',
    track: 'App',
    isFeatured: true,
    date: '2026-07-10',
    thumbnailUrl: '/covers/cubby.jpg',
    role: 'Developer: game architecture',
    team: 'Team project',
    stack: ['SpriteKit', 'SwiftUI', 'Combine', 'MVVM'],
    shortDescription:
      'A storybook game that parents play with their young children to talk about body safety.',
    gallery: [
      img('/projects/cubby/character.jpg', 439, 922, 'One of the two main characters'),
    ],
    description: `
<p>Cubby is a storybook game that a parent and a young child play together to start conversations about body safety. They walk around a small 2D world, talk to characters, and make choices that lead to different endings, in English or Indonesian.</p>
<h2>The problem</h2>
<p>Body safety is hard to bring up with young children, and books, videos and quizzes only go one way. Our research, from desk research to a clinic field study and expert interviews, pointed us to something a parent and child do side by side.</p>
<h2>How it plays</h2>
<ul>
<li>Move with an on-screen joystick and talk to characters through a dialogue system.</li>
<li>Choices branch the story into different endings, with a storybook recap at the end.</li>
<li>Progress saves automatically, so a session can stay short.</li>
</ul>
<h2>What I did</h2>
<ul>
<li>Designed the architecture: SpriteKit runs the moment-to-moment game, while a saved story state keeps track of choices and progress.</li>
<li>Worked on the branching dialogue system, which loads each part of the story from its own file.</li>
<li>Worked on navigation between the SwiftUI screens and the game scene.</li>
</ul>
<h2>Result</h2>
<p>Validated with usability testing and presented at challenge review in July 2026.</p>`,
  },
  {
    title: 'CheckMate',
    track: 'App',
    isFeatured: false,
    date: '2026-05-06',
    thumbnailUrl: '/covers/checkmate.jpg',
    role: 'Main developer, then solo prototype',
    team: '5 people, then solo',
    stack: ['SwiftUI', 'ChessKit', 'Haptics'],
    shortDescription:
      'An iPhone app that teaches chess tactics as short puzzles, with arrows that show your mistakes on the board.',
    gallery: [
      img('/projects/checkmate/screens-1.jpg', 404, 1400, 'Home and lesson library'),
      img('/projects/checkmate/screens-2.jpg', 530, 1400),
      img('/projects/checkmate/screens-3.jpg', 390, 1400),
      img('/projects/checkmate/screens-4.jpg', 518, 1400),
      img('/projects/checkmate/screens-5.jpg', 513, 1400),
      img('/projects/checkmate/screens-6.jpg', 517, 1400),
    ],
    description: `
<p>CheckMate teaches chess tactics as short puzzle levels: pins, forks, skewers, discovered attacks, the windmill, double check and smothered mate. You play the move you think is right, and the board shows you what happened.</p>
<h2>Challenge 2: the team app</h2>
<ul>
<li>Wrote most of the code in a team of five.</li>
<li>Replaced a hard-coded chessboard with a dynamic one built from individual square tiles.</li>
<li>Built the level page and the level designs.</li>
<li>Added post-move analysis, with arrows and marked squares that show mistakes and blunders.</li>
<li>Added a winning card and haptic feedback for wins and losses.</li>
</ul>
<h2>Challenge 3: the prototype</h2>
<ul>
<li>Took the idea further on my own as a high-fidelity prototype.</li>
<li>Added a lesson library sorted by difficulty, a card to continue where you left off, progress tracking and quizzes.</li>
<li>Gave it a warm visual identity with its own colour system.</li>
</ul>`,
  },
  {
    title: 'Zen Buddy',
    track: 'App',
    isFeatured: false,
    date: '2026-03-28',
    thumbnailUrl: '/covers/zen-buddy.jpg',
    role: 'Solo',
    team: 'Just me',
    stack: ['SwiftUI', 'ARKit', 'RealityKit', 'Speech', 'AVFoundation'],
    shortDescription:
      'An AR companion dog that helps you ground yourself when stress takes over. My first Academy challenge.',
    gallery: [
      img('/projects/zen-buddy/icon.jpg', 600, 600, 'App icon'),
      img('/projects/zen-buddy/ar-1.jpg', 603, 1311, 'The companion in your room'),
      img('/projects/zen-buddy/ar-2.jpg', 603, 1311, 'Play with it by touch or voice'),
    ],
    description: `
<p>When someone is overwhelmed, it can be hard to calm down. Zen Buddy places a lifelike virtual dog in the room. Playing with it takes just enough attention to pull you out of an anxious loop, without adding anything new to think about.</p>
<h2>The idea</h2>
<p>Grounding techniques work by bringing attention back to the present moment. I asked how spatial computing could make that calming, memorable and low stakes.</p>
<h2>Features</h2>
<ul>
<li>World tracking and plane detection anchor the dog on your floor, with realistic lighting and shadows.</li>
<li>Tap, pinch and pan to play with it, resize it or turn it, with haptic feedback that feels like touch.</li>
<li>Talk to it: live speech recognition turns your voice into commands.</li>
<li>Calm background music that fades smoothly between tracks, and a minimal frosted-glass interface that keeps the room in focus.</li>
</ul>
<h2>What I did</h2>
<p>Built it alone for Challenge 1, the Rapport Challenge, and demoed it live on a phone.</p>`,
  },
];

export default projects;
