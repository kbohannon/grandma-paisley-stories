/* ==========================================================================
   Grandma & Paisley's Story Studio — Application Engine
   Zero-dependency vanilla JS:
   - Rich 6-page personalized picture book generator
   - Interactive Reader with Web Speech API Read Aloud & Inline Editing
   - Adventure Journal with Canvas photo thumbnailing & Story pre-fill
   - Keepsake Wooden Shelf & Crisp Printable PDF Book Builder
   - Offline LocalStorage + Supabase Cloud Sync (`user_storybooks`) + JSON Backup
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Configuration & Constants
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = 'grandma_paisley_story_studio_v1';
  const SUPABASE_URL = 'https://yhxeeakfwmndvpnjmwrz.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_W5Vsw5sDqTy5vuwrjSicsA_7u5sUXPm';
  const SUPABASE_ESM_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
  const SUPABASE_TABLE = 'user_storybooks';

  /* ------------------------------------------------------------------------
     Story Studio Choice Catalogs
     ------------------------------------------------------------------------ */
  const COMPANIONS = [
    {
      id: 'ladybug',
      name: 'Lucky Ladybug',
      petName: 'Pip the Lucky Ladybug',
      shortName: 'Pip',
      tagline: 'Rosy wings & tiny giggles',
      greeting: 'fluttered gently onto the tip of Paisley Jane’s thumb and gave a tiny polka-dot bow',
      voiceSound: '“Bzz-hee-hee! Follow my sparkles, Paisley!”',
      helperAction: 'zipped up high in dizzy golden loops, shining a rosy lantern light right where they needed to look',
      celebrateAction: 'did three upside-down somersaults in midair and landed right on Paisley’s nose with a ticklish giggle',
      goodnightAction: 'folded his rosy spotted wings like a tiny satin blanket and curled up beside the pillow',
      funnyLine: 'Pip sneezed such a tiny polka-dot sneeze that two marshmallows bounced across the floor and Paisley laughed until her cheeks turned rosy!',
    },
    {
      id: 'unicorn',
      name: 'Starlight Unicorn',
      petName: 'Luna the Starlight Unicorn',
      shortName: 'Luna',
      tagline: 'Golden horn & stardust mane',
      greeting: 'trotted softly out of the silver mist, her golden horn humming like a lullaby bell',
      voiceSound: '“Hello, sweet Paisley Jane! Ready for a wonder?”',
      helperAction: 'lowered her glowing horn and brushed a ribbon of soft stardust right across the tangle',
      celebrateAction: 'pranced in a gentle circle, scattering warm honey-gold sparkles that floated like dandelion fluff',
      goodnightAction: 'tucked her snowy hooves beneath her starry quilt and hummed a soft pony lullaby',
      funnyLine: 'Luna accidentally tickled Paisley’s ear with her glittery mane and let out the silliest little unicorn snort-giggle!',
    },
    {
      id: 'puppy',
      name: 'Fluffy Puppy',
      petName: 'Biscuit the Fluffy Puppy',
      shortName: 'Biscuit',
      tagline: 'Waggy tail & warm snuggles',
      greeting: 'bounded up with floppy honey-brown ears bouncing and a berry-red bandana fluttering',
      voiceSound: '“Arf! Arf! Let’s sniff out some magic, Paisley!”',
      helperAction: 'wiggled his button nose close to the ground, tapped his fluffy paw twice, and uncovered the hidden clue',
      celebrateAction: 'spun in two happy circles chasing his own waggy tail and gave Paisley a soft puppy kiss on the cheek',
      goodnightAction: 'turned around three cozy times on the patchwork quilt and let out a long, contented puppy sigh',
      funnyLine: 'Biscuit got a tiny tuft of starlight stuck right on his wet nose and tried to look at it cross-eyed, making Paisley burst into giggles!',
    },
    {
      id: 'owl',
      name: 'Wise Library Owl',
      petName: 'Barnaby the Wise Library Owl',
      shortName: 'Barnaby',
      tagline: 'Golden spectacles & cozy stories',
      greeting: 'glided down on whisper-soft feathers, adjusting his round golden librarian spectacles',
      voiceSound: '“Hoo-hoo, dear Paisley Jane! Every grand adventure begins on Page One.”',
      helperAction: 'opened a miniature leather-bound map tucked beneath his wing and hooted a gentle clue in rhyme',
      celebrateAction: 'flapped his cinnamon wings in delight and showered them in tiny paper stars cut from old bookmarks',
      goodnightAction: 'perched quietly on the headboard, tucked his tiny spectacles away, and whispered one last sleepy “hoo-hoo”',
      funnyLine: 'Barnaby’s golden spectacles slid right down to the tip of his beak, and he hooted, “Goodness gracious, I nearly read that map upside down!”',
    },
    {
      id: 'mermaid',
      name: 'Mermaid Princess',
      petName: 'Coralie the Mermaid Princess',
      shortName: 'Coralie',
      tagline: 'Shimmering tail & sea-song magic',
      greeting: 'rose gracefully in a swirl of iridescent bubbles, her pearl crown catching the golden glow',
      voiceSound: '“Splash and shimmer, Paisley! Listen to the song the water is singing.”',
      helperAction: 'sang three shimmering mermaid notes that lifted floating bubbles like tiny glowing lanterns',
      celebrateAction: 'twirled through a fountain of pearl-bright bubbles that popped into tiny rainbows whenever Paisley clapped',
      goodnightAction: 'drifted onto a soft moonbeam hammock, humming the gentle rhythm of faraway ocean waves',
      funnyLine: 'Coralie blew a giant shimmering bubble that floated straight onto Paisley’s head like a wobbly crystal crown!',
    },
  ];

  const WORLDS = [
    {
      id: 'meadow',
      name: 'Starlight Meadow',
      shortPlace: 'the Starlight Meadow',
      tagline: 'Wildflowers, fireflies & willow lanterns',
      openingScene: 'Just past the garden gate where the fireflies begin to blink, a rolling meadow of soft sage grass stretched beneath a honey-warm sky. Wildflowers nodded like tiny bells in the evening breeze, and stepping stones glowed faintly beneath Paisley Jane’s shoes.',
      discoveryScene: 'Near the ancient lantern-willow tree, a ring of golden dandelions parted to reveal a secret pebble archway twinkling with dewdrop lights.',
      challengeScene: 'Suddenly, a playful puff of twilight mist drifted over the meadow, and three shy baby fireflies lost track of their glowing willow lantern. Without its warm amber beam, the meadow felt a little too dim for bedtime songs.',
      solutionResult: 'A warm ribbon of golden light stretched across the grass, guiding every single firefly back to the willow lantern until the whole meadow twinkled like a blanket of stars.',
      celebrationScene: 'The wildflowers swayed in a soft meadow waltz while dozens of fireflies traced Paisley Jane’s name in warm loops of gold across the night air.',
      goodnightScene: 'Back beside the quiet willow tree, the cricket choir softened to a hush and the smiling crescent moon draped a silver lullaby over the meadow.',
      whisperOpening: 'Ask Paisley: If we walked through Starlight Meadow tonight, what color flowers would you pick first?',
      whisperEnd: 'Whisper together: Goodnight, fireflies. Goodnight, willow lantern. Goodnight, sweet Paisley Jane.',
    },
    {
      id: 'treehouse',
      name: 'Secret Library Treehouse',
      shortPlace: 'the Secret Library Treehouse',
      tagline: 'Tucked high in an oak full of glowing books',
      openingScene: 'High in the welcoming arms of a grand old oak tree sat a cozy wooden treehouse with arched windows glowing like warm tea. Inside, floor-to-ceiling shelves held miniature picture books whose pages fluttered softly like butterfly wings.',
      discoveryScene: 'Behind a shelf labeled “Stories Waiting for Paisley Jane,” a tiny brass latch clicked open, revealing a hidden reading nook lined with velvet pillows and floating golden bookplates.',
      challengeScene: 'Uh-oh! A mischievous gust of evening wind had whisked through the arched window and scattered the glowing bedtime chapter pages right off the reading table! They fluttered near the rafters like shy paper birds.',
      solutionResult: 'One by one, the fluttering pages glided gently down in perfect order, tucking themselves back into the velvet-bound storybook with a soft, satisfied rustle.',
      celebrationScene: 'Every lantern in the Secret Library Treehouse brightened to honey gold, and the shelves hummed a quiet library applause just for Paisley Jane.',
      goodnightScene: 'Curled in the treehouse window seat beneath the whispering oak leaves, the books closed their covers softly and waited for tomorrow’s chapter.',
      whisperOpening: 'Ask Paisley: What cozy snack would we bring up the rope ladder into our Secret Library Treehouse?',
      whisperEnd: 'Whisper together: Goodnight, little books. Goodnight, oak tree. Sweet dreams, Paisley Jane.',
    },
    {
      id: 'beach',
      name: 'Gulf Shores Beach',
      shortPlace: 'Gulf Shores Beach',
      tagline: 'Sugar-white sand, seashells & turquoise waves',
      openingScene: 'Down at Gulf Shores Beach, the sugar-white sand felt cool and powdery beneath Paisley Jane’s toes. Gentle turquoise waves whispered shhh-shhh along the shore while sea oats danced along the dunes in the pastel twilight.',
      discoveryScene: 'At the edge of a sparkling tidepool, Paisley spotted a spiral of pearly pink seashells arranged like a tiny mermaid crown, each one humming softly with ocean echoes.',
      challengeScene: 'Just then, a playful tumbling wave splashed a little too high and carried a tiny baby sea turtle’s glowing shell-lantern back toward the foamy ripples. The little turtle blinked up, unsure which dune led to its cozy nest.',
      solutionResult: 'A gentle shimmer of moonlight lit a smooth, safe sandy pathway all the way up the soft dune, and the baby sea turtle waddled happily home with a grateful little flipper wave.',
      celebrationScene: 'The Gulf waves sparkled like scattered silver coins, and sea stars winked hello in the shallow tidepool as Paisley spun barefoot in the warm evening sand.',
      goodnightScene: 'Listening to the slow, steady shhh-shhh of the Gulf Shores tide, Paisley nestled into a soft striped beach quilt beneath a sky brimming with constellations.',
      whisperOpening: 'Ask Paisley: Can you make the gentle shhh-shhh sound of the Gulf Shores waves with Grandma?',
      whisperEnd: 'Whisper together: Goodnight, seashells. Goodnight, gentle waves. Sweet dreams, Paisley Jane.',
    },
    {
      id: 'museum',
      name: "Children's Museum After Dark",
      shortPlace: "the Children's Museum After Dark",
      tagline: 'Friendly dinosaurs & starry discovery halls',
      openingScene: 'When the evening doors clicked shut at the Children’s Museum, the grand skylight filled with stars and the exhibits began to wake up with gentle magic. Even the tall smiling dinosaur stretched its long neck and winked down at Paisley Jane.',
      discoveryScene: 'Beneath the twinkling discovery arch, a trail of tiny glowing dinosaur footprints led past the carousel horses toward a secret wonder-gallery nobody sees in the daytime.',
      challengeScene: 'Oh dear! The friendly museum brontosaurus had misplaced his glowing star-badge somewhere between the dinosaur bones and the giant spiral ramp, and without it, the starry skylight carousel couldn’t play its bedtime music.',
      solutionResult: 'Tucked right behind a colorful stack of giant building blocks, the star-badge chimed to life! As soon as Paisley placed it back on the pedestal, the whole museum skylight shimmered with warm golden music.',
      celebrationScene: 'The carousel horses bobbed softly to a twinkling lullaby, and the friendly dinosaur bowed his long neck low so Paisley could give his nose a gentle goodnight pat.',
      goodnightScene: 'One by one, the discovery halls dimmed to a cozy starry glow, and the museum promised to save its very best adventures for Paisley’s next morning visit.',
      whisperOpening: 'Ask Paisley: Which exhibit at the Children’s Museum do you think wakes up first after dark?',
      whisperEnd: 'Whisper together: Goodnight, friendly dinosaur. Goodnight, starry carousel. Sweet dreams, Paisley Jane.',
    },
    {
      id: 'kitchen',
      name: "Grandma's Cookie Kitchen",
      shortPlace: "Grandma's Cookie Kitchen",
      tagline: 'Warm cinnamon, golden ovens & sweet giggles',
      openingScene: 'The sweetest smell in the whole wide world floated out of Grandma’s Cookie Kitchen — warm vanilla, cinnamon sugar, and butter toasted to honey gold. Two aprons hung waiting by the pantry door, one for Grandma Krista and a berry-rose one just Paisley Jane’s size.',
      discoveryScene: 'Inside the ceramic cookie jar on the wooden shelf, a pinch of shimmering star-sugar twinkled like frost on a winter morning, whispering that tonight’s batch of bedtime cookies would be extra magical.',
      challengeScene: 'Whoops-a-daisy! A playful cloud of snowy flour puffed right out of the mixing bowl, covering the recipe card in soft white drifts! Without Grandma’s secret pinch of sweet spice, the star-shaped cookies wouldn’t know how to rise.',
      solutionResult: 'With a cheerful swish and a sprinkle of golden cinnamon, the recipe card shone clean again and the oven window glowed warm as a tray of crescent-moon cookies puffed to perfection.',
      celebrationScene: 'Warm cookies clinked gently onto a floral plate beside two tiny mugs of cocoa-steamed milk, filling the kitchen with the happiest, coziest giggles.',
      goodnightScene: 'With one last sweet crumb brushed from her chin and the kitchen window glowing softly against the night sky, Paisley felt wrapped in Grandma’s warmest love.',
      whisperOpening: 'Ask Paisley: What shape cookie should we cut out first in Grandma’s Cookie Kitchen?',
      whisperEnd: 'Whisper together: Goodnight, warm oven. Goodnight, cookie jar. Sweet dreams, Paisley Jane.',
    },
    {
      id: 'zoo',
      name: 'Indy Zoo by Moonlight',
      shortPlace: 'the Indy Zoo by Moonlight',
      tagline: 'String-lit garden paths & gentle animal friends',
      openingScene: 'Strings of warm golden fairy lights draped across the garden arches of the Indy Zoo, turning the winding walkways into a peaceful moonlit park. Above the leafy treetops, a gentle spotted giraffe leaned down to say hello to Paisley Jane.',
      discoveryScene: 'Down by the quiet garden pond, a glowing lantern signpost pointed toward the secret Moonbeam Pavilion where the zoo’s sleepiest animals gather for their bedtime story.',
      challengeScene: 'Listen closely! A little baby elephant near the willow hedge had lost his favorite bedtime lullaby rhythm and couldn’t stop doing tiny restless tip-toes in the grass. All the animals whispered softly, wondering how to help him settle in.',
      solutionResult: 'A slow, soothing melody floated beneath the string lights like warm moonlight, and the baby elephant swayed happily, curled his trunk in a smile, and nestled right beside his mama.',
      celebrationScene: 'The tall giraffe nodded proudly, the red pandas clapped their fuzzy paws from the branches, and the fairy lights above the Indy Zoo twinkled in soft applause.',
      goodnightScene: 'Along the hushed moonlit paths, every animal friend tucked in beneath the silver stars, waving a quiet goodnight to their favorite visitor, Paisley Jane.',
      whisperOpening: 'Ask Paisley: Which animal at the Indy Zoo do you think snores the funniest at bedtime?',
      whisperEnd: 'Whisper together: Goodnight, tall giraffe. Goodnight, baby elephant. Sweet dreams, Paisley Jane.',
    },
  ];

  const KEEPSAKES = [
    {
      id: 'bookmark',
      name: 'Golden Bookmark',
      tagline: 'Holds the place of every wonder',
      wakeUp: 'tucked safely in her pocket, the Golden Bookmark warmed like a tiny sunbeam and began to chime softly',
      clueAction: 'Its silky berry-rose tassel floated upward, pointing straight ahead like a gentle pointer wand.',
      magicUse: 'Paisley Jane held up the Golden Bookmark and traced a shimmering arc through the air, marking the exact spot where the magic belonged.',
      bedtimeRest: 'The Golden Bookmark slipped neatly between the final pages of the night, keeping every sweet memory safe until morning.',
    },
    {
      id: 'whisk',
      name: 'Sparkle Whisk',
      tagline: 'Stirs up giggles & golden light',
      wakeUp: 'held snug in her hand, the Sparkle Whisk gave a cheerful little jingle and swirled a ribbon of honey-gold stardust',
      clueAction: 'With one tiny flick of Paisley’s wrist, shimmering cinnamon-bright sparkles danced forward to light the path.',
      magicUse: 'Paisley Jane stirred the evening air three gentle times with her Sparkle Whisk, whipping the tangle into soft, glowing clouds of wonder.',
      bedtimeRest: 'The Sparkle Whisk gave one last soft tinkle and rested peacefully on the bedside table, still faintly warm with magic.',
    },
    {
      id: 'compass',
      name: 'Wishing Compass',
      tagline: 'Always points toward kindness & home',
      wakeUp: 'resting in her palm, the brass Wishing Compass clicked open and its rose-gold needle spun toward a twinkling star',
      clueAction: 'Instead of pointing north, the Wishing Compass pointed straight toward whatever needed a friend most.',
      magicUse: 'Paisley Jane held the Wishing Compass steady, whispered a warm wish from her heart, and watched its golden dial glow like a lighthouse.',
      bedtimeRest: 'The Wishing Compass clicked softly shut, its tiny needle pointing straight toward sweet dreams and Grandma’s hug.',
    },
    {
      id: 'paintbrush',
      name: 'Rainbow Paintbrush',
      tagline: 'Paints watercolor magic into the sky',
      wakeUp: 'tucked behind her ear, the Rainbow Paintbrush shimmered with swirls of honey gold, berry rose, and meadow sage',
      clueAction: 'One playful dab in the air left glowing watercolor stepping-dots that floated gently ahead of them.',
      magicUse: 'Paisley Jane swished her Rainbow Paintbrush in a grand curving stroke, painting a warm bridge of glowing watercolor light.',
      bedtimeRest: 'The Rainbow Paintbrush brushed one tiny silver star onto the night sky before resting quietly beside her pillow.',
    },
  ];

  const LESSONS = [
    {
      id: 'brave',
      name: 'Brave Heart',
      tagline: 'Small steps can shine very bright',
      grandmaWisdom: '“Being brave doesn’t mean never feeling unsure,” Grandma Krista always says. “It means taking one gentle step with love in your pocket.”',
      paisleyResponse: 'Paisley Jane took one deep, steady breath, felt her brave heart thump-thump like a tiny drum, and stepped right forward.',
      blessing: 'Tonight, sleep snug knowing you carry the bravest, brightest heart in the whole wide world, sweet Paisley Jane.',
    },
    {
      id: 'kind',
      name: 'Kind Friend',
      tagline: 'Gentle words make magic grow',
      grandmaWisdom: '“The very best magic in any book,” Grandma Krista always says, “starts when we notice someone who needs a kind friend.”',
      paisleyResponse: 'Paisley Jane offered her sweetest smile and spoke in her softest, kindest voice, making everyone nearby feel safe and cherished.',
      blessing: 'Tonight, drift off to sleep wrapped in all the kindness you shared today, dear Paisley Jane.',
    },
    {
      id: 'curious',
      name: 'Curious Explorer',
      tagline: 'Every “I wonder…” opens a door',
      grandmaWisdom: '“Never stop asking ‘I wonder why,’” Grandma Krista always says, “because curious minds find the loveliest treasures.”',
      paisleyResponse: 'Paisley Jane tilted her head with bright, curious eyes, looked a little closer than anyone else, and noticed the secret detail right away.',
      blessing: 'Tonight, let your curious mind float through starry adventures until morning brings new wonders, sweet Paisley Jane.',
    },
    {
      id: 'sleepy',
      name: 'Cozy Sleepytime',
      tagline: 'Soft whispers, warm quilts & sweet dreams',
      grandmaWisdom: '“When the moon climbs high,” Grandma Krista always whispers, “even the grandest adventures love a soft quilt and a slow breath.”',
      paisleyResponse: 'Paisley Jane moved gently and unhurriedly, humming a calm, cozy tune that settled everything around them like a warm blanket.',
      blessing: 'Close your eyes softly now, sweet Paisley Jane — the moon is smiling, Grandma loves you to the stars and back, and sweet dreams are waiting.',
    },
  ];

  const PAGE_CHAPTERS = [
    'Page 1 · Once Upon a Wonder',
    'Page 2 · A Shimmering Clue',
    'Page 3 · A Gentle Puzzle',
    'Page 4 · Side by Side',
    'Page 5 · The Warmest Glow',
    'Page 6 · Goodnight, Sweet Paisley',
  ];

  /* ------------------------------------------------------------------------
     Helper Lookups & Formatting
     ------------------------------------------------------------------------ */
  function byId(list, id) {
    return list.find((item) => item.id === id) || list[0];
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDisplayDate(iso) {
    if (!iso) return '';
    const parts = iso.split('T')[0].split('-');
    if (parts.length !== 3) return iso;
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanDetailPhrase(raw) {
    const trimmed = String(raw || '').trim().replace(/[.!?]+$/, '');
    return trimmed;
  }

  /* ------------------------------------------------------------------------
     Rich 6-Page Personalized Storybook Generator
     ------------------------------------------------------------------------ */
  function suggestStoryTitle(selection) {
    const world = byId(WORLDS, selection.world);
    const companion = byId(COMPANIONS, selection.companion);
    const keepsake = byId(KEEPSAKES, selection.keepsake);

    if (selection.world === 'treehouse' && selection.companion === 'owl' && selection.keepsake === 'bookmark') {
      return 'Paisley Jane & The Secret Library Treehouse';
    }
    const templates = {
      meadow: `Paisley Jane & the ${companion.name} of Starlight Meadow`,
      treehouse: `Paisley Jane & The Secret Library Treehouse`,
      beach: `Paisley Jane’s ${keepsake.name} at Gulf Shores`,
      museum: `Paisley Jane & the Museum After Dark`,
      kitchen: `Paisley Jane & Grandma’s Magical Cookie Kitchen`,
      zoo: `Paisley Jane at the Indy Zoo by Moonlight`,
    };
    return templates[world.id] || `Paisley Jane & ${world.name}`;
  }

  function generateStoryBook(selection) {
    const companion = byId(COMPANIONS, selection.companion);
    const world = byId(WORLDS, selection.world);
    const keepsake = byId(KEEPSAKES, selection.keepsake);
    const lesson = byId(LESSONS, selection.lesson);
    const detail = cleanDetailPhrase(selection.customDetail);
    const title = (selection.customTitle || '').trim() || suggestStoryTitle(selection);

    const detailPage2 = detail
      ? ` Even better, tucked right beside the glowing clue was a joyful reminder of ${detail} — Paisley Jane’s favorite kind of magic!`
      : '';
    const detailPage5 = detail
      ? ` They even paused to celebrate by ${detail}, sharing the kind of happy giggles that echo all the way to the moon.`
      : '';
    const detailPage6 = detail
      ? ` She smiled as she remembered ${detail} and every sparkling moment they had shared.`
      : '';

    const pages = [
      {
        beat: 0,
        chapter: PAGE_CHAPTERS[0],
        text: `${world.openingScene}\n\nJust as Paisley Jane looked around with sparkling eyes, ${companion.petName} ${companion.greeting}. ${companion.voiceSound} And ${keepsake.wakeUp}.`,
        whisper: world.whisperOpening,
      },
      {
        beat: 1,
        chapter: PAGE_CHAPTERS[1],
        text: `${world.discoveryScene} ${keepsake.clueAction}${detailPage2}\n\n“Look, ${companion.shortName}!” whispered Paisley Jane, tiptoeing closer. Everything in ${world.shortPlace} seemed to sparkle brighter whenever the two of them explored together.`,
        whisper: `Ask Paisley: What do you think ${keepsake.name.toLowerCase()} is pointing toward?`,
      },
      {
        beat: 2,
        chapter: PAGE_CHAPTERS[2],
        text: `${world.challengeScene}\n\n${companion.shortName} tilted his head softly, wondering what to do. Right then, Paisley Jane remembered a special whisper from home: ${lesson.grandmaWisdom}`,
        whisper: `Ask Paisley: If you were right there with ${companion.shortName}, how would you help?`,
      },
      {
        beat: 3,
        chapter: PAGE_CHAPTERS[3],
        text: `${lesson.paisleyResponse} Together with ${companion.shortName}, they made a gentle plan. ${companion.petName} ${companion.helperAction}, while ${keepsake.magicUse}\n\n${world.solutionResult}`,
        whisper: `Cheer together: Hooray for Paisley Jane and ${companion.shortName} working side by side!`,
      },
      {
        beat: 4,
        chapter: PAGE_CHAPTERS[4],
        text: `${world.celebrationScene} ${companion.shortName} ${companion.celebrateAction}${detailPage5}\n\n“We did it together!” beamed Paisley Jane, giving ${companion.shortName} the warmest thank-you hug. Tonight had been a true ${lesson.name.toLowerCase()} adventure from start to finish.`,
        whisper: `Ask Paisley: What was your very favorite part of tonight’s adventure?`,
      },
      {
        beat: 5,
        chapter: PAGE_CHAPTERS[5],
        text: `${world.goodnightScene} ${keepsake.bedtimeRest} Right beside her, ${companion.shortName} ${companion.goodnightAction}.${detailPage6}\n\n${lesson.blessing}`,
        whisper: world.whisperEnd,
      },
    ];

    const now = new Date().toISOString();
    return {
      id: makeId('story'),
      title,
      dedication: 'Written with love by Grandma Krista & Paisley Jane',
      companion: companion.id,
      world: world.id,
      keepsake: keepsake.id,
      lesson: lesson.id,
      customDetail: detail,
      pages,
      createdAt: now,
      updatedAt: now,
    };
  }

  /* ------------------------------------------------------------------------
     Starter Seed Data (1 Magical Starter Story + 3 Warm Starter Adventures)
     ------------------------------------------------------------------------ */
  function createSeedStory() {
    const story = generateStoryBook({
      companion: 'owl',
      world: 'treehouse',
      keepsake: 'bookmark',
      lesson: 'curious',
      customDetail: 'reading picture books with warm cinnamon tea',
      customTitle: 'Paisley Jane & The Secret Library Treehouse',
    });
    story.id = 'seed_story_treehouse';
    story.dedication = 'For Paisley Jane — may you always find magic between the pages. Love, Grandma Krista';
    story.createdAt = '2026-12-20T19:30:00.000Z';
    story.updatedAt = '2026-12-20T19:30:00.000Z';
    return story;
  }

  function createSeedAdventures() {
    return [
      {
        id: 'seed_adv_museum',
        title: "Children's Museum Dino Morning",
        date: '2026-12-12',
        place: "The Children's Museum of Indianapolis",
        sticker: '🦕 Big Discovery',
        memory: 'Paisley Jane stopped right under the giant smiling dinosaur, put her hands on her hips, and whispered, “Grandma, I think he likes picture books too!” Then we rode the carousel twice and giggled the whole way around.',
        photo: '',
        updatedAt: '2026-12-12T16:00:00.000Z',
      },
      {
        id: 'seed_adv_cookies',
        title: "Grandma's Christmas Cookie Kitchen",
        date: '2026-12-18',
        place: "Grandma Krista's Kitchen",
        sticker: '🍪 Sweet & Cozy',
        memory: 'Flour on Paisley’s button nose, star-shaped sugar cookies glowing in the oven, and extra honey-gold sprinkles on every single one. Paisley declared herself “Head Taste-Tester” and insisted we leave two cookies for the storybook owls.',
        photo: '',
        updatedAt: '2026-12-18T18:30:00.000Z',
      },
      {
        id: 'seed_adv_zoo',
        title: 'Indy Zoo & Picture Books',
        date: '2026-12-21',
        place: 'Indianapolis Zoo',
        sticker: '🦒 Animal Friends',
        memory: 'We waved to the tall giraffes and watched the sleepy baby elephant sway near the garden trees. Afterward we curled up with a stack of animal picture books and invented names for every giraffe we saw.',
        photo: '',
        updatedAt: '2026-12-21T17:15:00.000Z',
      },
    ];
  }

  /* ------------------------------------------------------------------------
     Application State & Persistence
     ------------------------------------------------------------------------ */
  const state = {
    stories: [],
    adventures: [],
    deletedStoryIds: [],
    deletedAdventureIds: [],
    twilight: false,
    activeView: 'create',
    wizard: {
      companion: 'owl',
      world: 'treehouse',
      keepsake: 'bookmark',
      lesson: 'curious',
      customDetail: '',
      customTitle: '',
      prefillTitle: '',
    },
    reader: {
      storyId: null,
      pageIndex: 0,
      editMode: false,
      isSpeaking: false,
      isPaused: false,
    },
    adventureDraftPhoto: '',
    sync: {
      client: null,
      user: null,
      lastSyncedAt: null,
      busy: false,
      autoSyncTimer: null,
    },
  };

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state.stories = Array.isArray(parsed.stories) ? parsed.stories : [];
        state.adventures = Array.isArray(parsed.adventures) ? parsed.adventures : [];
        state.deletedStoryIds = Array.isArray(parsed.deletedStoryIds) ? parsed.deletedStoryIds : [];
        state.deletedAdventureIds = Array.isArray(parsed.deletedAdventureIds) ? parsed.deletedAdventureIds : [];
        state.twilight = Boolean(parsed.twilight);
        return;
      }
    } catch (err) {
      console.warn('Could not read localStorage, loading warm starter library:', err);
    }

    // First-time launch: populate warm starter story & 3 starter adventures
    state.stories = [createSeedStory()];
    state.adventures = createSeedAdventures();
    saveLocalState(false);
  }

  function saveLocalState(triggerCloudSync = true) {
    try {
      const payload = {
        stories: state.stories,
        adventures: state.adventures,
        deletedStoryIds: state.deletedStoryIds,
        deletedAdventureIds: state.deletedAdventureIds,
        twilight: state.twilight,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.error('LocalStorage save error:', err);
      showToast('Storage is nearly full — try removing a large photo or downloading a JSON backup.');
    }

    updateCounts();

    if (triggerCloudSync && state.sync.user) {
      scheduleAutoSync();
    }
  }

  /* ------------------------------------------------------------------------
     DOM Helpers & Toasts
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);

  function showToast(message) {
    const region = $('toast-region');
    if (!region) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = message;
    region.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(6px)';
      item.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => item.remove(), 260);
    }, 3400);
  }

  function updateCounts() {
    const storyCount = $('nav-story-count');
    const advCount = $('nav-adventure-count');
    if (storyCount) storyCount.textContent = String(state.stories.length);
    if (advCount) advCount.textContent = String(state.adventures.length);
  }

  /* ------------------------------------------------------------------------
     Bedtime Twilight Lamp Toggle
     ------------------------------------------------------------------------ */
  function applyTwilightMode(enabled, persist = true) {
    state.twilight = Boolean(enabled);
    document.body.classList.toggle('twilight-mode', state.twilight);

    const metaTheme = $('theme-color-meta');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.twilight ? '#1A1E2E' : '#D9A13B');
    }

    const headerBtn = $('btn-twilight-toggle');
    const readerBtn = $('btn-reader-twilight');
    if (headerBtn) {
      headerBtn.setAttribute('aria-pressed', String(state.twilight));
      headerBtn.querySelector('.lamp-icon').textContent = state.twilight ? '☀️' : '🌙';
      headerBtn.querySelector('.lamp-label').textContent = state.twilight ? 'Daylight Parchment' : 'Twilight Lamp';
    }
    if (readerBtn) {
      readerBtn.setAttribute('aria-pressed', String(state.twilight));
      readerBtn.textContent = state.twilight ? '☀️ Parchment' : '🌙 Twilight';
    }

    if (persist) saveLocalState(false);

    // Refresh active illustration so sky warms/dims with Twilight Lamp
    if (state.activeView === 'reader' && state.reader.storyId) {
      renderReaderPage();
    }
    if (state.activeView === 'shelf') {
      renderBookshelf();
    }
  }

  /* ------------------------------------------------------------------------
     Navigation Between Studio Views
     ------------------------------------------------------------------------ */
  function switchView(viewName) {
    stopReadAloud();
    state.activeView = viewName;

    ['create', 'shelf', 'reader', 'journal'].forEach((name) => {
      const el = $(`view-${name}`);
      if (el) el.classList.toggle('is-active', name === viewName);
    });

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      const target = tab.getAttribute('data-view');
      const active = target === viewName || (viewName === 'reader' && target === 'shelf');
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (viewName === 'shelf') renderBookshelf();
    if (viewName === 'journal') renderJournal();
    if (viewName === 'reader') renderReader();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------------
     VIEW 1: Co-Create Story Studio Wizard
     ------------------------------------------------------------------------ */
  function renderChoiceGrid(containerId, items, category, selectedId) {
    const container = $(containerId);
    if (!container) return;

    container.innerHTML = items.map((item) => {
      const isSelected = item.id === selectedId;
      const iconSvg = window.StoryIllustrations.renderChoiceIcon(category, item.id);
      return `
        <button
          type="button"
          class="choice-card ${isSelected ? 'is-selected' : ''}"
          role="radio"
          aria-checked="${isSelected}"
          data-category="${category}"
          data-id="${item.id}"
        >
          <span class="choice-art">${iconSvg}</span>
          <span class="choice-title">${escapeHTML(item.name)}</span>
          <span class="choice-sub">${escapeHTML(item.tagline)}</span>
        </button>
      `;
    }).join('');
  }

  function renderWizard() {
    renderChoiceGrid('grid-companion', COMPANIONS, 'companion', state.wizard.companion);
    renderChoiceGrid('grid-world', WORLDS, 'world', state.wizard.world);
    renderChoiceGrid('grid-keepsake', KEEPSAKES, 'keepsake', state.wizard.keepsake);
    renderChoiceGrid('grid-lesson', LESSONS, 'lesson', state.wizard.lesson);

    $('input-custom-detail').value = state.wizard.customDetail;
    $('input-custom-title').value = state.wizard.customTitle;

    const banner = $('memory-prefill-banner');
    if (state.wizard.prefillTitle) {
      $('memory-prefill-text').textContent = `Pre-filled from “${state.wizard.prefillTitle}” — pick any companion or tweak a detail, then tap Weave!`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }

    updateWizardPreview();
  }

  function updateWizardPreview() {
    const companion = byId(COMPANIONS, state.wizard.companion);
    const world = byId(WORLDS, state.wizard.world);
    const keepsake = byId(KEEPSAKES, state.wizard.keepsake);
    const lesson = byId(LESSONS, state.wizard.lesson);

    const autoTitle = suggestStoryTitle(state.wizard);
    const titlePreview = $('preview-auto-title');
    if (titlePreview) {
      titlePreview.innerHTML = `Suggested title: <em>${escapeHTML(autoTitle)}</em>`;
    }

    const recipe = $('story-recipe-summary');
    if (recipe) {
      recipe.innerHTML = `
        <span class="recipe-pill">🐾 ${escapeHTML(companion.name)}</span>
        <span class="recipe-pill">🗺️ ${escapeHTML(world.name)}</span>
        <span class="recipe-pill">✨ ${escapeHTML(keepsake.name)}</span>
        <span class="recipe-pill">💛 ${escapeHTML(lesson.name)}</span>
      `;
    }
  }

  function handleSurpriseMe() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    state.wizard.companion = pick(COMPANIONS);
    state.wizard.world = pick(WORLDS);
    state.wizard.keepsake = pick(KEEPSAKES);
    state.wizard.lesson = pick(LESSONS);
    state.wizard.customTitle = '';
    state.wizard.prefillTitle = '';
    renderWizard();
    showToast('✨ Picked a magical surprise story recipe!');
  }

  function handleCreateStory() {
    state.wizard.customDetail = $('input-custom-detail').value.trim();
    state.wizard.customTitle = $('input-custom-title').value.trim();

    const newStory = generateStoryBook(state.wizard);
    state.stories.unshift(newStory);
    state.wizard.prefillTitle = '';
    saveLocalState(true);

    openStoryReader(newStory.id, 0);
    showToast(`📖 “${newStory.title}” is ready to read!`);
  }

  /* ------------------------------------------------------------------------
     VIEW 2: Our Keepsake Shelf
     ------------------------------------------------------------------------ */
  function renderBookshelf() {
    const container = $('bookshelf-container');
    if (!container) return;

    if (!state.stories.length) {
      container.innerHTML = `
        <div class="empty-state-card">
          <div style="font-size:2.4rem;">📚</div>
          <h3>Your Keepsake Shelf is Ready</h3>
          <p>Co-create your very first 6-page bedtime storybook with Paisley Jane!</p>
          <button type="button" class="primary-btn" id="btn-empty-create">✨ Create a Story</button>
        </div>
      `;
      const btn = $('btn-empty-create');
      if (btn) btn.addEventListener('click', () => switchView('create'));
      return;
    }

    // Group books in cozy wooden shelf rows (up to 4 per shelf row on wide screens)
    const perRow = 4;
    let html = '';
    for (let i = 0; i < state.stories.length; i += perRow) {
      const slice = state.stories.slice(i, i + perRow);
      html += `<div class="shelf-row-wrap"><div class="shelf-books-grid">`;
      html += slice.map((story) => {
        const companion = byId(COMPANIONS, story.companion);
        const world = byId(WORLDS, story.world);
        const coverSvg = window.StoryIllustrations.renderCoverSVG(story, state.twilight);
        return `
          <article class="book-cover-card" data-story-id="${escapeHTML(story.id)}">
            <div class="book-cover-visual" data-action="read" data-story-id="${escapeHTML(story.id)}" title="Open & Read Storybook">
              ${coverSvg}
            </div>
            <div class="book-cover-body">
              <h3 class="book-cover-title" data-action="read" data-story-id="${escapeHTML(story.id)}">${escapeHTML(story.title)}</h3>
              <div class="book-cover-meta">
                <span>${escapeHTML(companion.name)}</span>
                <span>·</span>
                <span>${escapeHTML(world.name)}</span>
              </div>
              <div class="book-cover-meta">
                <span>6 Pages</span>
                <span>·</span>
                <span>${escapeHTML(formatDisplayDate(story.createdAt))}</span>
              </div>
              <div class="book-cover-actions">
                <button type="button" class="book-mini-btn is-primary" data-action="read" data-story-id="${escapeHTML(story.id)}">📖 Read</button>
                <button type="button" class="book-mini-btn" data-action="print" data-story-id="${escapeHTML(story.id)}">🖨️ Print PDF</button>
                <button type="button" class="book-mini-btn" data-action="delete" data-story-id="${escapeHTML(story.id)}" aria-label="Delete book">🗑️</button>
              </div>
            </div>
          </article>
        `;
      }).join('');
      html += `</div><div class="shelf-plank" aria-hidden="true"></div></div>`;
    }

    container.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     VIEW 3: Interactive Story Reader, Inline Edit & Web Speech Read Aloud
     ------------------------------------------------------------------------ */
  function getCurrentStory() {
    return state.stories.find((s) => s.id === state.reader.storyId) || null;
  }

  function openStoryReader(storyId, pageIndex = 0) {
    state.reader.storyId = storyId;
    state.reader.pageIndex = pageIndex;
    state.reader.editMode = false;
    switchView('reader');
  }

  function renderReader() {
    const story = getCurrentStory();
    if (!story) {
      switchView('shelf');
      return;
    }

    const companion = byId(COMPANIONS, story.companion);
    const world = byId(WORLDS, story.world);
    const keepsake = byId(KEEPSAKES, story.keepsake);
    const lesson = byId(LESSONS, story.lesson);

    $('reader-book-title').textContent = story.title;
    $('reader-dedication').textContent = story.dedication || 'Written with love by Grandma Krista & Paisley Jane';
    $('reader-meta-tags').innerHTML = `
      <span class="meta-tag">🐾 ${escapeHTML(companion.name)}</span>
      <span class="meta-tag">🗺️ ${escapeHTML(world.name)}</span>
      <span class="meta-tag">✨ ${escapeHTML(keepsake.name)}</span>
      <span class="meta-tag">💛 ${escapeHTML(lesson.name)}</span>
    `;

    // Edit Mode UI
    const editBtn = $('btn-reader-edit');
    const editBanner = $('reader-edit-banner');
    editBtn.setAttribute('aria-pressed', String(state.reader.editMode));
    editBtn.textContent = state.reader.editMode ? '✅ Done Editing' : '✏️ Edit Story';
    editBanner.classList.toggle('hidden', !state.reader.editMode);

    if (state.reader.editMode) {
      $('edit-story-title').value = story.title;
      $('edit-story-dedication').value = story.dedication || '';
    }

    renderReaderPage();
  }

  function renderReaderPage() {
    const story = getCurrentStory();
    if (!story) return;

    const total = story.pages.length;
    const idx = Math.max(0, Math.min(state.reader.pageIndex, total - 1));
    state.reader.pageIndex = idx;
    const page = story.pages[idx];

    // Custom Watercolor SVG for this exact beat
    $('reader-illustration').innerHTML = window.StoryIllustrations.renderSceneSVG({
      world: story.world,
      companion: story.companion,
      keepsake: story.keepsake,
      beat: typeof page.beat === 'number' ? page.beat : idx,
      twilight: state.twilight,
    });

    $('reader-beat-label').textContent = page.chapter || PAGE_CHAPTERS[idx] || `Page ${idx + 1}`;
    $('reader-page-badge').textContent = `Page ${idx + 1} of ${total}`;

    // Prose vs Inline Editor
    const proseEl = $('reader-prose');
    const editorEl = $('reader-editor');
    const whisperBox = $('reader-whisper');

    proseEl.classList.toggle('hidden', state.reader.editMode);
    proseEl.classList.toggle('is-first-page', idx === 0);
    editorEl.classList.toggle('hidden', !state.reader.editMode);

    if (state.reader.editMode) {
      $('edit-page-text').value = page.text;
      $('edit-page-whisper').value = page.whisper || '';
      whisperBox.classList.add('hidden');
    } else {
      const paragraphs = String(page.text || '')
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);
      proseEl.innerHTML = paragraphs.map((p) => `<p>${escapeHTML(p)}</p>`).join('');

      if (page.whisper && page.whisper.trim()) {
        $('reader-whisper-text').textContent = page.whisper;
        whisperBox.classList.remove('hidden');
      } else {
        whisperBox.classList.add('hidden');
      }
    }

    // Navigation buttons & dots
    $('btn-prev-page').disabled = idx === 0;
    $('btn-next-page').disabled = idx === total - 1;
    $('btn-next-page').innerHTML = idx === total - 1
      ? 'The End ✨'
      : 'Next <span aria-hidden="true">→</span>';

    const dotsEl = $('reader-page-dots');
    dotsEl.innerHTML = story.pages.map((_, pIdx) => `
      <button
        type="button"
        class="page-dot ${pIdx === idx ? 'is-current' : ''}"
        data-page-index="${pIdx}"
        aria-label="Go to page ${pIdx + 1}"
        aria-selected="${pIdx === idx}"
      ></button>
    `).join('');
  }

  function persistCurrentPageEdits() {
    const story = getCurrentStory();
    if (!story || !state.reader.editMode) return;

    const newTitle = $('edit-story-title').value.trim();
    const newDedication = $('edit-story-dedication').value.trim();
    const newText = $('edit-page-text').value.trim();
    const newWhisper = $('edit-page-whisper').value.trim();

    if (newTitle) story.title = newTitle;
    story.dedication = newDedication || 'Written with love by Grandma Krista & Paisley Jane';
    if (newText) story.pages[state.reader.pageIndex].text = newText;
    story.pages[state.reader.pageIndex].whisper = newWhisper;
    story.updatedAt = new Date().toISOString();

    $('reader-book-title').textContent = story.title;
    $('reader-dedication').textContent = story.dedication;
    saveLocalState(true);
  }

  function goToReaderPage(newIndex) {
    const story = getCurrentStory();
    if (!story) return;
    if (state.reader.editMode) {
      persistCurrentPageEdits();
    }
    const clamped = Math.max(0, Math.min(newIndex, story.pages.length - 1));
    if (clamped === state.reader.pageIndex) return;

    const wasSpeaking = state.reader.isSpeaking && !state.reader.isPaused;
    stopReadAloud();
    state.reader.pageIndex = clamped;
    renderReaderPage();

    if (wasSpeaking) {
      startReadAloud();
    }
  }

  function toggleEditMode() {
    if (state.reader.editMode) {
      persistCurrentPageEdits();
      state.reader.editMode = false;
      renderReader();
      showToast('💾 Saved your storybook edits!');
    } else {
      stopReadAloud();
      state.reader.editMode = true;
      renderReader();
    }
  }

  function addFunnyLineToCurrentPage() {
    const story = getCurrentStory();
    if (!story) return;
    const companion = byId(COMPANIONS, story.companion);
    const textarea = $('edit-page-text');
    const current = textarea.value.trim();
    textarea.value = current ? `${current}\n\n${companion.funnyLine}` : companion.funnyLine;
    persistCurrentPageEdits();
    showToast('😂 Added a giggle to this page!');
  }

  /* ------------------------------------------------------------------------
     Web Speech API — Gentle Bedtime Read Aloud
     ------------------------------------------------------------------------ */
  function pickStorytellerVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const preferred = [
      'Samantha',
      'Karen',
      'Tessa',
      'Moira',
      'Ava',
      'Nicky',
      'Google US English',
      'Microsoft Aria',
      'Microsoft Zira',
    ];
    for (const name of preferred) {
      const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
      if (match) return match;
    }
    return voices.find((v) => v.lang && v.lang.startsWith('en-US')) || voices.find((v) => v.lang && v.lang.startsWith('en')) || null;
  }

  function updateReadAloudUI() {
    const btn = $('btn-read-aloud');
    const icon = $('read-aloud-icon');
    const label = $('read-aloud-label');
    const stopBtn = $('btn-read-stop');
    const pulse = $('reading-pulse');

    if (!btn) return;
    if (state.reader.isSpeaking && !state.reader.isPaused) {
      btn.classList.add('is-speaking');
      icon.textContent = '⏸';
      label.textContent = 'Pause';
      stopBtn.classList.remove('hidden');
      pulse.classList.remove('hidden');
    } else if (state.reader.isSpeaking && state.reader.isPaused) {
      btn.classList.add('is-speaking');
      icon.textContent = '▶️';
      label.textContent = 'Resume';
      stopBtn.classList.remove('hidden');
      pulse.classList.add('hidden');
    } else {
      btn.classList.remove('is-speaking');
      icon.textContent = '🔊';
      label.textContent = 'Read Aloud';
      stopBtn.classList.add('hidden');
      pulse.classList.add('hidden');
    }
  }

  function stopReadAloud() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.reader.isSpeaking = false;
    state.reader.isPaused = false;
    updateReadAloudUI();
  }

  function startReadAloud() {
    if (!('speechSynthesis' in window)) {
      showToast('Read Aloud is not supported in this browser.');
      return;
    }

    const story = getCurrentStory();
    if (!story) return;

    window.speechSynthesis.cancel();

    const page = story.pages[state.reader.pageIndex];
    const spokenText = state.reader.pageIndex === 0
      ? `${story.title}. ${page.text}`
      : page.text;

    const utterance = new SpeechSynthesisUtterance(spokenText);
    const voice = pickStorytellerVoice();
    if (voice) utterance.voice = voice;

    const rateVal = parseFloat($('select-speech-rate').value) || 0.93;
    utterance.rate = rateVal;
    utterance.pitch = 1.03;

    state.reader.isSpeaking = true;
    state.reader.isPaused = false;
    updateReadAloudUI();

    utterance.onend = () => {
      if (!state.reader.isSpeaking) return;
      const autoTurn = $('chk-auto-turn') && $('chk-auto-turn').checked;
      if (autoTurn && state.reader.pageIndex < story.pages.length - 1) {
        state.reader.pageIndex += 1;
        renderReaderPage();
        setTimeout(() => {
          if (state.reader.isSpeaking && !state.reader.isPaused) {
            startReadAloud();
          }
        }, 550);
      } else {
        state.reader.isSpeaking = false;
        state.reader.isPaused = false;
        updateReadAloudUI();
      }
    };

    utterance.onerror = () => {
      state.reader.isSpeaking = false;
      state.reader.isPaused = false;
      updateReadAloudUI();
    };

    window.speechSynthesis.speak(utterance);
  }

  function toggleReadAloud() {
    if (!('speechSynthesis' in window)) {
      showToast('Read Aloud is not available on this device.');
      return;
    }
    if (state.reader.editMode) {
      persistCurrentPageEdits();
      state.reader.editMode = false;
      renderReader();
    }

    if (!state.reader.isSpeaking) {
      startReadAloud();
    } else if (state.reader.isPaused) {
      window.speechSynthesis.resume();
      state.reader.isPaused = false;
      updateReadAloudUI();
    } else {
      window.speechSynthesis.pause();
      state.reader.isPaused = true;
      updateReadAloudUI();
    }
  }

  /* ------------------------------------------------------------------------
     Printable Keepsake Picture Book Builder (@media print -> PDF)
     ------------------------------------------------------------------------ */
  function printKeepsakeBook(storyId) {
    const story = state.stories.find((s) => s.id === storyId);
    if (!story) return;

    stopReadAloud();
    if (state.reader.editMode && state.reader.storyId === storyId) {
      persistCurrentPageEdits();
    }

    const companion = byId(COMPANIONS, story.companion);
    const world = byId(WORLDS, story.world);
    const keepsake = byId(KEEPSAKES, story.keepsake);
    const printEl = $('print-book');

    // 1. Dedicated Cover Page
    const coverSvg = window.StoryIllustrations.renderCoverSVG(story, false);
    let html = `
      <div class="print-sheet print-cover-sheet">
        <div class="print-sheet-inner-border"></div>
        <div>
          <p class="print-cover-kicker">Grandma &amp; Paisley’s Story Studio</p>
          <h1 class="print-cover-title">${escapeHTML(story.title)}</h1>
        </div>

        <div class="print-cover-art">${coverSvg}</div>

        <div>
          <p class="print-cover-byline">${escapeHTML(story.dedication || 'Written with love by Grandma Krista & Paisley Jane')}</p>
          <p class="print-cover-meta">Starring Paisley Jane &amp; ${escapeHTML(companion.name)} · ${escapeHTML(world.name)} · ${escapeHTML(keepsake.name)}</p>
          <p class="print-cover-meta">${escapeHTML(formatDisplayDate(story.createdAt))}</p>
        </div>
      </div>
    `;

    // 2. All 6 Illustrated Storybook Pages (1 page per print sheet)
    story.pages.forEach((page, idx) => {
      const sceneSvg = window.StoryIllustrations.renderSceneSVG({
        world: story.world,
        companion: story.companion,
        keepsake: story.keepsake,
        beat: typeof page.beat === 'number' ? page.beat : idx,
        twilight: false,
      });

      const paragraphs = String(page.text || '')
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${escapeHTML(p)}</p>`)
        .join('');

      html += `
        <div class="print-sheet">
          <div class="print-sheet-inner-border"></div>
          <div>
            <div class="print-story-header">
              <span>${escapeHTML(story.title)}</span>
              <span>${escapeHTML(page.chapter || PAGE_CHAPTERS[idx] || `Page ${idx + 1}`)}</span>
            </div>
            <div class="print-story-art">${sceneSvg}</div>
            <div class="print-story-prose">${paragraphs}</div>
            ${page.whisper ? `<div class="print-story-whisper">💛 ${escapeHTML(page.whisper)}</div>` : ''}
          </div>
          <div class="print-page-footer">— ${idx + 1} —</div>
        </div>
      `;
    });

    // 3. Dedicated Back Cover
    const backVignette = window.StoryIllustrations.renderBackCoverSVG();
    html += `
      <div class="print-sheet print-back-sheet">
        <div class="print-sheet-inner-border"></div>
        <div>
          <h2 class="print-back-title">The End</h2>
          <p class="print-back-subtitle">Sweet Dreams, Paisley Jane</p>
        </div>
        <div class="print-back-vignette">${backVignette}</div>
        <p class="print-back-colophon">
          Bound with giggles, bedtime whispers, and warm hugs.<br>
          <strong>Written with love by Grandma Krista &amp; Paisley Jane</strong><br>
          Printed from Grandma &amp; Paisley’s Story Studio
        </p>
      </div>
    `;

    printEl.innerHTML = html;

    // Give browser one paint frame so SVGs lay out cleanly before opening Print / Save as PDF dialog
    requestAnimationFrame(() => {
      setTimeout(() => window.print(), 120);
    });
  }

  /* ------------------------------------------------------------------------
     VIEW 4: Grandma & Paisley Adventure Journal
     ------------------------------------------------------------------------ */
  function renderJournal() {
    const grid = $('journal-grid');
    if (!grid) return;

    if (!state.adventures.length) {
      grid.innerHTML = `
        <div class="empty-state-card" style="grid-column: 1 / -1;">
          <div style="font-size:2.4rem;">🌻</div>
          <h3>Start Your Adventure Journal</h3>
          <p>Log museum mornings, cookie baking, zoo visits, and sweet Paisley quotes — then turn any memory into a bedtime storybook!</p>
          <button type="button" class="primary-btn" id="btn-empty-adventure">🌻 Log First Adventure</button>
        </div>
      `;
      const btn = $('btn-empty-adventure');
      if (btn) btn.addEventListener('click', () => openAdventureModal(null));
      return;
    }

    const sorted = [...state.adventures].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    grid.innerHTML = sorted.map((adv) => `
      <article class="adventure-card" data-adv-id="${escapeHTML(adv.id)}">
        ${adv.photo ? `
          <div class="adventure-photo-wrap">
            <img src="${adv.photo}" alt="${escapeHTML(adv.title)}">
          </div>
        ` : ''}
        <div class="adventure-card-inner">
          <div class="adventure-top-meta">
            <span class="sticker-badge">${escapeHTML(adv.sticker || '🌟 Pure Magic')}</span>
            <span class="adventure-date">${escapeHTML(formatDisplayDate(adv.date))}</span>
          </div>
          <h3>${escapeHTML(adv.title)}</h3>
          <p class="adventure-place">📍 ${escapeHTML(adv.place)}</p>
          <p class="adventure-memory">${escapeHTML(adv.memory)}</p>

          <div class="adventure-actions">
            <button type="button" class="btn-turn-into-story" data-adv-action="to-story" data-adv-id="${escapeHTML(adv.id)}">
              ✨ Turn This Memory Into a Storybook!
            </button>
            <div class="adventure-sub-actions">
              <button type="button" class="text-btn" data-adv-action="edit" data-adv-id="${escapeHTML(adv.id)}">✏️ Edit</button>
              <button type="button" class="text-btn text-btn-danger" data-adv-action="delete" data-adv-id="${escapeHTML(adv.id)}">🗑️ Delete</button>
            </div>
          </div>
        </div>
      </article>
    `).join('');
  }

  function openAdventureModal(advId) {
    const modal = $('modal-adventure');
    const existing = advId ? state.adventures.find((a) => a.id === advId) : null;

    $('modal-adventure-title').textContent = existing ? 'Edit Adventure Memory' : 'Log an Adventure Together';
    $('adv-id').value = existing ? existing.id : '';
    $('adv-title').value = existing ? existing.title : '';
    $('adv-date').value = existing ? (existing.date || todayISO()) : todayISO();
    $('adv-place').value = existing ? existing.place : '';
    $('adv-sticker').value = existing ? (existing.sticker || '🌟 Pure Magic') : '🌟 Pure Magic';
    $('adv-memory').value = existing ? existing.memory : '';
    $('adv-photo').value = '';

    state.adventureDraftPhoto = existing ? (existing.photo || '') : '';
    updateAdventurePhotoPreview();

    modal.classList.remove('hidden');
  }

  function updateAdventurePhotoPreview() {
    const box = $('adv-photo-preview-box');
    const img = $('adv-photo-preview');
    const removeBtn = $('btn-remove-photo');

    if (state.adventureDraftPhoto) {
      img.src = state.adventureDraftPhoto;
      box.classList.remove('hidden');
      removeBtn.classList.remove('hidden');
    } else {
      img.removeAttribute('src');
      box.classList.add('hidden');
      removeBtn.classList.add('hidden');
    }
  }

  function resizeImageToThumbnail(file, maxDim = 420) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read photo file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Could not decode photo.'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function saveAdventureFromForm(event) {
    event.preventDefault();
    const id = $('adv-id').value.trim();
    const title = $('adv-title').value.trim();
    const date = $('adv-date').value || todayISO();
    const place = $('adv-place').value.trim();
    const sticker = $('adv-sticker').value;
    const memory = $('adv-memory').value.trim();

    if (!title || !place || !memory) return;

    const now = new Date().toISOString();
    if (id) {
      const target = state.adventures.find((a) => a.id === id);
      if (target) {
        target.title = title;
        target.date = date;
        target.place = place;
        target.sticker = sticker;
        target.memory = memory;
        target.photo = state.adventureDraftPhoto;
        target.updatedAt = now;
      }
      showToast('🌻 Updated your adventure memory!');
    } else {
      state.adventures.unshift({
        id: makeId('adv'),
        title,
        date,
        place,
        sticker,
        memory,
        photo: state.adventureDraftPhoto,
        updatedAt: now,
      });
      showToast('🌻 Saved your new adventure to the journal!');
    }

    saveLocalState(true);
    closeModal('modal-adventure');
    renderJournal();
  }

  function turnAdventureIntoStory(advId) {
    const adv = state.adventures.find((a) => a.id === advId);
    if (!adv) return;

    const hay = `${adv.title} ${adv.place} ${adv.memory} ${adv.sticker}`.toLowerCase();

    // Smartly match the real-life outing to Story Studio choices
    let world = 'meadow';
    let keepsake = 'compass';
    let companion = 'owl';
    let lesson = 'curious';

    if (hay.includes('museum') || hay.includes('dino') || hay.includes('carousel')) {
      world = 'museum';
      keepsake = 'compass';
      companion = 'puppy';
      lesson = 'curious';
    } else if (hay.includes('cookie') || hay.includes('kitchen') || hay.includes('bak') || hay.includes('cinnamon') || hay.includes('flour')) {
      world = 'kitchen';
      keepsake = 'whisk';
      companion = 'ladybug';
      lesson = 'kind';
    } else if (hay.includes('zoo') || hay.includes('giraffe') || hay.includes('elephant') || hay.includes('animal')) {
      world = 'zoo';
      keepsake = 'paintbrush';
      companion = 'unicorn';
      lesson = 'kind';
    } else if (hay.includes('beach') || hay.includes('gulf') || hay.includes('ocean') || hay.includes('shell') || hay.includes('sand')) {
      world = 'beach';
      keepsake = 'compass';
      companion = 'mermaid';
      lesson = 'brave';
    } else if (hay.includes('library') || hay.includes('book') || hay.includes('read') || hay.includes('tree')) {
      world = 'treehouse';
      keepsake = 'bookmark';
      companion = 'owl';
      lesson = 'curious';
    }

    if (hay.includes('snuggle') || hay.includes('sleep') || hay.includes('bed')) {
      lesson = 'sleepy';
    }

    // Build a concise detail snippet from the memory
    const shortDetail = `${adv.title.toLowerCase()} at ${adv.place}`.slice(0, 110);

    state.wizard.world = world;
    state.wizard.keepsake = keepsake;
    state.wizard.companion = companion;
    state.wizard.lesson = lesson;
    state.wizard.customDetail = shortDetail;
    state.wizard.customTitle = `Paisley Jane & ${adv.title}`;
    state.wizard.prefillTitle = adv.title;

    renderWizard();
    switchView('create');
    showToast(`✨ Pre-filled Story Studio from “${adv.title}”!`);
  }

  /* ------------------------------------------------------------------------
     Supabase Cloud Sync (`user_storybooks`) + JSON Backup/Restore
     ------------------------------------------------------------------------ */
  function setSyncDot(mode, label) {
    const dot = $('sync-status-dot');
    const text = $('sync-status-text');
    if (dot) {
      dot.classList.remove('is-online', 'is-syncing');
      if (mode === 'online') dot.classList.add('is-online');
      if (mode === 'syncing') dot.classList.add('is-syncing');
    }
    if (text && label) text.textContent = label;
  }

  function showSyncMessage(targetId, message, isError = false) {
    const el = $(targetId);
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', isError);
    el.classList.remove('hidden');
  }

  async function ensureSupabaseClient() {
    if (state.sync.client) return state.sync.client;
    try {
      const mod = await import(SUPABASE_ESM_URL);
      state.sync.client = mod.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      });
      return state.sync.client;
    } catch (err) {
      console.warn('Supabase client unavailable (offline or blocked):', err);
      return null;
    }
  }

  function renderSyncModalState() {
    const signedOutBox = $('sync-signed-out');
    const signedInBox = $('sync-signed-in');

    if (state.sync.user) {
      signedOutBox.classList.add('hidden');
      signedInBox.classList.remove('hidden');
      $('sync-user-email').textContent = state.sync.user.email || 'Connected Account';
      $('sync-last-time').textContent = state.sync.lastSyncedAt
        ? `Last synced ${state.sync.lastSyncedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
        : 'Signed in · Ready to sync';
      setSyncDot('online', 'Synced');
    } else {
      signedOutBox.classList.remove('hidden');
      signedInBox.classList.add('hidden');
      setSyncDot('offline', 'Cloud Sync');
    }
  }

  function mergeByIdAndTime(localItems, remoteItems, deletedIds) {
    const deletedSet = new Set(deletedIds || []);
    const map = new Map();

    const consider = (item) => {
      if (!item || !item.id || deletedSet.has(item.id)) return;
      const existing = map.get(item.id);
      if (!existing) {
        map.set(item.id, item);
      } else {
        const tExisting = new Date(existing.updatedAt || existing.createdAt || 0).getTime();
        const tNext = new Date(item.updatedAt || item.createdAt || 0).getTime();
        if (tNext >= tExisting) {
          map.set(item.id, item);
        }
      }
    };

    (remoteItems || []).forEach(consider);
    (localItems || []).forEach(consider);

    return Array.from(map.values()).sort((a, b) => {
      const ta = new Date(a.createdAt || a.date || a.updatedAt || 0).getTime();
      const tb = new Date(b.createdAt || b.date || b.updatedAt || 0).getTime();
      return tb - ta;
    });
  }

  async function syncWithSupabase(silent = false) {
    if (!state.sync.user || state.sync.busy) return;
    const client = await ensureSupabaseClient();
    if (!client) {
      if (!silent) showSyncMessage('sync-live-message', 'You appear to be offline. Your books are safely stored on this device.', true);
      return;
    }

    state.sync.busy = true;
    setSyncDot('syncing', 'Syncing…');

    try {
      const userId = state.sync.user.id;
      const { data: row, error: fetchErr } = await client
        .from(SUPABASE_TABLE)
        .select('stories, adventures, updated_at')
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchErr) throw fetchErr;

      const remoteStories = (row && Array.isArray(row.stories)) ? row.stories : [];
      const remoteAdventures = (row && Array.isArray(row.adventures)) ? row.adventures : [];

      state.stories = mergeByIdAndTime(state.stories, remoteStories, state.deletedStoryIds);
      state.adventures = mergeByIdAndTime(state.adventures, remoteAdventures, state.deletedAdventureIds);

      const now = new Date().toISOString();
      const { error: upsertErr } = await client
        .from(SUPABASE_TABLE)
        .upsert(
          {
            user_id: userId,
            stories: state.stories,
            adventures: state.adventures,
            updated_at: now,
          },
          { onConflict: 'user_id' }
        );

      if (upsertErr) throw upsertErr;

      saveLocalState(false);
      state.sync.lastSyncedAt = new Date();
      renderSyncModalState();

      if (state.activeView === 'shelf') renderBookshelf();
      if (state.activeView === 'journal') renderJournal();

      if (!silent) {
        showSyncMessage('sync-live-message', `Synced ${state.stories.length} storybook(s) and ${state.adventures.length} adventure(s)!`, false);
        showToast('☁️ Library synced across devices!');
      }
    } catch (err) {
      console.error('Supabase sync error:', err);
      setSyncDot('online', 'Sync Issue');
      if (!silent) {
        showSyncMessage('sync-live-message', `Sync paused: ${err.message || 'Check your connection or table permissions.'}`, true);
      }
    } finally {
      state.sync.busy = false;
    }
  }

  function scheduleAutoSync() {
    clearTimeout(state.sync.autoSyncTimer);
    state.sync.autoSyncTimer = setTimeout(() => {
      syncWithSupabase(true);
    }, 1500);
  }

  async function initSupabaseSession() {
    if (!navigator.onLine) return;
    const client = await ensureSupabaseClient();
    if (!client) return;
    try {
      const { data } = await client.auth.getSession();
      if (data && data.session && data.session.user) {
        state.sync.user = data.session.user;
        renderSyncModalState();
        syncWithSupabase(true);
      }
    } catch (err) {
      console.warn('Could not restore Supabase session:', err);
    }
  }

  async function handleSupabaseSignIn(event) {
    event.preventDefault();
    const email = $('sync-email').value.trim();
    const password = $('sync-password').value;
    const btn = $('btn-sync-signin');

    btn.disabled = true;
    btn.textContent = 'Signing in…';

    try {
      const client = await ensureSupabaseClient();
      if (!client) {
        showSyncMessage('sync-auth-message', 'You look offline right now — everything stays safely saved on this device until you reconnect.', true);
        return;
      }

      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        showSyncMessage('sync-auth-message', error.message || 'Could not sign in. Please check your email and password.', true);
        return;
      }

      state.sync.user = data.user;
      $('sync-password').value = '';
      $('sync-auth-message').classList.add('hidden');
      renderSyncModalState();
      await syncWithSupabase(false);
    } catch (err) {
      showSyncMessage('sync-auth-message', err.message || 'Sign-in failed. Please try again.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = '☁️ Sign In & Sync Library';
    }
  }

  async function handleSupabaseSignOut() {
    const client = await ensureSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch (err) {
        console.warn('Sign out warning:', err);
      }
    }
    state.sync.user = null;
    state.sync.lastSyncedAt = null;
    renderSyncModalState();
    showToast('Signed out of Cloud Sync. Your local keepsakes remain safe on this device.');
  }

  /* ------------------------------------------------------------------------
     JSON Backup Export / Restore
     ------------------------------------------------------------------------ */
  function exportBackupJSON() {
    const payload = {
      app: "Grandma & Paisley's Story Studio",
      version: 1,
      exportedAt: new Date().toISOString(),
      stories: state.stories,
      adventures: state.adventures,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grandma-paisley-stories-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('⬇️ Downloaded your keepsake backup JSON!');
  }

  function importBackupJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || (!Array.isArray(parsed.stories) && !Array.isArray(parsed.adventures))) {
          showToast('That file does not look like a Story Studio backup.');
          return;
        }
        const incomingStories = Array.isArray(parsed.stories) ? parsed.stories : [];
        const incomingAdventures = Array.isArray(parsed.adventures) ? parsed.adventures : [];

        state.stories = mergeByIdAndTime(state.stories, incomingStories, []);
        state.adventures = mergeByIdAndTime(state.adventures, incomingAdventures, []);
        saveLocalState(true);

        if (state.activeView === 'shelf') renderBookshelf();
        if (state.activeView === 'journal') renderJournal();
        showToast(`⬆️ Restored backup! Now holding ${state.stories.length} storybooks & ${state.adventures.length} adventures.`);
      } catch (err) {
        showToast('Could not read that JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------------
     Modal Helpers
     ------------------------------------------------------------------------ */
  function openModal(id) {
    const el = $(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.add('hidden');
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Primary Tabs
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-view');
        if (target) switchView(target);
      });
    });

    // Header Utilities
    $('btn-twilight-toggle').addEventListener('click', () => applyTwilightMode(!state.twilight, true));
    $('btn-reader-twilight').addEventListener('click', () => applyTwilightMode(!state.twilight, true));
    $('btn-open-sync').addEventListener('click', () => {
      renderSyncModalState();
      openModal('modal-sync');
    });

    // Wizard Choice Selection (event delegation)
    ['grid-companion', 'grid-world', 'grid-keepsake', 'grid-lesson'].forEach((gridId) => {
      $(gridId).addEventListener('click', (e) => {
        const card = e.target.closest('.choice-card');
        if (!card) return;
        const category = card.getAttribute('data-category');
        const id = card.getAttribute('data-id');
        if (category && id) {
          state.wizard[category] = id;
          renderWizard();
        }
      });
    });

    $('input-custom-detail').addEventListener('input', (e) => {
      state.wizard.customDetail = e.target.value;
    });
    $('input-custom-title').addEventListener('input', (e) => {
      state.wizard.customTitle = e.target.value;
    });

    $('detail-suggestions').addEventListener('click', (e) => {
      const chip = e.target.closest('.chip-btn');
      if (!chip) return;
      const val = chip.getAttribute('data-detail') || '';
      state.wizard.customDetail = val;
      $('input-custom-detail').value = val;
    });

    $('btn-clear-prefill').addEventListener('click', () => {
      state.wizard.prefillTitle = '';
      state.wizard.customDetail = '';
      state.wizard.customTitle = '';
      renderWizard();
    });

    $('btn-surprise-me').addEventListener('click', handleSurpriseMe);
    $('btn-create-story').addEventListener('click', handleCreateStory);

    // Keepsake Shelf Actions
    $('btn-shelf-new-story').addEventListener('click', () => switchView('create'));
    $('bookshelf-container').addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const storyId = target.getAttribute('data-story-id');
      if (!storyId) return;

      if (action === 'read') {
        openStoryReader(storyId, 0);
      } else if (action === 'print') {
        printKeepsakeBook(storyId);
      } else if (action === 'delete') {
        const story = state.stories.find((s) => s.id === storyId);
        if (story && window.confirm(`Remove “${story.title}” from Our Keepsake Shelf?`)) {
          state.stories = state.stories.filter((s) => s.id !== storyId);
          state.deletedStoryIds.push(storyId);
          saveLocalState(true);
          renderBookshelf();
          showToast('Removed storybook from the shelf.');
        }
      }
    });

    // Interactive Reader Controls
    $('btn-reader-back').addEventListener('click', () => {
      if (state.reader.editMode) persistCurrentPageEdits();
      switchView('shelf');
    });

    $('btn-prev-page').addEventListener('click', () => goToReaderPage(state.reader.pageIndex - 1));
    $('btn-next-page').addEventListener('click', () => goToReaderPage(state.reader.pageIndex + 1));

    $('reader-page-dots').addEventListener('click', (e) => {
      const dot = e.target.closest('.page-dot');
      if (!dot) return;
      const idx = Number(dot.getAttribute('data-page-index'));
      if (!Number.isNaN(idx)) goToReaderPage(idx);
    });

    $('btn-reader-edit').addEventListener('click', toggleEditMode);
    $('btn-save-story-edits').addEventListener('click', () => {
      persistCurrentPageEdits();
      state.reader.editMode = false;
      renderReader();
      showToast('💾 Storybook changes saved!');
    });
    $('btn-add-funny-line').addEventListener('click', addFunnyLineToCurrentPage);

    $('btn-read-aloud').addEventListener('click', toggleReadAloud);
    $('btn-read-stop').addEventListener('click', stopReadAloud);
    $('select-speech-rate').addEventListener('change', () => {
      if (state.reader.isSpeaking && !state.reader.isPaused) {
        startReadAloud();
      }
    });

    $('btn-print-book').addEventListener('click', () => {
      if (state.reader.storyId) printKeepsakeBook(state.reader.storyId);
    });

    $('btn-remix-story').addEventListener('click', () => {
      const story = getCurrentStory();
      if (!story) return;
      state.wizard.companion = story.companion;
      state.wizard.world = story.world;
      state.wizard.keepsake = story.keepsake;
      state.wizard.lesson = story.lesson;
      state.wizard.customDetail = story.customDetail || '';
      state.wizard.customTitle = '';
      state.wizard.prefillTitle = '';
      renderWizard();
      switchView('create');
      showToast('🪄 Loaded this story’s recipe — mix & match a fresh sequel!');
    });

    $('btn-delete-current-story').addEventListener('click', () => {
      const story = getCurrentStory();
      if (!story) return;
      if (window.confirm(`Remove “${story.title}” from Our Keepsake Shelf?`)) {
        stopReadAloud();
        state.stories = state.stories.filter((s) => s.id !== story.id);
        state.deletedStoryIds.push(story.id);
        state.reader.storyId = null;
        saveLocalState(true);
        switchView('shelf');
        showToast('Removed storybook from the shelf.');
      }
    });

    // Touch swipe & keyboard navigation in Story Reader
    let touchStartX = 0;
    const spreadEl = $('storybook-spread');
    spreadEl.addEventListener('touchstart', (e) => {
      if (state.reader.editMode || !e.touches.length) return;
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    spreadEl.addEventListener('touchend', (e) => {
      if (state.reader.editMode || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 55) {
        if (dx < 0) goToReaderPage(state.reader.pageIndex + 1);
        else goToReaderPage(state.reader.pageIndex - 1);
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('modal-adventure');
        closeModal('modal-sync');
        return;
      }
      if (state.activeView !== 'reader' || state.reader.editMode) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') goToReaderPage(state.reader.pageIndex + 1);
      if (e.key === 'ArrowLeft') goToReaderPage(state.reader.pageIndex - 1);
    });

    // Adventure Journal
    $('btn-new-adventure').addEventListener('click', () => openAdventureModal(null));
    $('form-adventure').addEventListener('submit', saveAdventureFromForm);

    $('adv-photo').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        state.adventureDraftPhoto = await resizeImageToThumbnail(file, 420);
        updateAdventurePhotoPreview();
      } catch (err) {
        showToast('Could not process that photo. Please try a JPG or PNG.');
      }
    });

    $('btn-remove-photo').addEventListener('click', () => {
      state.adventureDraftPhoto = '';
      $('adv-photo').value = '';
      updateAdventurePhotoPreview();
    });

    $('journal-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-adv-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-adv-action');
      const advId = btn.getAttribute('data-adv-id');
      if (!advId) return;

      if (action === 'to-story') {
        turnAdventureIntoStory(advId);
      } else if (action === 'edit') {
        openAdventureModal(advId);
      } else if (action === 'delete') {
        const adv = state.adventures.find((a) => a.id === advId);
        if (adv && window.confirm(`Delete “${adv.title}” from your Adventure Journal?`)) {
          state.adventures = state.adventures.filter((a) => a.id !== advId);
          state.deletedAdventureIds.push(advId);
          saveLocalState(true);
          renderJournal();
          showToast('Deleted adventure from journal.');
        }
      }
    });

    // Cloud Sync & Backup Modal
    $('form-supabase-login').addEventListener('submit', handleSupabaseSignIn);
    $('btn-sync-now').addEventListener('click', () => syncWithSupabase(false));
    $('btn-sync-signout').addEventListener('click', handleSupabaseSignOut);
    $('btn-export-json').addEventListener('click', exportBackupJSON);
    $('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importBackupJSON(file);
      e.target.value = '';
    });

    // Close modal buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    // Preload Web Speech voices when browser populates them asynchronously
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }

  /* ------------------------------------------------------------------------
     Boot Application
     ------------------------------------------------------------------------ */
  function init() {
    loadLocalState();
    applyTwilightMode(state.twilight, false);
    updateCounts();
    renderWizard();
    renderBookshelf();
    renderJournal();
    bindEvents();
    initSupabaseSession();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
