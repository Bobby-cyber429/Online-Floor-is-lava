const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Responsive Scaling Constants
canvas.width = 480;
canvas.height = 800;

// Game State Engine Variables
let score = 0;
let gameActive = true;
let platforms = [];
let cameraY = 0;

// Inputs configuration
const inputState = { left: false, right: false, jump: false };

// Player Properties Model
const player = {
  x: 220,
  y: 600,
  width: 30,
  height: 35,
  velocityX: 0,
  velocityY: 0,
  speed: 5.5,
  gravity: 0.35,
  jumpForce: -11,
  isGrounded: false
};

// Lava Baseline Attributes
let lava = {
  y: 800,
  speed: 0.8,
  height: 100
};

// Event Subscriptions for Hardware Frameworks
function initInputListeners() {
  // PC Keyboard Map Bindings
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a") inputState.left = true;
    if (e.key === "ArrowRight" || e.key === "d") inputState.right = true;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === " ") inputState.jump = true;
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a") inputState.left = false;
    if (e.key === "ArrowRight" || e.key === "d") inputState.right = false;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === " ") inputState.jump = false;
  });

  // Mobile Hardware Touch Map Bindings
  const bindTouch = (elementId, stateProperty) => {
    const btn = document.getElementById(elementId);
    btn.addEventListener("touchstart", (e) => { e.preventDefault(); inputState[stateProperty] = true; });
    btn.addEventListener("touchend", (e) => { e.preventDefault(); inputState[stateProperty] = false; });
  };

  bindTouch("btn-left", "left");
  bindTouch("btn-right", "right");
  bindTouch("btn-jump", "jump");
}

// Map Dynamic Platforms Generation Layout Loop
function spawnPlatform(yPosition) {
  const minWidth = 70;
  const maxWidth = 120;
  const width = Math.random() * (maxWidth - minWidth) + minWidth;
  const x = Math.random() * (canvas.width - width);
  platforms.push({ x, y: yPosition, width, height: 15 });
}

function initGameEngine() {
  score = 0;
  cameraY = 0;
  gameActive = true;
  platforms = [];
  
  player.x = 220;
  player.y = 500;
  player.velocityX = 0;
  player.velocityY = 0;
  
  lava.y = 800;
  lava.speed = 0.8;

  document.getElementById("game-over-screen").classList.add("hidden");
  document.getElementById("score-val").innerText = score;

  // Draw initial structural spawn environment ladder
  platforms.push({ x: 0, y: 700, width: canvas.width, height: 20 }); // Safe ground start
  for (let i = 1; i < 8; i++) {
    spawnPlatform(700 - (i * 95));
  }
}

// Rigid Axis-Aligned Bounding Box (AABB) Collision Intersect Calculations
function checkCollision(rect1, rect2) {
  return rect1.x < rect2.x + rect2.width &&
         rect1.x + rect1.width > rect2.x &&
         rect1.y < rect2.y + rect2.height &&
         rect1.y + rect1.height > rect2.y;
}

// Master Processing Physics Engine Routine
function update() {
  if (!gameActive) return;

  // Process X-Axis Movement Mechanics
  if (inputState.left) player.velocityX = -player.speed;
  else if (inputState.right) player.velocityX = player.speed;
  else player.velocityX *= 0.8; // Inertia deceleration drag friction

  player.x += player.velocityX;

  // Keep player inside left/right screen boundaries safely
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

  // Process Y-Axis Gravity Acceleration Calculations
  player.velocityY += player.gravity;
  player.y += player.velocityY;
  player.isGrounded = false;

  // Evaluate platform surface landings
  for (let platform of platforms) {
    if (player.velocityY > 0 && 
        player.y + player.height >= platform.y && 
        player.y + player.height - player.velocityY <= platform.y + platform.height &&
        player.x + player.width > platform.x && 
        player.x < platform.x + platform.width) {
      
      player.y = platform.y - player.height;
      player.velocityY = 0;
      player.isGrounded = true;
    }
  }

  // Handle jump requests safely
  if (inputState.jump && player.isGrounded) {
    player.velocityY = player.jumpForce;
    player.isGrounded = false;
  }

  // Camera scroll tracker logic (smooth screen adjustments when climbing high)
  if (player.y < canvas.height / 2) {
    let deltaY = (canvas.height / 2) - player.y;
    player.y += deltaY;
    lava.y += deltaY;
    
    // Shift every active platform coordinate down across vertical map space
    for (let platform of platforms) {
      platform.y += deltaY;
    }
    score += Math.round(deltaY);
    document.getElementById("score-val").innerText = score;
  }

  // Gradually scale up Lava rise rates over long execution steps
  lava.speed = 0.8 + (score / 1500);
  lava.y -= lava.speed;

  // Prune platforms passing off bottom viewports to cycle clean memory buffers
  platforms = platforms.filter(p => p.y < canvas.height + 50);

  // Re-spawn new platform buffers over upper camera horizon lines
  while (platforms.length < 10) {
    let highestPlatformY = Math.min(...platforms.map(p => p.y));
    spawnPlatform(highestPlatformY - (Math.random() * 30 + 85));
  }

  // Fire Critical Terminal Loss Checks
  if (player.y + player.height >= lava.y) {
    gameActive = false;
    document.getElementById("final-score").innerText = score;
    document.getElementById("game-over-screen").classList.remove("hidden");
  }
}

// Master Canvas Render Graphics Frame Call
function draw() {
  // Clear layout canvas for redrawing calculations
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Render Background Grid lines for speed parallax visual feel
  ctx.strokeStyle = "rgba(255, 100, 0, 0.05)";
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 40) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
  }

  // Render Active Floating Platform Instances
  platforms.forEach(platform => {
    ctx.fillStyle = "#8B5A2B"; // Rock platform structures
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    // Green safe grass tops
    ctx.fillStyle = "#4CAF50";
    ctx.fillRect(platform.x, platform.y, platform.width, 4);
  });

  // Render Player Entity bounding capsule
  ctx.fillStyle = "#00bcd4"; 
  ctx.fillRect(player.x, player.y, player.width, player.height);
  // Cute facial eye directions indicators
  ctx.fillStyle = "#fff";
  let eyeX = inputState.right ? player.x + 18 : (inputState.left ? player.x + 4 : player.x + 11);
  ctx.fillRect(eyeX, player.y + 8, 8, 8);

  // Render Rising Molten Volcanic Fluid Layer
  ctx.fillStyle = "linear-gradient(to top, #ff0000, #ff6600)";
  let lavaGrad = ctx.createLinearGradient(0, lava.y, 0, canvas.height);
  lavaGrad.addColorStop(0, '#ff3300');
  lavaGrad.addColorStop(0.2, '#ffaa00');
  lavaGrad.addColorStop(1, '#660000');
  ctx.fillStyle = lavaGrad;
  ctx.fillRect(0, lava.y, canvas.width, canvas.height - lava.y + 100);
}

// Central Engine Orchestration Loop Routine
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// --- WRAP THE STARTUP CODE IN A WINDOW LOAD INITIALIZER ---
window.addEventListener("load", () => {
  // Launch Sequence Core Routines
  initInputListeners();
  initGameEngine();
  loop();

  // Attach restart button click handler safely
  const restartBtn = document.getElementById("restart-btn");
  if (restartBtn) {
    restartBtn.addEventListener("click", initGameEngine);
  }
});