FATALLY TERRIBLE LIFESTYLE
Keep Gary alive until his 40th birthday.

WHAT'S IN HERE
  index.html      The whole game. Fonts and graphics are built in, no internet needed.
  manifest.json   Lets phones install it like an app when it's hosted online.
  sw.js           Makes the hosted version work offline after the first visit.
  icon-*.png      App icons.

HOW TO PLAY IT
  On a computer:  Unzip, then double-click index.html. It opens in your browser.

  On a phone:     Phones won't run a game straight from a zip, so host it first:
    itch.io (free, easiest)
      1. Create a project, set "Kind of project" to HTML.
      2. Upload this zip and tick "This file will be played in the browser."
      3. Open the page on your phone. Share > Add to Home Screen.
    GitHub Pages / Netlify Drop also work: upload the unzipped folder.
    Once hosted, "Add to Home Screen" installs it full-screen with Gary as the icon,
    and it keeps working offline.

NEW PLAYERS
  The Play button starts a learning run that adds one new thing a day. Day 1 is a
  lesson you can't lose. Day 5 onward is the full game.

CONTROLS
  + / -            Move ATP power in or out of an organ (bottom of the screen)
  Tap a cell       Select it, in the roster or on Gary, then tap an organ to send it
  Blue button      Use the selected cell's skill
  Go / Pause       Every crisis starts paused, and you can pause at any time
  Red bars         Broken, not lost. Kill any germs in that organ, then leave a cell
                   in it to repair it. Platelets are the fastest.
  Speed button     1x, 2x, 3x or half speed
  Surge            +2 ATP for 8 seconds, once per crisis. When it ends, excess power
                   comes out of lower-priority organs first.
  Patch            Repairs one bar of the organ you tapped, once per crisis
  Organ cards      Beside Gary. Each says what its organ needs. Tap one to pick that
                   organ, or to send the selected cell there. Gold means a perfect
                   guard is set up.
  Menu button      Sound, critical pause, how to play, save and quit

  Keyboard: Space pause, 1-8 pick an organ, + and - change its power, C next cell,
  A skill, S Surge, P Patch, F speed, M sound, Esc clear selection or open the menu.

FOR DEVELOPERS
  See DEVELOPMENT_HANDOFF.md. The tests folder isn't part of the game, so leave it
  out when you upload to itch.io.
