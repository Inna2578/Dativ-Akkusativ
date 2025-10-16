/*
 * Front end logic for the German grammar flashcard trainer.  The app
 * displays a simple main menu to select between Dativ, Akkusativ and
 * Mixed sets.  Each set presents a series of cards showing a sentence
 * with missing prepositions/case endings on the front and the correct
 * answer on the back.  Users can flip the current card by clicking on
 * it, navigate forward/backward and shuffle the order.  A service
 * worker is registered to enable offline use.
 */

// Data for the Dativ training set.  Each entry contains a `front`
// property with the prompt and a `back` property with the completed
// sentence (preposition plus noun in the correct case).  The text on
// the front mirrors the Russian instructions supplied by the user.
const dativCards = [
  { front: 'Er sitzt рядом с (das Bett).', back: 'Er sitzt neben dem Bett.' },
  { front: 'Er steht на (der Tisch).', back: 'Er steht am Tisch.' },
  { front: 'Er liegt в (die Tasche).', back: 'Er liegt in der Tasche.' },
  { front: 'Er liegt на (der Fußboden).', back: 'Er liegt auf dem Fußboden.' },
  { front: 'Er steht на (das Fensterbrett).', back: 'Er steht auf dem Fensterbrett.' },
  { front: 'Er hängt рядом с (die Tür).', back: 'Er hängt neben der Tür.' },
  { front: 'Er steht в (die Vase).', back: 'Er steht in der Vase.' },
  { front: 'Er hängt на (die Decke).', back: 'Er hängt an der Decke.' },
  { front: 'Er steht под (der Regenschirm).', back: 'Er steht unter dem Regenschirm.' },
  { front: 'Er sitzt за (der Tisch).', back: 'Er sitzt am Tisch.' },
  { front: 'Er sitzt перед (der Fernseher).', back: 'Er sitzt vor dem Fernseher.' },
  { front: 'Er steht в (der Kühlschrank).', back: 'Er steht im Kühlschrank.' },
  { front: 'Er hängt на (die Wand).', back: 'Er hängt an der Wand.' },
  { front: 'Er liegt в (die Mappe).', back: 'Er liegt in der Mappe.' },
  { front: 'Er steht перед (der Esstisch).', back: 'Er steht vor dem Esstisch.' },
  { front: 'Er liegt под (der Schreibtisch).', back: 'Er liegt unter dem Schreibtisch.' },
  { front: 'Er steht между (der Schrank und das Bett).', back: 'Er steht zwischen dem Schrank und dem Bett.' },
  { front: 'Er sitzt на (der Stuhl).', back: 'Er sitzt auf dem Stuhl.' },
  { front: 'Er hängt на (der Haken).', back: 'Er hängt am Haken.' },
  { front: 'Er hängt над (das Klavier).', back: 'Er hängt über dem Klavier.' },
  { front: 'Er sitzt в (der Sessel).', back: 'Er sitzt im Sessel.' },
  { front: 'Er wohnt у (das Meer).', back: 'Er wohnt am Meer.' },
  { front: 'Er sitzt на (das Sofa).', back: 'Er sitzt auf dem Sofa.' },
  { front: 'Er steht за (die Gardine).', back: 'Er steht hinter der Gardine.' },
  { front: 'Er liegt на (das Bett).', back: 'Er liegt auf dem Bett.' },
  { front: 'Er steht в (der Briefkasten).', back: 'Er steht im Briefkasten.' },
  { front: 'Er hängt между (die Couch und der Tisch).', back: 'Er hängt zwischen der Couch und dem Tisch.' },
  { front: 'Er sitzt за (der Computer).', back: 'Er sitzt am Computer.' }
];

// Data for the Akkusativ training set.  As above, each entry has a
// `front` property containing the incomplete sentence and a `back`
// property with the correct completion.
const akkusativCards = [
  { front: 'Ich setze sie на (der Stuhl).', back: 'Ich setze sie auf den Stuhl.' },
  { front: 'Ich stelle sie рядом с (das Bett).', back: 'Ich stelle sie neben das Bett.' },
  { front: 'Ich hänge sie на (der Haken).', back: 'Ich hänge sie an den Haken.' },
  { front: 'Ich stelle sie на (der Tisch).', back: 'Ich stelle sie auf den Tisch.' },
  { front: 'Ich lege sie в (die Tasche).', back: 'Ich lege sie in die Tasche.' },
  { front: 'Ich hänge sie на (die Wand).', back: 'Ich hänge sie an die Wand.' },
  { front: 'Ich lege sie на (der Fußboden).', back: 'Ich lege sie auf den Fußboden.' },
  { front: 'Ich hänge sie над (das Klavier).', back: 'Ich hänge sie über das Klavier.' },
  { front: 'Ich stelle sie на (das Fensterbrett).', back: 'Ich stelle sie auf das Fensterbrett.' },
  { front: 'Ich stelle sie рядом с (die Tür).', back: 'Ich stelle sie neben die Tür.' },
  { front: 'Ich setze sie в (der Sessel).', back: 'Ich setze sie in den Sessel.' },
  { front: 'Ich stelle sie в (die Vase).', back: 'Ich stelle sie in die Vase.' },
  { front: 'Ich hänge sie на (die Decke).', back: 'Ich hänge sie an die Decke.' },
  { front: 'Ich stelle sie под (der Regenschirm).', back: 'Ich stelle sie unter den Regenschirm.' },
  { front: 'Ich lege sie на (das Sofa).', back: 'Ich lege sie auf das Sofa.' },
  { front: 'Ich setze sie за (der Tisch).', back: 'Ich setze sie hinter den Tisch.' },
  { front: 'Ich stelle sie за (die Gardine).', back: 'Ich stelle sie hinter die Gardine.' },
  { front: 'Ich setze sie перед (der Fernseher).', back: 'Ich setze sie vor den Fernseher.' },
  { front: 'Ich stelle sie в (der Kühlschrank).', back: 'Ich stelle sie in den Kühlschrank.' },
  { front: 'Ich lege sie на (das Bett).', back: 'Ich lege sie auf das Bett.' },
  { front: 'Ich stelle sie между (die Couch und der Tisch).', back: 'Ich stelle sie zwischen die Couch und den Tisch.' },
  { front: 'Ich lege sie в (die Mappe).', back: 'Ich lege sie in die Mappe.' },
  { front: 'Ich setze sie за (der Computer).', back: 'Ich setze sie an den Computer.' },
  { front: 'Ich stelle sie перед (der Esstisch).', back: 'Ich stelle sie vor den Esstisch.' },
  { front: 'Ich lege sie под (der Schreibtisch).', back: 'Ich lege sie unter den Schreibtisch.' },
  { front: 'Ich lege sie в (der Briefkasten).', back: 'Ich lege sie in den Briefkasten.' },
  { front: 'Ich stelle sie между (der Schrank und das Bett).', back: 'Ich stelle sie zwischen den Schrank und das Bett.' },
  { front: 'Ich fahre на (das Meer).', back: 'Ich fahre ans Meer.' }
];

// Combine both sets for the mixed mode.  We create a new array so that
// shuffling and reordering do not disturb the originals.  Each item is
// copied to avoid unintended mutations.
const mixedCards = [...dativCards.map(card => ({ ...card })), ...akkusativCards.map(card => ({ ...card }))];

// Application state variables.  These will be updated when the user
// navigates through the app.
let currentSet = [];
let currentSetName = '';
let order = [];
let currentIndex = 0;
let currentSide = 'front';

// Helper to shuffle an array in place using Fisher–Yates algorithm.
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// Clear the root app container.
function clearApp() {
  const app = document.getElementById('app');
  app.innerHTML = '';
}

// Build and display the main menu.  This function is called when the
// app first loads and when the user returns from a card set.
function showMenu() {
  clearApp();
  const app = document.getElementById('app');

  // Heading for the main menu.
  const header = document.createElement('div');
  header.className = 'header-title';
  header.textContent = 'Карточки: немецкая грамматика';
  app.appendChild(header);

  // Create buttons for each available set.  When clicked, the app
  // transitions into the selected training mode.
  const dativBtn = document.createElement('button');
  dativBtn.className = 'menu-button';
  dativBtn.textContent = 'Dativ';
  dativBtn.addEventListener('click', () => startSet('Dativ'));

  const akkusativBtn = document.createElement('button');
  akkusativBtn.className = 'menu-button';
  akkusativBtn.textContent = 'Akkusativ';
  akkusativBtn.addEventListener('click', () => startSet('Akkusativ'));

  const mixedBtn = document.createElement('button');
  mixedBtn.className = 'menu-button';
  mixedBtn.textContent = 'Mixed';
  mixedBtn.addEventListener('click', () => startSet('Mixed'));

  // Append set buttons to the page.
  app.appendChild(dativBtn);
  app.appendChild(akkusativBtn);
  app.appendChild(mixedBtn);

  // Bottom red button to exit the app.  In a web context we cannot
  // programmatically close the tab, so instead we simply navigate back
  // to the menu and display a goodbye message.
  const exitBtn = document.createElement('button');
  exitBtn.className = 'menu-button red-button';
  exitBtn.textContent = 'Beenden';
  exitBtn.addEventListener('click', () => {
    clearApp();
    const goodbye = document.createElement('div');
    goodbye.className = 'header-title';
    goodbye.textContent = 'Спасибо за использование!';
    app.appendChild(goodbye);
  });
  app.appendChild(exitBtn);
}

// Start a training set given its name.  This initialises the order and
// resets the current card index and side before rendering the view.
function startSet(setName) {
  currentSetName = setName;
  if (setName === 'Dativ') {
    currentSet = dativCards;
  } else if (setName === 'Akkusativ') {
    currentSet = akkusativCards;
  } else {
    currentSet = mixedCards;
  }
  // Initialise the card order sequentially.  Cards are presented in
  // their defined order by default.  The user can shuffle the set
  // manually by tapping the “Mischen” button.
  order = currentSet.map((_, idx) => idx);
  currentIndex = 0;
  currentSide = 'front';
  renderCardView();
}

// Render the flashcard interface.  This builds the card display, the
// navigation controls and the back-to-menu button.  It uses the
// current state variables to determine which card to show and which
// side of that card to display.
function renderCardView() {
  clearApp();
  const app = document.getElementById('app');

  // Title bar showing the set name.
  const title = document.createElement('div');
  title.className = 'header-title';
  title.textContent = `Карточки: немецкая грамматика (${currentSetName})`;
  app.appendChild(title);

  // Subtitle showing progress (e.g. "Карточка 1 из 28").
  const subtitle = document.createElement('div');
  subtitle.className = 'sub-title';
  subtitle.textContent = `Карточка ${currentIndex + 1} из ${currentSet.length}`;
  app.appendChild(subtitle);

  // Card container.  Clicking the card toggles between front and back.
  const card = document.createElement('div');
  card.className = 'card-container';
  const cardText = document.createElement('div');
  cardText.className = 'card-text';
  card.appendChild(cardText);
  card.addEventListener('click', () => {
    // Flip the card by toggling the side.
    currentSide = currentSide === 'front' ? 'back' : 'front';
    updateCardContent(cardText);
  });
  app.appendChild(card);

  // Navigation controls: previous, shuffle, next.
  const controls = document.createElement('div');
  controls.className = 'controls';

  const prevBtn = document.createElement('button');
  prevBtn.className = 'control-button';
  prevBtn.textContent = '◀ Vorherige';
  prevBtn.addEventListener('click', () => {
    // Move backwards through the order with wrap-around.
    currentIndex = (currentIndex - 1 + order.length) % order.length;
    currentSide = 'front';
    updateCardView(app);
  });

  const shuffleBtn = document.createElement('button');
  shuffleBtn.className = 'control-button';
  shuffleBtn.textContent = 'Mischen';
  shuffleBtn.addEventListener('click', () => {
    // Shuffle the order and reset to the first card.
    shuffleArray(order);
    currentIndex = 0;
    currentSide = 'front';
    updateCardView(app);
  });

  const nextBtn = document.createElement('button');
  nextBtn.className = 'control-button';
  nextBtn.textContent = 'Nächste ▶';
  nextBtn.addEventListener('click', () => {
    // Move forwards through the order with wrap-around.
    currentIndex = (currentIndex + 1) % order.length;
    currentSide = 'front';
    updateCardView(app);
  });

  controls.appendChild(prevBtn);
  controls.appendChild(shuffleBtn);
  controls.appendChild(nextBtn);
  app.appendChild(controls);

  // Back-to-menu button below the controls.
  const backBtn = document.createElement('button');
  backBtn.className = 'bottom-button';
  backBtn.textContent = 'Zurück zum Menü';
  backBtn.addEventListener('click', showMenu);
  app.appendChild(backBtn);

  // Initialise the card content on first render.
  updateCardContent(cardText);
}

// Update the card text and subtitle based on the current card index and
// side.  This helper avoids duplicating code in multiple places.
function updateCardView(app) {
  // Update subtitle (card progress).
  const subtitle = app.querySelector('.sub-title');
  if (subtitle) {
    subtitle.textContent = `Карточка ${currentIndex + 1} из ${currentSet.length}`;
  }
  // Update card text (prompt vs answer).
  const cardText = app.querySelector('.card-text');
  if (cardText) {
    currentSide = 'front';
    updateCardContent(cardText);
  }
}

// Write the appropriate text (front or back) into the card element.  The
// index is resolved through the order array to ensure shuffled order.
function updateCardContent(textElement) {
  const cardData = currentSet[order[currentIndex]];
  textElement.textContent = cardData[currentSide];
}

// Register the service worker when the document has loaded.  If the
// registration fails, we simply ignore it and proceed without offline
// capability.
window.addEventListener('load', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {
      // Service worker registration failed – continue silently.
    });
  }
  // Show the main menu once the page has fully loaded.
  showMenu();
});