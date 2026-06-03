export function initGame(defaultGame = 'snake') {
  const canvas = document.getElementById('game-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const startBtn = document.getElementById('start-btn');
  const overlay = document.getElementById('game-overlay');
  const scoreEl = document.getElementById('score');
  const highScoreEl = document.getElementById('high-score');
  const instructions = document.getElementById('game-instructions');
  const tabs = document.querySelectorAll('.game-tab');

  // Mobile controls
  const btnUp = document.getElementById('btn-up');
  const btnDown = document.getElementById('btn-down');
  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');

  let currentGame = defaultGame;
  let animationFrameId;
  let isPlaying = false;

  // Global Key State
  const keys = {};

  // Clean up function to remove old state/listeners
  function stopCurrentGame() {
    isPlaying = false;
    if(animationFrameId) cancelAnimationFrame(animationFrameId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw basic background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Handle Initial State
  function setInstructions(game) {
    if(game === 'snake') {
      instructions.innerHTML = 'Use <strong>Arrow Keys</strong> or <strong>WASD</strong> to move.';
    } else if(game === 'pong') {
      instructions.innerHTML = 'Use <strong>Up/Down Arrows</strong> to move paddle.';
    } else if(game === 'breakout') {
      instructions.innerHTML = 'Use <strong>Left/Right Arrows</strong> to move paddle.';
    }
  }
  setInstructions(currentGame);

  // Handle Tab Switching (Only if tabs exist in DOM)
  if (tabs.length > 0) {
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        currentGame = e.target.dataset.game;
        
        stopCurrentGame();
        overlay.classList.remove('hidden');
        startBtn.textContent = 'Start Game';
        scoreEl.textContent = '0';
        setInstructions(currentGame);
      });
    });
  }

  // Global Input Handlers
  document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if(isPlaying && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
      if(e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
      }
    }
  });
  document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
  });

  // Mobile Controls Helper
  function simulateKey(key, isDown) {
    keys[key] = isDown;
  }
  if(btnUp) {
    btnUp.addEventListener('touchstart', (e) => { e.preventDefault(); simulateKey('ArrowUp', true); });
    btnUp.addEventListener('touchend', (e) => { e.preventDefault(); simulateKey('ArrowUp', false); });
    
    btnDown.addEventListener('touchstart', (e) => { e.preventDefault(); simulateKey('ArrowDown', true); });
    btnDown.addEventListener('touchend', (e) => { e.preventDefault(); simulateKey('ArrowDown', false); });
    
    btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); simulateKey('ArrowLeft', true); });
    btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); simulateKey('ArrowLeft', false); });
    
    btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); simulateKey('ArrowRight', true); });
    btnRight.addEventListener('touchend', (e) => { e.preventDefault(); simulateKey('ArrowRight', false); });
  }

  // --- GAME 1: SNAKE ---
  function startSnake() {
    const gridSize = 20;
    let snake = [{ x: 160, y: 200 }, { x: 140, y: 200 }, { x: 120, y: 200 }];
    let food = {x: 0, y: 0};
    let dx = gridSize, dy = 0;
    let score = 0, highScore = parseInt(highScoreEl.textContent) || 0;
    let gameSpeed = 100, lastRenderTime = 0;

    function placeFood() {
      food.x = Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize;
      food.y = Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize;
      snake.forEach(part => { if(part.x === food.x && part.y === food.y) placeFood(); });
    }
    placeFood();

    function loop(currentTime) {
      if(!isPlaying || currentGame !== 'snake') return;
      animationFrameId = requestAnimationFrame(loop);
      
      const secondsSinceLastRender = (currentTime - lastRenderTime) / 1000;
      if (secondsSinceLastRender < gameSpeed / 1000) return;
      lastRenderTime = currentTime;

      if ((keys['ArrowUp'] || keys['w']) && dy === 0) { dx = 0; dy = -gridSize; }
      else if ((keys['ArrowDown'] || keys['s']) && dy === 0) { dx = 0; dy = gridSize; }
      else if ((keys['ArrowLeft'] || keys['a']) && dx === 0) { dx = -gridSize; dy = 0; }
      else if ((keys['ArrowRight'] || keys['d']) && dx === 0) { dx = gridSize; dy = 0; }

      const head = { x: snake[0].x + dx, y: snake[0].y + dy };
      snake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = score;
        if (score > highScore) { highScore = score; highScoreEl.textContent = highScore; }
        placeFood();
        gameSpeed = Math.max(50, 100 - (score / 10));
      } else {
        snake.pop();
      }

      if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) { gameOver(); return; }
      for (let i = 4; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) { gameOver(); return; }
      }

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? '#ec4899' : '#6366f1';
        ctx.shadowBlur = 10; ctx.shadowColor = ctx.fillStyle;
        ctx.fillRect(part.x + 1, part.y + 1, gridSize - 2, gridSize - 2);
      });
      ctx.fillStyle = '#10b981';
      ctx.shadowBlur = 15; ctx.shadowColor = '#10b981';
      ctx.fillRect(food.x + 2, food.y + 2, gridSize - 4, gridSize - 4);
      ctx.shadowBlur = 0;
    }
    animationFrameId = requestAnimationFrame(loop);
  }

  // --- GAME 2: PONG ---
  function startPong() {
    let paddleW = 10, paddleH = 60;
    let player = { x: 10, y: canvas.height/2 - paddleH/2, score: 0 };
    let ai = { x: canvas.width - 20, y: canvas.height/2 - paddleH/2, score: 0 };
    let ball = { x: canvas.width/2, y: canvas.height/2, r: 6, dx: 4, dy: 4 };

    function resetBall() {
      ball.x = canvas.width/2; ball.y = canvas.height/2;
      ball.dx = -ball.dx; ball.dy = 4 * (Math.random() > 0.5 ? 1 : -1);
    }

    function loop() {
      if(!isPlaying || currentGame !== 'pong') return;
      animationFrameId = requestAnimationFrame(loop);

      if (keys['ArrowUp'] || keys['w']) player.y -= 6;
      if (keys['ArrowDown'] || keys['s']) player.y += 6;
      player.y = Math.max(0, Math.min(canvas.height - paddleH, player.y));

      if (ai.y + paddleH/2 < ball.y) ai.y += 4;
      else ai.y -= 4;
      ai.y = Math.max(0, Math.min(canvas.height - paddleH, ai.y));

      ball.x += ball.dx;
      ball.y += ball.dy;

      if(ball.y - ball.r < 0 || ball.y + ball.r > canvas.height) ball.dy *= -1;

      let p = ball.x < canvas.width/2 ? player : ai;
      if(ball.x - ball.r < p.x + paddleW && ball.x + ball.r > p.x && ball.y > p.y && ball.y < p.y + paddleH) {
        ball.dx *= -1.05; 
      }

      if(ball.x < 0) { ai.score++; scoreEl.textContent = player.score; highScoreEl.textContent = ai.score; resetBall(); }
      else if(ball.x > canvas.width) { player.score++; scoreEl.textContent = player.score; highScoreEl.textContent = ai.score; resetBall(); }

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ec4899';
      ctx.shadowBlur = 10; ctx.shadowColor = '#ec4899';
      ctx.fillRect(player.x, player.y, paddleW, paddleH);

      ctx.fillStyle = '#6366f1';
      ctx.shadowBlur = 10; ctx.shadowColor = '#6366f1';
      ctx.fillRect(ai.x, ai.y, paddleW, paddleH);

      ctx.fillStyle = '#10b981';
      ctx.shadowBlur = 15; ctx.shadowColor = '#10b981';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    animationFrameId = requestAnimationFrame(loop);
  }

  // --- GAME 3: BREAKOUT ---
  function startBreakout() {
    let paddleW = 70, paddleH = 10;
    let paddle = { x: canvas.width/2 - paddleW/2, y: canvas.height - 20 };
    let ball = { x: canvas.width/2, y: canvas.height - 30, r: 6, dx: 4, dy: -4 };
    let score = 0, highScore = parseInt(highScoreEl.textContent) || 0;

    let brickRowCount = 5, brickColumnCount = 7;
    let brickWidth = 45, brickHeight = 15;
    let brickPadding = 10, brickOffsetTop = 30, brickOffsetLeft = 12;

    let bricks = [];
    for(let c=0; c<brickColumnCount; c++) {
      bricks[c] = [];
      for(let r=0; r<brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1 };
      }
    }

    function loop() {
      if(!isPlaying || currentGame !== 'breakout') return;
      animationFrameId = requestAnimationFrame(loop);

      if ((keys['ArrowLeft'] || keys['a']) && paddle.x > 0) paddle.x -= 7;
      if ((keys['ArrowRight'] || keys['d']) && paddle.x < canvas.width - paddleW) paddle.x += 7;

      ball.x += ball.dx;
      ball.y += ball.dy;

      if(ball.x + ball.dx > canvas.width - ball.r || ball.x + ball.dx < ball.r) ball.dx = -ball.dx;
      if(ball.y + ball.dy < ball.r) ball.dy = -ball.dy;
      else if(ball.y + ball.dy > canvas.height - ball.r) {
        if(ball.x > paddle.x && ball.x < paddle.x + paddleW) {
          ball.dy = -ball.dy;
        } else {
          gameOver(); return;
        }
      }

      for(let c=0; c<brickColumnCount; c++) {
        for(let r=0; r<brickRowCount; r++) {
          let b = bricks[c][r];
          if(b.status === 1) {
            if(ball.x > b.x && ball.x < b.x + brickWidth && ball.y > b.y && ball.y < b.y + brickHeight) {
              ball.dy = -ball.dy;
              b.status = 0;
              score += 10;
              scoreEl.textContent = score;
              if (score > highScore) { highScore = score; highScoreEl.textContent = highScore; }
              if(score === brickRowCount * brickColumnCount * 10) { gameOver(); return; }
            }
          }
        }
      }

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ec4899';
      ctx.shadowBlur = 10; ctx.shadowColor = '#ec4899';
      ctx.fillRect(paddle.x, paddle.y, paddleW, paddleH);

      ctx.fillStyle = '#10b981';
      ctx.shadowBlur = 15; ctx.shadowColor = '#10b981';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2);
      ctx.fill();

      ctx.shadowBlur = 8;
      for(let c=0; c<brickColumnCount; c++) {
        for(let r=0; r<brickRowCount; r++) {
          if(bricks[c][r].status === 1) {
            let brickX = (c*(brickWidth+brickPadding))+brickOffsetLeft;
            let brickY = (r*(brickHeight+brickPadding))+brickOffsetTop;
            bricks[c][r].x = brickX;
            bricks[c][r].y = brickY;
            ctx.fillStyle = r % 2 === 0 ? '#6366f1' : '#a855f7';
            ctx.shadowColor = ctx.fillStyle;
            ctx.fillRect(brickX, brickY, brickWidth, brickHeight);
          }
        }
      }
      ctx.shadowBlur = 0;
    }
    animationFrameId = requestAnimationFrame(loop);
  }

  function gameOver() {
    isPlaying = false;
    overlay.classList.remove('hidden');
    startBtn.textContent = 'Play Again';
  }

  startBtn.addEventListener('click', () => {
    overlay.classList.add('hidden');
    isPlaying = true;
    if (currentGame === 'snake') startSnake();
    else if (currentGame === 'pong') startPong();
    else if (currentGame === 'breakout') startBreakout();
  });
  
  stopCurrentGame();
}
