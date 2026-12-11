-- Run after 001_add_game_caption_and_image.sql.
-- Adds the eight catalogue games only when their title is not already present.

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'SHADOW FRONTIER', 1,
       'When the world goes silent, the battle for survival begins. Trust no signal. Fear no enemy. Become the shadow that changes everything.',
       'In a world where a global communications blackout has divided nations, an elite rescue-and-reconnaissance unit must navigate hostile territories, uncover secret operations, and protect the last functioning cities. Every mission brings new threats, unexpected alliances, and difficult decisions.',
       '/images/games/shadow-frontier.jpg', 'https://www.shadowfrontier.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'SHADOW FRONTIER');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'RIFTBOUND – ARENA OF LEGENDS', 5,
       'Legends are born in battle. Power is earned, not given. Enter the arena, defeat your rivals, and claim your destiny.',
       'In a mysterious world, warriors from different ancient civilizations are summoned to compete in the Eternal Arena. Each fighter has unique abilities, fighting styles, and elemental powers. Only one champion can win the tournament and control the power of the ancient realm.',
       '/images/games/riftbound-arena-of-legends.jpg', 'https://www.riftboundgame.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'RIFTBOUND – ARENA OF LEGENDS');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'DEADZONE – THE LAST SIGNAL', 3,
       'The city is infected. Hope is fading. Every shadow hides a nightmare. How long will you survive?',
       'A mysterious infection has turned a once-busy city into a nightmare. A young emergency responder must explore abandoned buildings, uncover the truth behind a secret biological experiment, and find the last surviving survivors before the city is permanently sealed.',
       '/images/games/deadzone-the-last-signal.jpg', 'https://www.deadzonegame.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'DEADZONE – THE LAST SIGNAL');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'DUST & DESTINY – THE LAST OUTLAW', 2,
       'In a land without mercy, every choice leaves a mark. Ride for freedom, fight for your future, and write your own legend.',
       'Set in a lawless frontier during the final days of the Wild West, a former outlaw travels across vast deserts, dangerous towns, and mountain settlements while trying to escape his violent past. Along the way, he must make difficult choices, build alliances, and decide whether freedom is worth sacrificing everything.',
       '/images/games/dust-and-destiny-the-last-outlaw.jpg', 'https://www.dustanddestiny.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'DUST & DESTINY – THE LAST OUTLAW');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'ELITE FOOTBALL 27 – ROAD TO GLORY', 4,
       'One team. One dream. One chance for glory. Step onto the pitch and make football history.',
       'Experience the excitement of professional football, build your dream team, compete in international tournaments, and lead your club to become the greatest in the world. Develop young talents, challenge legendary teams, and fight for the ultimate championship.',
       '/images/games/elite-football-27-road-to-glory.jpg', 'https://www.elitefootball27.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'ELITE FOOTBALL 27 – ROAD TO GLORY');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'VELOCITY X – BEYOND THE LIMIT', 6,
       'No roads can hold you back. Chase the horizon, push your limits, and make every race unforgettable.',
       'Explore a massive open world filled with breathtaking coastlines, mountain roads, deserts, and futuristic cities. Customize powerful cars, compete in extreme racing challenges, discover hidden routes, and prove yourself as the ultimate street racing champion.',
       '/images/games/velocity-x-beyond-the-limit.jpg', 'https://www.velocityxgame.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'VELOCITY X – BEYOND THE LIMIT');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'LOST TEMPLE – SECRETS OF THE FORGOTTEN', 2,
       'Some secrets were never meant to be found. Explore the unknown, conquer the impossible, and uncover the truth hidden beneath history.',
       'A fearless young archaeologist travels to forgotten islands, ancient temples, and dangerous underground cities in search of a legendary civilization. She must solve mysterious puzzles, survive deadly traps, uncover lost treasures, and reveal secrets that were buried for thousands of years.',
       '/images/games/lost-temple-secrets-of-the-forgotten.png', 'https://www.losttemplegame.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'LOST TEMPLE – SECRETS OF THE FORGOTTEN');

INSERT INTO GAMES (TITLE, GENRE_ID, CAPTION, DESCRIPTION, IMAGE_URL, DOWNLOAD_URL)
SELECT 'LEGENDS OF THE FIGHT – RISE OF CHAMPIONS', 5,
       'Every fighter has a story. Every battle makes history. Step into the ring and prove your legend.',
       'Fighters from around the world enter an underground global championship to prove their strength. Each warrior has a unique fighting technique, special abilities, and a personal rivalry. Only the strongest fighter can claim the legendary championship title.',
       '/images/games/legends-of-the-fight-rise-of-champions.jpg', 'https://www.legendsofthefight.com/download'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM GAMES WHERE TITLE = 'LEGENDS OF THE FIGHT – RISE OF CHAMPIONS');
