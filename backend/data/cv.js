// Source of truth for the CV content (December 2026).
// Used by `npm run content:update` (scripts/update-content.js), which updates the live
// database without deleting anything else, and by seed.js for a fresh database.

const cvData = {
  fullName: 'Stanley Pratama Teguh',
  headline: 'iOS developer and AI researcher',
  email: 'lukasstanley42@gmail.com',
  phone: '+62 895637876392',
  linkedIn: 'https://www.linkedin.com/in/stanley-pratama-teguh',
  github: 'https://github.com/LukasMystic',
  heroIntro:
    'Junior iOS Developer at the Apple Developer Academy @BINUS and research assistant at BINUS University. I build apps in Swift and SwiftUI, and I publish machine learning research.',
  aboutMe: [
    '<p>I build iOS apps for the people most apps leave out. In ten months at the Apple Developer Academy @BINUS I built six, including Tangie, an iPhone app and App Clip that helps hearing visitors greet Deaf baristas in Indonesian Sign Language. As tech lead in a team of six I ran the releases and the on-device sign recognition model, and it is now on the App Store.</p>',
    '<p>I also research machine learning at BINUS University, where I study Computer Science with a 3.99 GPA. I have four conference papers, three as corresponding author, and a Best Paper Award for a pipeline in which I locked the test set before generating a single training example. Moving between research and apps means I am comfortable taking a model from a notebook to a phone.</p>',
    '<p>Away from the keyboard I like to teach. As a C trainer at BNCC Malang I helped grow our classes from 53 to 191 members, and as a teaching assistant I co-taught 13 lab sessions for first-year students.</p>',
  ].join(''),

  education: [
    { institution: 'Apple Developer Academy @BINUS', degree: 'iOS Development and App Design', dateRange: 'Mar 2026 to present' },
    { institution: 'BINUS University', degree: 'Computer Science, Intelligent Systems stream, GPA 3.99 / 4.00', dateRange: '2023 to 2027' },
    { institution: 'SMAS K Kolese Santo Yusup', degree: 'Mathematics and Natural Sciences', dateRange: '2020 to 2023' },
  ],

  experiences: [
    {
      title: 'Junior iOS Developer',
      organization: 'Apple Developer Academy @BINUS',
      dateRange: 'Mar 2026 to present',
      type: 'Work',
      responsibilities: [
        'Selected for a cohort with an acceptance rate of about 1.43%. I build iOS apps in multidisciplinary teams through Challenge-Based Learning.',
        '<b>Tangie</b> (Challenge 7, on the App Store): tech lead and DevOps for a team of six building an iPhone app and App Clip that gets hearing visitors to a Deaf-run café ready for a first hello in BISINDO, Indonesian Sign Language. I owned CI, releases, the Xcode project and shared Swift modules, prepared the sign data (MediaPipe landmarks), later took over the on-device sign-recognition model, and hosted a Swift Vapor server on Azure. Shown at the Academy exhibition in November 2026.',
        '<b>The Red Door</b> (Challenge 6): designed and built alone a three-phase 2D boss-fight demo in Unity 6 in about ten working days.',
        '<b>duAR</b> (Challenge 5): an AR app that lets children aged 9 to 11 run the elephant-toothpaste reaction safely in 3D. I designed the ERD and data flow, built the Entity Component System in RealityKit, bridged it to a lightweight TCA-style state layer, and merged the team\'s features into one app for exhibition day.',
        '<b>Cubby</b> (Challenge 4): a co-play body-safety storybook game for parents and young children, built in SpriteKit and SwiftUI with MVVM and Combine. It has branching choices, multiple endings and English and Indonesian text, and we validated it with usability testing.',
        '<b>CheckMate</b> (Challenges 2 and 3): a chess-tactics puzzle app. In a team of five I wrote most of the code, including the dynamic board, levels and move-analysis arrows, then extended it alone into a high-fidelity lesson prototype.',
        '<b>Zen Buddy</b> (Challenge 1): built alone, an AR companion dog in ARKit and RealityKit with gestures, haptics and voice commands, to help people ground themselves when stressed.',
      ],
    },
    {
      title: 'Research Assistant',
      organization: 'BINUS University',
      dateRange: 'Jul 2024 to present',
      type: 'Work',
      responsibilities: [
        'Contributed to 5+ AI research projects, including sentiment analysis, building-damage detection and Alzheimer\'s disease detection, with datasets of 100,000+ samples.',
        'Led a study on improving decision trees with stacking ensembles for sentiment analysis, published at ICCSCI 2025.',
        'Corresponding author of two papers on spatial poverty analysis across Java\'s 119 regencies and cities, accepted at ICoDiT 2026 (Springer CCIS) under a BINUS International Research grant. Built the reproducible R pipeline and presented both.',
        'Built a length-aware stacking ensemble (SVM, random forest, XGBoost) for predicting the antimalarial activity of ultra-short peptides, with the Faculty of Pharmacy at Universitas Surabaya. As corresponding author I wrote the pipeline, the leak controls and the eight-test battery that probes what the model learned; the paper won the Best Paper Award at ICPAPS 2026, Universitas Gadjah Mada.',
        'Thesis in progress: MSLSAM, a lightweight prompt-injection detector that reads the hidden-layer states of Llama-3-8B-Instruct, written with Kezia Karen Amelia.',
      ],
    },
    {
      title: 'IoT track participant',
      organization: 'Samsung Innovation Campus Batch 8',
      dateRange: 'Oct 2026 to present',
      type: 'Program',
      responsibilities: [
        'In a team of four, building a wearable that guides blind and low-vision commuters through Jakarta train stations, with nothing installed in the station.',
        'Passed two selection stages. In Stage 3 the team builds the physical device on ESP32.',
        'I handle MQTT messaging and the Python dashboard, wire the hardware, and train the models that classify the ground and read the guiding blocks.',
      ],
    },
    {
      title: 'Teaching Assistant',
      organization: 'BINUS University',
      dateRange: 'Aug 2024 to Feb 2025',
      type: 'Work',
      responsibilities: [
        'Co-taught 13 lab sessions across 3 classes of 70+ first-year students in programming and data structures.',
        'Gave feedback on student projects and kept the computer lab fully working during practical sessions.',
      ],
    },
    {
      title: 'Learning & Training Manager and C Trainer',
      organization: 'Bina Nusantara Computer Club (BNCC) Malang',
      dateRange: 'Aug 2024 to Oct 2025',
      type: 'Organization',
      responsibilities: [
        'Grew the technical classes from 53 members in 2 classes to 191 members in 5 (UI/UX, Frontend, Backend, C and Java).',
        'Introduced a new curriculum: 92 members earned certification, up from 18 the year before.',
        'Supervised 6 trainers, 5 staff and 13 activists, with 97% of sessions delivered on time.',
        'Designed and taught BNCC Malang\'s first C programming class to 21 members; the certification rate was 5 points above the BNCC-wide average.',
      ],
    },
    {
      title: 'First Commission Manager (Academic Events and Responsi)',
      organization: 'HIMTI BINUS University Malang',
      dateRange: 'Aug 2024 to Feb 2026',
      type: 'Organization',
      responsibilities: [
        'Led 20+ activists to deliver 5 major programmes, including company visits, a bootcamp, community service and Digifest, HIMTI Malang\'s largest event.',
        'Created the first curriculum for the Responsi tutoring programme and coordinated 15 trainers across 9 subjects for 100+ first-year students.',
        'Built and published the registration websites for the bootcamp and Digifest.',
      ],
    },
    {
      title: 'Web Development Team Lead',
      organization: 'Pioneer, BINUS University',
      dateRange: 'Apr 2024 to May 2024',
      type: 'Volunteer',
      responsibilities: [
        'Led 10 developers to build a tourism website for a community village using Rapid Application Development, with 95% positive feedback from the community.',
      ],
    },
    {
      title: 'Team Leader, Teach For Indonesia',
      organization: 'BINUS University',
      dateRange: '2024',
      type: 'Volunteer',
      responsibilities: [
        'Led a team that taught 15 students at an orphanage about AI and its role in fighting corruption.',
      ],
    },
  ],

  publications: [
    {
      title: 'Initial Evaluation of a Length-Aware Machine Learning Pipeline for the Discovery of Ultra-Short Antimalarial Peptides',
      authors: 'Yuniarta, T. A., Giovanno, D. B., & Teguh, S. P.',
      venue: 'International Conference on Pharmaceutical and Pharmaceutical Sciences (ICPAPS 2026), Universitas Gadjah Mada',
      year: '2026',
      status: 'Presented, Best Paper Award',
    },
    {
      title: 'Agglomeration Shadows and the Limits of Spillover-Aware Poverty Targeting in Java, Indonesia',
      authors: 'Rahayu, A., & Teguh, S. P.',
      venue: '1st International Conference on Computing and Digital Technology (ICoDiT 2026), Springer CCIS',
      year: '2026',
      status: 'Accepted and presented',
    },
    {
      title: 'How Neighbour Definition and Permutation Resolution Shape Poverty Cluster Detection in Java, Indonesia',
      authors: 'Rahayu, A., & Teguh, S. P.',
      venue: '1st International Conference on Computing and Digital Technology (ICoDiT 2026), Springer CCIS',
      year: '2026',
      status: 'Accepted and presented',
    },
    {
      title: 'Enhancing Decision Tree Performance through Stacking Ensemble Learning for Sentiment Analysis',
      authors: 'Teguh, S. P., Edvilie, J. T., Wardhana, A. B. R., Iswanto, I. A., & Joddy, S.',
      venue: '10th International Conference on Computer Science and Computational Intelligence (ICCSCI 2025), Procedia Computer Science',
      year: '2025',
      status: 'Published',
      url: 'https://www.sciencedirect.com/science/article/pii/S1877050925027139',
    },
  ],

  awards: [
    {
      title: 'ICPAPS 2026, Universitas Gadjah Mada',
      result: 'Best Paper Award',
      year: '2026',
      description: 'Antimalarial peptide prediction pipeline.',
    },
    {
      title: 'RASIO 10.0 Data Science Competition, Universitas Padjadjaran',
      result: '3rd place',
      year: '2026',
      description: 'Southeast Asia-wide. Team leader, forecasting food-system resilience.',
    },
  ],

  skills: [
    { category: 'iOS and game development', items: ['Swift', 'SwiftUI', 'SpriteKit', 'ARKit', 'RealityKit', 'The Composable Architecture', 'MVVM', 'Combine', 'Xcode', 'Unity'] },
    { category: 'Machine learning and data', items: ['Python', 'PyTorch', 'TensorFlow', 'scikit-learn', 'XGBoost', 'MediaPipe', 'NLP', 'Computer vision', 'LLM hidden-state analysis', 'Spatial econometrics', 'SQL'] },
    { category: 'Backend and web', items: ['Vapor (Swift)', 'Node.js', 'Express', 'React', 'MongoDB', 'MySQL', 'Microsoft Azure'] },
    { category: 'Hardware', items: ['ESP32', 'MQTT', 'Wokwi'] },
    { category: 'Product and research', items: ['Challenge-Based Learning', 'User research', 'Usability testing', 'PRDs', 'Agile and Scrum', 'Experimental design'] },
    { category: 'Languages', items: ['English (full professional)', 'Indonesian (native)', 'Javanese (native)', 'Spanish (elementary)'] },
  ],

  certifications: [
    { name: 'Fundamentals of Deep Learning', issuer: 'NVIDIA', url: 'https://learn.nvidia.com/certificates?id=0rJq1tiaQiKqtY_Ggux28Q' },
    { name: 'Building LLM Applications with Prompt Engineering', issuer: 'NVIDIA', url: 'https://learn.nvidia.com/certificates?id=JDSj5Ec8QSWhMN0EWrUl9A' },
    { name: 'Data Classification and Summarization Using IBM Granite', issuer: 'IBM', url: 'https://www.credly.com/badges/a9d852a7-f5b6-4a7e-a557-4ef9a3bba7db' },
    { name: 'Belajar Dasar Data Science', issuer: 'Dicoding Indonesia', url: 'https://www.dicoding.com/certificates/07Z64DKGWPQR' },
    { name: 'Teaching Assistant', issuer: 'BINUS University', url: 'https://drive.google.com/file/d/16m5YsVkMUHmd7GyY4_bszUQwPjqp18O5/view' },
    { name: 'C Trainer Certificate', issuer: 'Bina Nusantara Computer Club', url: 'https://drive.google.com/file/d/1Ocr9yxH1AA5MurUpKyxdEtBXc1qROT3f/view' },
  ],
};

export default cvData;
