// ==========================================
// 全螢幕可愛星星射擊遊戲（節奏與生產速度優化版）
// ==========================================

let stars = [];
let missiles = [];
let explosions = [];

// 星星的 5 系列馬卡龍顏色
const colors = ['#cdb4db', '#ffc8dd', '#ffafcc', '#bde0fe', '#a2d2ff'];
let lastSpawnTime = 0;

let gameState = "START"; 
let score = 0;
let totalTime = 60; 
let timeRemaining = 60;
let gameStartTime = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(DEGREES);
  initGame();
}

function draw() {
  if (gameState === "START") {
    drawStartScreen();
  } 
  else if (gameState === "PLAY") {
    drawPlayScreen();
  } 
  else if (gameState === "END") {
    drawEndScreen();
  }
}

// ==========================================
// 🎮 遊戲核心邏輯初始化
// ==========================================
function initGame() {
  stars = [];
  missiles = [];
  explosions = [];
  score = 0;
  timeRemaining = totalTime;
  
  // 初始維持產生 20 個星星
  for (let i = 0; i < 20; i++) {
    stars.push(new RoundStar());
  }
  lastSpawnTime = millis();
}

function startGame() {
  initGame();
  gameStartTime = millis();
  gameState = "PLAY";
}

// ==========================================
// 🖥️ 畫面 1：開始畫面
// ==========================================
function drawStartScreen() {
  background('#22223b');
  
  push();
  textAlign(CENTER, CENTER);
  fill('#ffafcc');
  textSize(60);
  textStyle(BOLD);
  text("星星大作戰 ✨", width / 2, height / 2 - 80);
  
  fill(255, 200);
  textSize(20);
  textStyle(NORMAL);
  text("點擊滑鼠左鍵發射飛彈，消滅那些對你做鬼臉的星星吧！", width / 2, height / 2 - 10);
  pop();
  
  drawButton(width / 2 - 100, height / 2 + 50, 200, 60, "開始遊戲", '#bde0fe', '#a2d2ff');
}

// ==========================================
// 🖥️ 畫面 2：遊戲進行中
// ==========================================
function drawPlayScreen() {
  // 🌟 完美拖影效果
  noStroke();
  fill(51, 51, 51, 45); 
  rect(0, 0, width, height);
  
  // ⏰ 計算倒數時間
  let elapsed = (millis() - gameStartTime) / 1000;
  timeRemaining = max(0, ceil(totalTime - elapsed));
  
  if (timeRemaining <= 0) {
    gameState = "END";
    return;
  }
  
  // 🌟 1. 動態生產速度機制：時間越少，生產越瘋狂！
  let spawnInterval = 1000; // 剛開始 1 秒一隻
  if (timeRemaining <= 30) {
    spawnInterval = 500;   // 剩下 30 秒以內時，加速到 0.5 秒就生一隻！
  }
  
  if (millis() - lastSpawnTime > spawnInterval) {
    stars.push(new RoundStar());
    lastSpawnTime = millis();
  }
  
  // 🌟 2. 保底機制：如果你手速太快打到小於 12 隻，系統會強行瞬間補怪
  if (stars.length < 12) {
    while (stars.length < 15) {
      stars.push(new RoundStar());
    }
  }
  
  // 💥 檢查星星之間的碰撞
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      stars[i].checkCollision(stars[j]);
    }
  }
  
  // 🚀 更新與顯示飛彈
  for (let i = missiles.length - 1; i >= 0; i--) {
    missiles[i].update();
    missiles[i].display();
    
    for (let j = stars.length - 1; j >= 0; j--) {
      if (missiles[i].hits(stars[j])) {
        createExplosion(stars[j].x, stars[j].y, stars[j].color);
        stars.splice(j, 1);
        missiles.splice(i, 1);
        score += 1; 
        break; 
      }
    }
    
    if (missiles[i] && missiles[i].isOffScreen()) {
      missiles.splice(i, 1);
    }
  }

  // 🔄 更新與顯示星星
  for (let i = stars.length - 1; i >= 0; i--) {
    stars[i].update();
    stars[i].display();
  }
  
  // 🎆 更新與顯示爆炸粒子
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].update();
    explosions[i].display();
    if (explosions[i].isDead()) {
      explosions.splice(i, 1);
    }
  }

  // 🏹 繪製中央轉動箭頭
  drawCenterArrow();
  
  // 📊 繪製左側 UI 記分板與資訊
  drawUI();
}

// ==========================================
// 🖥️ 畫面 3：結束畫面
// ==========================================
function drawEndScreen() {
  background('#2b2d42');
  
  push();
  textAlign(CENTER, CENTER);
  fill('#ffc8dd');
  textSize(55);
  textStyle(BOLD);
  text("遊戲結束", width / 2, height / 2 - 100);
  
  fill('#ccff00');
  textSize(40);
  text("最終得分：" + score + " 分", width / 2, height / 2 - 20);
  pop();
  
  drawButton(width / 2 - 100, height / 2 + 50, 200, 60, "重新開始", '#ffafcc', '#ffc8dd');
}

// ==========================================
// 📊 左側 UI 記分板與時間
// ==========================================
function drawUI() {
  push();
  fill(0, 0, 0, 100);
  rect(20, 20, 180, 110, 10);
  
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  
  fill(255);
  textSize(22);
  text("得分: " + score, 40, 35);
  
  if (timeRemaining <= 10) {
    fill('#ff4d6d'); 
  } else {
    fill('#ccff00'); 
  }
  textSize(20);
  text("時間: " + timeRemaining + "s", 40, 75);
  
  // 提示當前是不是狂暴加速階段
  if (timeRemaining <= 30) {
    fill('#ffafcc');
    textSize(12);
    text("⚠️ RUSH HOUR 兩倍流速! ⚠️", 30, 105);
  }
  pop();
}

// ==========================================
// 🖱️ 滑鼠點擊與按鈕互動判定
// ==========================================
function mousePressed() {
  if (mouseButton === LEFT) {
    if (gameState === "START") {
      if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > height/2 + 50 && mouseY < height/2 + 110) {
        startGame();
      }
    } 
    else if (gameState === "PLAY") {
      let angle = atan2(mouseY - height/2, mouseX - width/2);
      missiles.push(new Missile(width/2, height/2, angle));
    } 
    else if (gameState === "END") {
      if (mouseX > width/2 - 100 && mouseX < width/2 + 100 && mouseY > height/2 + 50 && mouseY < height/2 + 110) {
        startGame();
      }
    }
  }
}

function drawButton(x, y, w, h, label, baseColor, hoverColor) {
  push();
  let isHover = (mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h);
  fill(isHover ? hoverColor : baseColor);
  noStroke();
  rect(x, y, w, h, 15); 
  
  fill(51);
  textSize(22);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text(label, x + w / 2, y + h / 2);
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// ==========================================
// 🏹 畫布中央的轉動箭頭
// ==========================================
function drawCenterArrow() {
  push();
  translate(width / 2, height / 2);
  let angle = atan2(mouseY - height / 2, mouseX - width / 2);
  rotate(angle);
  
  stroke('#ccff00'); 
  strokeWeight(3);
  fill(80, 80, 80); 
  
  beginShape();
  vertex(30, 0);       
  vertex(10, -15);     
  vertex(10, -7);      
  vertex(-20, -7);     
  vertex(-20, 7);      
  vertex(10, 7);       
  vertex(10, 15);      
  endShape(CLOSE);
  
  noStroke();
  fill('#ccff00');
  ellipse(0, 0, 10, 10);
  pop();
}

// ==========================================
// 🚀 飛彈類別 (Missile)
// ==========================================
class Missile {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 15; 
    this.size = 8;
  }

  update() {
    this.x += cos(this.angle) * this.speed;
    this.y += sin(this.angle) * this.speed;
  }

  display() {
    push();
    translate(this.x, this.y);
    rotate(this.angle);
    fill('#ccff00'); 
    noStroke();
    ellipse(0, 0, this.size * 2.5, this.size);
    pop();
  }

  hits(star) {
    let d = dist(this.x, this.y, star.x, star.y);
    return (d < this.size + star.radius);
  }

  isOffScreen() {
    return (this.x < 0 || this.x > width || this.y < 0 || this.y > height);
  }
}

// ==========================================
// 🎆 爆炸粒子特效
// ==========================================
function createExplosion(x, y, col) {
  for (let i = 0; i < 20; i++) {
    explosions.push(new Particle(x, y, col));
  }
}

class Particle {
  constructor(x, y, col) {
    this.x = x;
    this.y = y;
    this.color = col;
    let angle = random(360);
    let speed = random(3, 7);
    this.vx = cos(angle) * speed;
    this.vy = sin(angle) * speed;
    this.alpha = 255;
    this.size = random(4, 12);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= 10; 
  }

  display() {
    push();
    noStroke();
    let c = color(this.color);
    c.setAlpha(this.alpha);
    fill(c);
    ellipse(this.x, this.y, this.size);
    pop();
  }

  isDead() {
    return this.alpha <= 0;
  }
}

// ==========================================
// 圓角星星粒子類別 (Class)
// ==========================================
class RoundStar {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    // 確保不會直接生在砲台上
    while(dist(this.x, this.y, width/2, height/2) < 150) {
      this.x = random(width);
      this.y = random(height);
    }
    this.reset();
  }

  reset() {
    this.size = random(50, 90);         
    this.radius = this.size * 0.45; 
    this.color = color(random(colors)); 
    this.vx = random(-2.5, 2.5); // 稍微提高一點基礎移動速度            
    this.vy = random(-2.5, 2.5);            
    if (this.vx === 0) this.vx = 1;
    if (this.vy === 0) this.vy = 1;
    this.isScared = false;
  }

  update() {
    let d = dist(mouseX, mouseY, this.x, this.y);
    
    if (d < 120) {
      this.isScared = true;
      let forceX = this.x - mouseX;
      let forceY = this.y - mouseY;
      let angle = atan2(forceY, forceX);
      this.vx = cos(angle) * 8; 
      this.vy = sin(angle) * 8;
    } else {
      this.isScared = false;
    }

    this.x += this.vx;
    this.y += this.vy;

    if (this.x < this.radius) { this.vx *= -1; this.x = this.radius; }
    else if (this.x > width - this.radius) { this.vx *= -1; this.x = width - this.radius; }
    if (this.y < this.radius) { this.vy *= -1; this.y = this.radius; }
    else if (this.y > height - this.radius) { this.vy *= -1; this.y = height - this.radius; }
  }

  checkCollision(other) {
    let d = dist(this.x, this.y, other.x, other.y);
    let minDist = this.radius + other.radius;
    if (d < minDist) {
      let angle = atan2(other.y - this.y, other.x - this.x);
      let overlap = minDist - d;
      this.x -= cos(angle) * overlap * 0.5;
      this.y -= sin(angle) * overlap * 0.5;
      other.x += cos(angle) * overlap * 0.5;
      other.y += sin(angle) * overlap * 0.5;
      
      let tempVx = this.vx; let tempVy = this.vy;
      this.vx = other.vx; this.vy = other.vy;
      other.vx = tempVx; other.vy = tempVy;
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    if (this.isScared) scale(1.2);

    fill(this.color);
    noStroke();
    let points = 5;
    let rStep = 360 / points;
    beginShape();
    for (let i = 0; i < 360; i += rStep) {
      let rOut = this.size * 0.5;
      let x1 = cos(i) * rOut; let y1 = sin(i) * rOut;
      let rIn = this.size * 0.38;
      let x2 = cos(i + rStep / 2) * rIn; let y2 = sin(i + rStep / 2) * rIn;
      let x3 = cos(i + rStep) * rOut; let y3 = sin(i + rStep) * rOut;
      if (i === 0) vertex(x1, y1);
      bezierVertex(x2, y2, x2, y2, x3, y3);
    }
    endShape(CLOSE);

    let eyeOffsetX = this.size * 0.16;
    let eyeOffsetY = -this.size * 0.05;
    let eyeSize = this.size * 0.22;
    let pupilSize = this.size * 0.09;
    if (this.isScared) { eyeSize *= 1.3; pupilSize *= 1.2; }

    fill(255);
    ellipse(-eyeOffsetX, eyeOffsetY, eyeSize, eyeSize);
    ellipse(eyeOffsetX, eyeOffsetY, eyeSize, eyeSize);

    fill(0);
    this.drawPupil(-eyeOffsetX, eyeOffsetY, eyeSize, pupilSize);
    this.drawPupil(eyeOffsetX, eyeOffsetY, eyeSize, pupilSize);

    noFill(); stroke(0); strokeWeight(this.size * 0.04); strokeCap(ROUND);
    if (this.isScared) ellipse(0, this.size * 0.18, this.size * 0.15, this.size * 0.2);
    else arc(0, this.size * 0.1, this.size * 0.25, this.size * 0.18, 0, 180);
    pop();
  }

  drawPupil(eyeX, eyeY, eyeSize, pupilSize) {
    let globalEyeX = this.x + eyeX;
    let globalEyeY = this.y + eyeY;
    let angle = atan2(mouseY - globalEyeY, mouseX - globalEyeX);
    let maxDist = (eyeSize - pupilSize) * 0.35; 
    let pupilOffsetX = cos(angle) * maxDist;
    let pupilOffsetY = sin(angle) * maxDist;
    ellipse(eyeX + pupilOffsetX, eyeY + pupilOffsetY, pupilSize, pupilSize);
  }
}