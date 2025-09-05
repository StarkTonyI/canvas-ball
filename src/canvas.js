export const centerBall = { x: innerWidth / 2, y: innerHeight / 2, r: 50, }; 

export function initCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  let animRunning = false;
  let anim;

  const circles = [];
  const shootCircles = [];

  const mouse = { x: undefined, y: undefined };

  function randomMaxMin(min, max) {
    return Math.random() * (max - min) + min;
  }

  function randomFromTwoRanges(min1, max1, min2, max2) {
    return Math.random() < 0.5
      ? Math.random() * (max1 - min1) + min1
      : Math.random() * (max2 - min2) + min2;
  }

  function pifagor(x1, x2, y1, y2, r1, r2) {
    const dx = x1 - x2;
    const dy = y1 - y2;
    return dx * dx + dy * dy <= (r1 + r2) * (r1 + r2);
  }

  class Circle {
    constructor(x, y, radius, velocacity, ctx) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.velocacity = velocacity;
      this.ctx = ctx;
    }

    draw() {
      const { ctx, x, y, radius } = this;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgb(138, 120, 70)";
      ctx.fill();
      ctx.stroke();
    }

    update() {
      const xDiff = this.x - centerBall.x;
      const yDiff = this.y - centerBall.y;
      const angle = Math.atan2(xDiff, yDiff);

      if (!pifagor(this.x, centerBall.x, this.y, centerBall.y, this.radius, centerBall.r)) {
        this.x += -Math.sin(angle) * 3;
        this.y += -Math.cos(angle) * 3;
      } else {
        console.log('STOP DETECTED');
        stopAnimation(); // прямо вызываем глобально
      }

      this.draw();
    }

    shotCircle(circles, enemy) {
      this.x += -this.velocacity.x * 8;
      this.y += -this.velocacity.y * 8;

      const circlesToRemove = [];
      circles.forEach((i, index) => {
        enemy.forEach((j) => {
          const distance = Math.hypot(i.x - j.x, i.y - j.y);
          if (distance <= i.radius + j.radius) {
            i.radius = Math.max(0, i.radius - 20);
            if (i.radius === 0) circlesToRemove.push(index);
          }else if(i.radius < 20 && !circlesToRemove.length){
              circlesToRemove.push(index)
          }
        });
      });
      console.log(circlesToRemove);
      console.log(circles);
      circlesToRemove.sort((a, b) => b - a).forEach((index) => circles.splice(index, 1));
      this.draw();
    }
  }

  window.addEventListener("click", (event) => {
    mouse.x = event.x;
    mouse.y = event.y;

    const xDiff = centerBall.x - mouse.x;
    const yDiff = centerBall.y - mouse.y;
    const angle = Math.atan2(xDiff, yDiff);
    const velocacity = { x: Math.sin(angle), y: Math.cos(angle) };

    shootCircles.push(new Circle(centerBall.x, centerBall.y, 15, velocacity, ctx));
    console.log("Добавлен шарик:", mouse);
  });

  const centralCircle = new Circle(centerBall.x, centerBall.y, centerBall.r, 0, ctx);

  function init() {
    for (let i = 0; i <= 3; i++) {
      const radius = randomMaxMin(30, 100);
      let x, y, attempts = 0;
      do {
        x = randomFromTwoRanges(-200, 0, canvas.width, canvas.width + 200);
        y = randomFromTwoRanges(-200, 0, canvas.height, canvas.height + 200);
        attempts++;
        if (attempts > 200) break;
      } while (circles.some((c) => pifagor(c.x, x, c.y, y, c.radius, radius)));

      circles.push(new Circle(x, y, radius, 0, ctx));
    }
  }

  function startAnimation() {
    if (animRunning) return;
    animRunning = true;

    function loop() {
      if (!animRunning) return; // мгновенный стоп
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      circles.forEach((c) => c.update());
      shootCircles.forEach((c) => c.shotCircle(circles, shootCircles));
      centralCircle.draw();

      anim = requestAnimationFrame(loop);
    }

    loop();
  }

  function stopAnimation() {
    if (!animRunning) return;
    console.log('Stopping animation');
    cancelAnimationFrame(anim);
    animRunning = false;
  }

  init();
  return { startAnimation, stopAnimation };
}
