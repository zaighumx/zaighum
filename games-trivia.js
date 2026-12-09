(function(){
  window.ZGAMES = window.ZGAMES || [];
  var INK = '#0f2236', MUT = '#334155', TEAL = '#0e6b5e', GOLD = '#b9975b', RED = '#d64545', BOARD = '#eef1ee', WHITE = '#ffffff';

  // Question data: read-only. makeQuiz copies each array per game.
  var DATA = {
    'trv-pakistan-gk': [
      { q: 'What is the capital of Pakistan?', o: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi'], a: 2 },
      { q: 'What is the national language of Pakistan?', o: ['Punjabi', 'Urdu', 'Sindhi', 'Pashto'], a: 1 },
      { q: 'What is the currency of Pakistan?', o: ['Taka', 'Rupee', 'Dinar', 'Riyal'], a: 1 },
      { q: 'Which is the largest city of Pakistan?', o: ['Karachi', 'Lahore', 'Islamabad', 'Faisalabad'], a: 0 },
      { q: 'What is the national animal of Pakistan?', o: ['Lion', 'Markhor', 'Snow leopard', 'Ibex'], a: 1 },
      { q: 'What is the national flower of Pakistan?', o: ['Rose', 'Jasmine', 'Tulip', 'Sunflower'], a: 1 },
      { q: 'On which date did Pakistan gain independence?', o: ['14 August 1947', '15 August 1947', '23 March 1940', '25 December 1876'], a: 0 },
      { q: 'What is the highest mountain in Pakistan?', o: ['Nanga Parbat', 'K2', 'Rakaposhi', 'Tirich Mir'], a: 1 },
      { q: 'What is the national sport of Pakistan?', o: ['Cricket', 'Field hockey', 'Squash', 'Football'], a: 1 },
      { q: 'Which sea borders Pakistan to the south?', o: ['Bay of Bengal', 'Arabian Sea', 'Red Sea', 'Caspian Sea'], a: 1 }
    ],
    'trv-cricket': [
      { q: 'How many players are in a cricket team on the field?', o: ['9', '10', '11', '12'], a: 2 },
      { q: 'How many balls are bowled in a standard over?', o: ['4', '5', '6', '8'], a: 2 },
      { q: 'In which year did Pakistan win the Cricket World Cup?', o: ['1987', '1992', '1996', '1999'], a: 1 },
      { q: 'How many runs does a batsman score with a century?', o: ['50', '100', '150', '200'], a: 1 },
      { q: 'Who is known as the "Sultan of Swing"?', o: ['Waqar Younis', 'Wasim Akram', 'Imran Khan', 'Shoaib Akhtar'], a: 1 },
      { q: 'How many runs is a boundary along the ground worth?', o: ['2', '4', '6', '1'], a: 1 },
      { q: 'The Ashes series is played between England and which country?', o: ['India', 'South Africa', 'Australia', 'New Zealand'], a: 2 },
      { q: 'How many wickets must fall for a team to be all out?', o: ['9', '10', '11', '12'], a: 1 },
      { q: 'Which format of cricket is played over five days?', o: ['T20', 'One Day', 'Test cricket', 'The Hundred'], a: 2 },
      { q: 'What does LBW stand for in cricket?', o: ['Leg Before Wicket', 'Last Ball Win', 'Long Boundary Wide', 'Leg Break Wicket'], a: 0 }
    ],
    'trv-banking': [
      { q: 'What does ATM stand for?', o: ['Automatic Teller Machine', 'Automated Teller Machine', 'Any Time Money', 'Account Transfer Machine'], a: 1 },
      { q: 'Which institution is the central bank of Pakistan?', o: ['National Bank of Pakistan', 'State Bank of Pakistan', 'Bank of Punjab', 'Habib Bank'], a: 1 },
      { q: 'What is the currency of Pakistan?', o: ['Taka', 'Rupee', 'Dinar', 'Dirham'], a: 1 },
      { q: 'What does a bank pay you for keeping money in a savings account?', o: ['A fee', 'Interest', 'A tax', 'A fine'], a: 1 },
      { q: 'What is a cheque?', o: ['A written order to a bank to pay money', 'A type of credit card', 'A bank loan', 'A savings plan'], a: 0 },
      { q: 'What does KYC stand for in banking?', o: ['Know Your Customer', 'Keep Your Cash', 'Key Yearly Charge', 'Kindly Yield Card'], a: 0 },
      { q: 'Which of these is a common type of bank account?', o: ['Shopping account', 'Current account', 'Travel account', 'Food account'], a: 1 },
      { q: 'What is a loan?', o: ['Money borrowed that must be paid back', 'Money given away for free', 'A bank deposit', 'A gift from the bank'], a: 0 },
      { q: 'What does SBP stand for?', o: ['State Bank of Pakistan', 'Savings Bank of Punjab', 'Standard Banking Policy', 'Sindh Bank of Pakistan'], a: 0 },
      { q: 'Which card lets you spend money already in your account?', o: ['Credit card', 'Debit card', 'Gift card', 'Membership card'], a: 1 }
    ],
    'trv-capitals': [
      { q: 'What is the capital of France?', o: ['Lyon', 'Marseille', 'Paris', 'Nice'], a: 2 },
      { q: 'What is the capital of the United Kingdom?', o: ['Manchester', 'London', 'Edinburgh', 'Birmingham'], a: 1 },
      { q: 'What is the capital of Japan?', o: ['Osaka', 'Kyoto', 'Tokyo', 'Nagoya'], a: 2 },
      { q: 'What is the capital of Australia?', o: ['Sydney', 'Melbourne', 'Perth', 'Canberra'], a: 3 },
      { q: 'What is the capital of Canada?', o: ['Toronto', 'Ottawa', 'Vancouver', 'Montreal'], a: 1 },
      { q: 'What is the capital of Egypt?', o: ['Alexandria', 'Giza', 'Cairo', 'Luxor'], a: 2 },
      { q: 'What is the capital of Turkey?', o: ['Istanbul', 'Ankara', 'Izmir', 'Antalya'], a: 1 },
      { q: 'What is the capital of Brazil?', o: ['Rio de Janeiro', 'Sao Paulo', 'Brasilia', 'Salvador'], a: 2 },
      { q: 'What is the capital of Italy?', o: ['Milan', 'Venice', 'Naples', 'Rome'], a: 3 },
      { q: 'What is the capital of China?', o: ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen'], a: 1 }
    ],
    'trv-maths': [
      { q: 'What is 7 x 8?', o: ['54', '56', '48', '64'], a: 1 },
      { q: 'What is 15 + 27?', o: ['40', '41', '42', '43'], a: 2 },
      { q: 'What is 100 - 37?', o: ['63', '67', '73', '53'], a: 0 },
      { q: 'What is 9 x 6?', o: ['52', '54', '56', '64'], a: 1 },
      { q: 'What is 144 divided by 12?', o: ['11', '12', '14', '16'], a: 1 },
      { q: 'What is 25% of 200?', o: ['25', '40', '50', '75'], a: 2 },
      { q: 'What is the square root of 81?', o: ['7', '8', '9', '11'], a: 2 },
      { q: 'What is 3 squared + 4 squared?', o: ['25', '24', '12', '49'], a: 0 },
      { q: 'What is 120 divided by 8?', o: ['12', '14', '15', '16'], a: 2 },
      { q: 'What is 2 x 2 x 2 x 2 x 2?', o: ['16', '24', '32', '64'], a: 2 }
    ],
    'trv-science': [
      { q: 'What is the chemical symbol for water?', o: ['CO2', 'O2', 'H2O', 'NaCl'], a: 2 },
      { q: 'Which planet is known as the Red Planet?', o: ['Venus', 'Jupiter', 'Mars', 'Saturn'], a: 2 },
      { q: 'What force pulls objects towards the Earth?', o: ['Magnetism', 'Friction', 'Gravity', 'Inertia'], a: 2 },
      { q: 'Which gas do plants absorb from the air?', o: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], a: 1 },
      { q: 'At what temperature does water boil at sea level?', o: ['90C', '95C', '100C', '110C'], a: 2 },
      { q: 'Which organ pumps blood around the body?', o: ['Liver', 'Lung', 'Heart', 'Kidney'], a: 2 },
      { q: 'How many legs does a spider have?', o: ['6', '8', '10', '4'], a: 1 },
      { q: 'What do bees produce?', o: ['Milk', 'Silk', 'Honey', 'Venom'], a: 2 },
      { q: 'About how fast does light travel in a vacuum?', o: ['150,000 km per second', '300,000 km per second', '30,000 km per second', '3,000 km per second'], a: 1 },
      { q: 'Which vitamin does sunlight help the body make?', o: ['Vitamin A', 'Vitamin B', 'Vitamin C', 'Vitamin D'], a: 3 }
    ],
    'trv-food': [
      { q: 'What is the main ingredient of biryani?', o: ['Wheat', 'Rice', 'Lentils', 'Potatoes'], a: 1 },
      { q: 'Which bread is traditionally baked in a tandoor?', o: ['Naan', 'Paratha', 'Chapati', 'Pita'], a: 0 },
      { q: 'What is lassi made from?', o: ['Milk only', 'Yogurt', 'Tea', 'Fruit juice'], a: 1 },
      { q: 'Which slow-cooked stew is famous as a Lahori breakfast?', o: ['Nihari', 'Daal', 'Karahi', 'Haleem'], a: 0 },
      { q: 'Haleem is made mainly from what?', o: ['Rice and fish', 'Wheat, lentils and meat', 'Potatoes and peas', 'Milk and sugar'], a: 1 },
      { q: 'Which sweet is made from milk and soaked in syrup?', o: ['Jalebi', 'Barfi', 'Gulab jamun', 'Kheer'], a: 2 },
      { q: 'What is a samosa usually filled with?', o: ['Spiced potatoes', 'Rice', 'Cheese only', 'Noodles'], a: 0 },
      { q: 'Which fruit is called the king of fruits in Pakistan?', o: ['Banana', 'Apple', 'Mango', 'Orange'], a: 2 },
      { q: 'Chapli kebab comes from which region?', o: ['Sindh', 'Punjab', 'Khyber Pakhtunkhwa', 'Balochistan'], a: 2 },
      { q: 'A karahi is named after the ___ it is cooked in.', o: ['Pot', 'Plate', 'Oven', 'Grill'], a: 0 }
    ],
    'trv-flags': [
      { q: 'Which country has a white crescent and star on a green flag?', o: ['Turkey', 'Pakistan', 'Bangladesh', 'Malaysia'], a: 1 },
      { q: 'Which country has a red circle on a white flag?', o: ['China', 'Japan', 'South Korea', 'Vietnam'], a: 1 },
      { q: 'Which country has a red maple leaf on its flag?', o: ['USA', 'Canada', 'UK', 'Australia'], a: 1 },
      { q: 'Which country has stars and stripes on its flag?', o: ['United States', 'United Kingdom', 'France', 'Brazil'], a: 0 },
      { q: 'Which country has a red cross on a white flag?', o: ['Scotland', 'Wales', 'England', 'Ireland'], a: 2 },
      { q: 'Which country has green, white and orange vertical stripes?', o: ['Italy', 'Ireland', 'India', 'Mexico'], a: 1 },
      { q: 'Which country has a cedar tree on its flag?', o: ['Lebanon', 'Cyprus', 'Jordan', 'Syria'], a: 0 },
      { q: 'Which country has a white crescent and star directly on a red flag?', o: ['Pakistan', 'Turkey', 'Tunisia', 'Algeria'], a: 1 },
      { q: "Which country's flag features a white dragon?", o: ['Bhutan', 'Wales', 'China', 'Vietnam'], a: 0 },
      { q: 'Which country has a red flag with one big yellow star in the centre?', o: ['China', 'Vietnam', 'North Korea', 'Japan'], a: 1 }
    ],
    'trv-history': [
      { q: 'In which year was Pakistan created?', o: ['1940', '1945', '1947', '1956'], a: 2 },
      { q: 'Who is the founder of Pakistan?', o: ['Liaquat Ali Khan', 'Allama Iqbal', 'Muhammad Ali Jinnah', 'Aga Khan'], a: 2 },
      { q: 'Who was the first Governor-General of Pakistan?', o: ['Liaquat Ali Khan', 'Muhammad Ali Jinnah', 'Ayub Khan', 'Zia-ul-Haq'], a: 1 },
      { q: 'In which year was the Lahore Resolution passed?', o: ['1930', '1935', '1940', '1947'], a: 2 },
      { q: 'Who was the first Prime Minister of Pakistan?', o: ['Liaquat Ali Khan', 'Muhammad Ali Jinnah', 'Khawaja Nazimuddin', 'Feroz Khan Noon'], a: 0 },
      { q: 'In which year was the Objectives Resolution passed?', o: ['1947', '1949', '1956', '1973'], a: 1 },
      { q: 'In which year did Pakistan become a republic?', o: ['1947', '1951', '1956', '1973'], a: 2 },
      { q: "In which year was Pakistan's first constitution adopted?", o: ['1949', '1956', '1962', '1973'], a: 1 },
      { q: 'Which city was the first capital of Pakistan?', o: ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi'], a: 2 },
      { q: 'In which year did Quaid-e-Azam Muhammad Ali Jinnah pass away?', o: ['1947', '1948', '1951', '1958'], a: 1 }
    ],
    'trv-grammar': [
      { q: 'Which of these words is a verb?', o: ['Run', 'Happy', 'Quickly', 'Blue'], a: 0 },
      { q: 'What is the plural of "child"?', o: ['Childs', 'Childes', 'Children', 'Childrens'], a: 2 },
      { q: 'What is the past tense of "go"?', o: ['Goed', 'Went', 'Gone to', 'Going'], a: 1 },
      { q: 'Which sentence is grammatically correct?', o: ['She go to school every day.', 'She goes to school every day.', 'She going to school every day.', 'She gone to school every day.'], a: 1 },
      { q: 'Which of these words is an adjective?', o: ['Beautiful', 'Quickly', 'Run', 'Happiness'], a: 0 },
      { q: '___ going to the market tomorrow.', o: ['Their', 'There', "They're", 'Them'], a: 2 },
      { q: 'Which of these words is a pronoun?', o: ['He', 'Table', 'Karachi', 'Quickly'], a: 0 },
      { q: 'Which punctuation mark ends a statement?', o: ['Question mark', 'Comma', 'Full stop', 'Exclamation mark'], a: 2 },
      { q: 'Which word is a synonym of "happy"?', o: ['Sad', 'Angry', 'Joyful', 'Tired'], a: 2 },
      { q: 'Which of these is a proper noun?', o: ['City', 'Karachi', 'River', 'Book'], a: 1 }
    ],
    'trv-geography': [
      { q: 'What is the largest hot desert in the world?', o: ['Gobi', 'Sahara', 'Kalahari', 'Thar'], a: 1 },
      { q: 'What is the longest river in the world?', o: ['Amazon', 'Nile', 'Indus', 'Yangtze'], a: 1 },
      { q: 'What is the largest ocean on Earth?', o: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], a: 3 },
      { q: 'Which is the largest country in the world by land area?', o: ['China', 'USA', 'Canada', 'Russia'], a: 3 },
      { q: 'Mount Everest lies in which mountain range?', o: ['Andes', 'Alps', 'Himalayas', 'Rockies'], a: 2 },
      { q: 'What is the smallest continent in the world?', o: ['Europe', 'Australia', 'Africa', 'Antarctica'], a: 1 },
      { q: 'The River Indus flows into which sea?', o: ['Bay of Bengal', 'Arabian Sea', 'Red Sea', 'Mediterranean Sea'], a: 1 },
      { q: 'Which country has the largest population in the world?', o: ['China', 'India', 'USA', 'Indonesia'], a: 1 },
      { q: 'Which sea lies between Europe and Africa?', o: ['Red Sea', 'Black Sea', 'Mediterranean Sea', 'Caspian Sea'], a: 2 },
      { q: 'What is the longest river in Pakistan?', o: ['Ravi', 'Chenab', 'Jhelum', 'Indus'], a: 3 }
    ],
    'trv-movies': [
      { q: "Pakistan's film industry, Lollywood, is based in which city?", o: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi'], a: 1 },
      { q: 'Which film won the Academy Award for Best Picture in 2020?', o: ['1917', 'Joker', 'Parasite', 'Once Upon a Time in Hollywood'], a: 2 },
      { q: 'Who directed the film "Titanic"?', o: ['Steven Spielberg', 'James Cameron', 'Christopher Nolan', 'Peter Jackson'], a: 1 },
      { q: 'Who played Jack in the film "Titanic"?', o: ['Brad Pitt', 'Tom Cruise', 'Leonardo DiCaprio', 'Johnny Depp'], a: 2 },
      { q: 'Which 2022 Pakistani film was directed by Saim Sadiq?', o: ['Joyland', 'The Legend of Maula Jatt', 'Waar', 'Cake'], a: 0 },
      { q: 'Which animated film features a snowman named Olaf?', o: ['Moana', 'Frozen', 'Tangled', 'Brave'], a: 1 },
      { q: 'Which film series features a ship called the Black Pearl?', o: ['Pirates of the Caribbean', 'Harry Potter', 'The Lord of the Rings', 'Star Wars'], a: 0 },
      { q: 'Who played the Joker in "The Dark Knight"?', o: ['Joaquin Phoenix', 'Jack Nicholson', 'Heath Ledger', 'Jared Leto'], a: 2 },
      { q: 'Which film features the boxer Rocky Balboa?', o: ['Raging Bull', 'Rocky', 'Creed', 'Southpaw'], a: 1 },
      { q: 'Which Pakistani actor starred in the film "Waar"?', o: ['Fawad Khan', 'Shaan Shahid', 'Humayun Saeed', 'Fahad Mustafa'], a: 1 }
    ],
    'trv-sports': [
      { q: 'The Football World Cup is held every how many years?', o: ['2', '3', '4', '5'], a: 2 },
      { q: 'How many players does a football team have on the field?', o: ['9', '10', '11', '12'], a: 2 },
      { q: 'Which sport is played with a shuttlecock?', o: ['Tennis', 'Squash', 'Badminton', 'Table tennis'], a: 2 },
      { q: 'How many rings are there on the Olympic flag?', o: ['4', '5', '6', '7'], a: 1 },
      { q: 'In tennis, what is a score of zero called?', o: ['Nil', 'Duck', 'Love', 'Blank'], a: 2 },
      { q: 'Which sport is played at Wimbledon?', o: ['Golf', 'Cricket', 'Tennis', 'Hockey'], a: 2 },
      { q: 'Which Pakistani squash legend won the British Open 10 times in a row?', o: ['Jahangir Khan', 'Jansher Khan', 'Hashim Khan', 'Qamar Zaman'], a: 0 },
      { q: 'In which sport would you perform a slam dunk?', o: ['Volleyball', 'Basketball', 'Handball', 'Netball'], a: 1 },
      { q: 'About how long is a marathon?', o: ['26 km', '32 km', '42 km', '50 km'], a: 2 },
      { q: 'In which sport do the terms "check" and "checkmate" appear?', o: ['Chess', 'Draughts', 'Poker', 'Billiards'], a: 0 }
    ],
    'trv-true-false': [
      { q: 'Islamabad is the capital of Pakistan.', o: ['TRUE', 'FALSE'], a: 0 },
      { q: 'The national language of Pakistan is Punjabi.', o: ['TRUE', 'FALSE'], a: 1 },
      { q: "K2, the world's second-highest mountain, is in Pakistan.", o: ['TRUE', 'FALSE'], a: 0 },
      { q: "Pakistan's currency is the taka.", o: ['TRUE', 'FALSE'], a: 1 },
      { q: 'Karachi is the largest city in Pakistan.', o: ['TRUE', 'FALSE'], a: 0 },
      { q: 'The markhor is the national animal of Pakistan.', o: ['TRUE', 'FALSE'], a: 0 },
      { q: 'Pakistan gained independence in 1948.', o: ['TRUE', 'FALSE'], a: 1 },
      { q: 'The national sport of Pakistan is cricket.', o: ['TRUE', 'FALSE'], a: 1 },
      { q: 'Lahore is the capital of Punjab province.', o: ['TRUE', 'FALSE'], a: 0 },
      { q: 'The Indus River flows through Pakistan.', o: ['TRUE', 'FALSE'], a: 0 }
    ]
  };

  function wrap(str, max){
    var words = String(str).split(' '), lines = [], line = '';
    for (var w = 0; w < words.length; w++){
      if ((line + ' ' + words[w]).trim().length > max && line){ lines.push(line); line = words[w]; }
      else line = (line + ' ' + words[w]).trim();
    }
    if (line) lines.push(line);
    return lines;
  }

  function makeQuiz(api, title, questions, two){
    var qs = questions.slice();
    var TIME_PER_Q = 15000, REVEAL_MS = 1200, RESULTS_MS = 3000;
    var state = 'start'; // start | ask | reveal | results
    var qi = 0, sc = 0, correct = 0, streak = 0, bestStreak = 0, bonus = 0;
    var pick = -1, timedOut = false, remaining = TIME_PER_Q, revealMs = 0, resultsMs = 0;
    var done = false;

    function boxes(){
      if (two) return [{ x: 40, y: 216, w: 400, h: 64 }, { x: 40, y: 296, w: 400, h: 64 }];
      var b = [];
      for (var k = 0; k < 4; k++) b.push({ x: 40, y: 216 + k * 58, w: 400, h: 50 });
      return b;
    }
    var B = boxes();

    function grade(){
      if (correct === 10) return 'Perfect Score!';
      if (correct >= 8) return 'Brilliant!';
      if (correct >= 6) return 'Well Done!';
      if (correct >= 4) return 'Good Effort';
      return 'Keep Practising';
    }

    function draw(){
      api.clear(BOARD);
      api.text(title.toUpperCase(), 240, 28, 20, TEAL);
      if (state === 'start'){
        api.text('10 questions  •  15 seconds each', 240, 120, 18, MUT);
        api.text('+10 per correct answer', 240, 160, 18, MUT);
        api.text('+5 bonus every 3 in a row', 240, 190, 18, MUT);
        api.ctx.fillStyle = GOLD; api.ctx.fillRect(150, 250, 180, 52);
        api.ctx.strokeStyle = TEAL; api.ctx.lineWidth = 2; api.ctx.strokeRect(150, 250, 180, 52);
        api.text('TAP TO START', 240, 277, 20, INK);
        api.text(two ? 'Keys 1-2 answer  •  or tap TRUE / FALSE' : 'Keys 1-4 or A-D answer  •  or tap a box', 240, 340, 15, MUT);
        api.text('Answer before the timer runs out!', 240, 372, 15, MUT);
        return;
      }
      if (state === 'results'){
        api.text(grade(), 240, 120, 30, TEAL);
        api.text('Score: ' + sc + ' / 100' + (bonus ? '  (streak bonus +' + bonus + ')' : ''), 240, 185, 22, INK);
        api.text('Correct: ' + correct + ' of 10', 240, 225, 20, MUT);
        api.text('Best streak: ' + bestStreak, 240, 258, 20, MUT);
        api.text('Tap or press a key to finish', 240, 330, 16, GOLD);
        return;
      }
      api.text('Q ' + (qi + 1) + ' / 10   •   Score ' + sc + '   •   Streak ' + streak, 240, 76, 15, MUT);
      var frac = Math.max(0, remaining) / TIME_PER_Q;
      api.ctx.fillStyle = '#d7dee2'; api.ctx.fillRect(40, 96, 400, 10);
      api.ctx.fillStyle = frac > 0.45 ? TEAL : (frac > 0.2 ? GOLD : RED);
      api.ctx.fillRect(40, 96, 400 * frac, 10);
      api.ctx.strokeStyle = '#c9d2d8'; api.ctx.lineWidth = 1; api.ctx.strokeRect(40, 96, 400, 10);
      api.text(Math.ceil(remaining / 1000) + 's', 440, 88, 13, MUT, 'right');
      var lines = wrap(qs[qi].q, 40);
      api.ctx.fillStyle = '#ffffff'; api.ctx.fillRect(30, 120, 420, 76);
      api.ctx.strokeStyle = GOLD; api.ctx.lineWidth = 2; api.ctx.strokeRect(30, 120, 420, 76);
      for (var ln = 0; ln < lines.length && ln < 3; ln++) api.text(lines[ln], 240, 144 + ln * 24, 18, INK);
      for (var k = 0; k < qs[qi].o.length; k++){
        var b = B[k], fill = WHITE, stroke = '#c9d2d8', tc = INK;
        if (state === 'reveal'){
          if (k === qs[qi].a){ fill = TEAL; stroke = TEAL; tc = WHITE; }
          else if (k === pick){ fill = RED; stroke = RED; tc = WHITE; }
          else { fill = '#eef1ee'; stroke = '#d7dee2'; tc = '#8a97a0'; }
        }
        api.ctx.fillStyle = fill; api.ctx.fillRect(b.x, b.y, b.w, b.h);
        api.ctx.strokeStyle = stroke; api.ctx.lineWidth = 2; api.ctx.strokeRect(b.x, b.y, b.w, b.h);
        if (!two){
          api.ctx.fillStyle = tc; api.ctx.beginPath(); api.ctx.arc(66, b.y + b.h / 2, 14, 0, Math.PI * 2); api.ctx.fill();
          api.text('ABCD'[k], 66, b.y + b.h / 2 + 1, 15, fill);
          api.text(qs[qi].o[k], 240, b.y + b.h / 2 + 1, 17, tc);
        } else {
          api.text(qs[qi].o[k], 240, b.y + b.h / 2 + 1, 22, tc);
        }
      }
      if (state === 'reveal'){
        var fb;
        if (timedOut) fb = "Time's up! The answer was: " + qs[qi].o[qs[qi].a];
        else if (pick === qs[qi].a) fb = 'Correct! +10' + (streak > 0 && streak % 3 === 0 ? '  +5 streak bonus!' : '');
        else fb = 'Wrong! The answer was: ' + qs[qi].o[qs[qi].a];
        api.text(fb, 240, 462, 17, pick === qs[qi].a && !timedOut ? TEAL : RED);
      }
    }

    function start(){
      if (state !== 'start') return;
      state = 'ask'; remaining = TIME_PER_Q; pick = -1; timedOut = false;
      api.score(0);
      api.beep(660, 0.08);
      draw();
    }

    function next(){
      qi++; pick = -1; timedOut = false; revealMs = 0;
      if (qi >= qs.length){ state = 'results'; resultsMs = 0; }
      else { state = 'ask'; remaining = TIME_PER_Q; }
      draw();
    }

    function finish(){
      if (done) return;
      done = true;
      api.stop();
      api.over(grade(), title + ': ' + sc + ' points — ' + correct + ' of 10 correct, best streak ' + bestStreak);
    }

    function answer(k, isTimeout){
      if (state !== 'ask' || done) return;
      state = 'reveal'; pick = k; timedOut = !!isTimeout; revealMs = 0;
      var right = !timedOut && k === qs[qi].a;
      if (right){
        correct++; streak++; if (streak > bestStreak) bestStreak = streak;
        sc += 10;
        if (streak % 3 === 0){ sc += 5; bonus += 5; }
        api.score(sc);
        api.beep(880, 0.12, 'sine');
      } else {
        streak = 0;
        api.beep(220, 0.25, 'sawtooth');
      }
      draw();
    }

    api.loop(function(dt){
      if (done) return;
      if (typeof dt !== 'number' || !(dt > 0)) dt = 16;
      if (state === 'ask'){
        remaining -= dt;
        if (remaining <= 0){ remaining = 0; answer(-1, true); return; }
        draw();
      } else if (state === 'reveal'){
        revealMs += dt;
        if (revealMs >= REVEAL_MS) next();
      } else if (state === 'results'){
        resultsMs += dt;
        if (resultsMs >= RESULTS_MS) finish();
      }
    });

    api.key(function(e){
      if (done) return;
      var k = (e && typeof e.key === 'string') ? e.key : '';
      if (state === 'start'){ start(); return; }
      if (state === 'results'){ finish(); return; }
      if (state === 'reveal'){ next(); return; }
      if (state !== 'ask') return;
      var map = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'A': 0, 'b': 1, 'B': 1, 'c': 2, 'C': 2, 'd': 3, 'D': 3 };
      if (k in map) answer(map[k], false);
    });

    api.click(function(x, y){
      if (done) return;
      if (typeof x !== 'number' || typeof y !== 'number') return;
      if (state === 'start'){ start(); return; }
      if (state === 'results'){ finish(); return; }
      if (state === 'reveal'){ next(); return; }
      if (state !== 'ask') return;
      for (var i = 0; i < B.length; i++){
        var b = B[i];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h){ answer(i, false); return; }
      }
    });

    draw();
  }

  window.ZGAMES.push(
    { id: 'trv-pakistan-gk', name: 'Pakistan Quiz', tag: 'Quiz', desc: '10 questions about Pakistan — how well do you know the country?', play: function(api){ makeQuiz(api, 'Pakistan Quiz', DATA['trv-pakistan-gk'], false); } },
    { id: 'trv-cricket', name: 'Cricket Quiz', tag: 'Quiz', desc: '10 questions for cricket fans — from the crease to the World Cup.', play: function(api){ makeQuiz(api, 'Cricket Quiz', DATA['trv-cricket'], false); } },
    { id: 'trv-banking', name: 'Banking & Money Quiz', tag: 'Quiz', desc: '10 questions on banks, money and how they work.', play: function(api){ makeQuiz(api, 'Banking & Money Quiz', DATA['trv-banking'], false); } },
    { id: 'trv-capitals', name: 'World Capitals Quiz', tag: 'Quiz', desc: '10 questions on the capital cities of the world.', play: function(api){ makeQuiz(api, 'World Capitals Quiz', DATA['trv-capitals'], false); } },
    { id: 'trv-maths', name: 'Maths Quiz', tag: 'Quiz', desc: '10 quick maths questions — no calculator allowed.', play: function(api){ makeQuiz(api, 'Maths Quiz', DATA['trv-maths'], false); } },
    { id: 'trv-science', name: 'Science Quiz', tag: 'Quiz', desc: '10 questions on everyday science.', play: function(api){ makeQuiz(api, 'Science Quiz', DATA['trv-science'], false); } },
    { id: 'trv-food', name: 'Food of Pakistan', tag: 'Quiz', desc: '10 questions on Pakistani food — from biryani to lassi.', play: function(api){ makeQuiz(api, 'Food of Pakistan', DATA['trv-food'], false); } },
    { id: 'trv-flags', name: 'Flags Quiz', tag: 'Quiz', desc: '10 questions on the flags of the world.', play: function(api){ makeQuiz(api, 'Flags Quiz', DATA['trv-flags'], false); } },
    { id: 'trv-history', name: 'History of Pakistan', tag: 'Quiz', desc: '10 questions on the history of Pakistan.', play: function(api){ makeQuiz(api, 'History of Pakistan', DATA['trv-history'], false); } },
    { id: 'trv-grammar', name: 'English Grammar Quiz', tag: 'Quiz', desc: '10 questions on English grammar.', play: function(api){ makeQuiz(api, 'English Grammar Quiz', DATA['trv-grammar'], false); } },
    { id: 'trv-geography', name: 'Geography Quiz', tag: 'Quiz', desc: '10 questions on the world\'s geography.', play: function(api){ makeQuiz(api, 'Geography Quiz', DATA['trv-geography'], false); } },
    { id: 'trv-movies', name: 'Film Quiz', tag: 'Quiz', desc: '10 questions on Pakistani and world cinema.', play: function(api){ makeQuiz(api, 'Film Quiz', DATA['trv-movies'], false); } },
    { id: 'trv-sports', name: 'Sports Quiz', tag: 'Quiz', desc: '10 questions on sports beyond cricket.', play: function(api){ makeQuiz(api, 'Sports Quiz', DATA['trv-sports'], false); } },
    { id: 'trv-true-false', name: 'True or False: Pakistan', tag: 'Quiz', desc: '10 true-or-false questions about Pakistan.', play: function(api){ makeQuiz(api, 'True or False: Pakistan', DATA['trv-true-false'], true); } }
  );
})();
