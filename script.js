var objetoPlayer;
var keys = {};
var prevKeys = {};
const bullets = [];
const shootDelay = 10;
let burstCount = 0;
let burstDelay = 5;
let burstTimer = 0;
let bulletsPerBurst = 3;
let burstCooldown = 11;
let burstCooldownTimer = 0;
const enemies = [];
let enemySpawnTimer = 0;
let enemySpawnDelay = 50;
let score = 0;

document.addEventListener("keydown", function(e) {
    keys[e.code] = true;
});

document.addEventListener("keyup", function(e) {
    keys[e.code] = false;
});

document.addEventListener("blur", function() {
    for (let key in keys) {
        keys[key] = false;
    }
});

window.addEventListener("focus", function() {
    for (let key in keys) {
        keys[key] = false;
    }
});

function startGame() {
    myGameArea.start();
    objetoPlayer = new component(50, 30, "blue", 10, 240, "triangleplayer");
}

function updateGameArea() {
    myGameArea.clear();

    let ctx = myGameArea.context;
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Pontos: " + score, 10, 30);

    var normalSpeed = 5;
    var focusSpeed = 2.5;

    let speed = keys["ShiftLeft"] || keys["ShiftRight"] ? focusSpeed : normalSpeed;

    let dx = 0;
    let dy = 0;

    if (keys["ArrowUp"]) {
        dy = -1;
    } else if (keys["ArrowDown"]) {
        dy = 1;
    }
    if (keys["ArrowRight"]) {
        dx = 1;
    } else if (keys["ArrowLeft"]){
        dx = -1;
    } 

    if (dx !== 0 || dy !== 0) {
        let length = Math.sqrt(dx * dx + dy * dy);
        dx /= length;
        dy /= length;
    }

    if (burstCount > 0) {
        if (burstTimer <= 0) {
            
            let bulletWidth = 4;
            let bulletHeight = 10;

            let bulletX = objetoPlayer.x + objetoPlayer.width;
            let bulletY = objetoPlayer.y + objetoPlayer.height / 2 - bulletHeight / 2;

            bullets.push(new Bullet(bulletX, bulletY, 7));

            burstCount--;
            burstTimer = burstDelay;
        }
        else {
            burstTimer--;
        }
    }

    if (burstCooldownTimer > 0) {
        burstCooldownTimer--;
    }
    else if (keys["KeyZ"] && burstCount <= 0) {
        burstCount = bulletsPerBurst;
        burstTimer = burstDelay;
        burstCooldownTimer = burstCooldown;
    }

    objetoPlayer.speedX = dx * speed;
    objetoPlayer.speedY = dy * speed;
    
    objetoPlayer.newPos();
    objetoPlayer.update();
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].update();
        bullets[i].draw(myGameArea.context);

        if (bullets[i].x > myGameArea.canvas.width) {
            bullets.splice(i, 1);
        }
    }

    if (enemySpawnTimer <= 0) {
        let y = Math.random() * (myGameArea.canvas.height - 30);
        //enemies.push(new Enemy(myGameArea.canvas.width, y, 2, 10));
        //enemySpawnTimer = enemySpawnDelay;
        let difficultyLevel = Math.floor(score / 10);

        let enemySpeed = 2 + difficultyLevel * 0.3;
        let currentSpawnDelay = Math.max(15, enemySpawnDelay - difficultyLevel * 3);

        enemies.push(new Enemy(myGameArea.canvas.width, y, enemySpeed, 10));
        enemySpawnTimer = enemySpawnDelay;
    }
    else {
        enemySpawnTimer--;
    }
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].update();
        //enemies[i].draw(myGameArea.context);

        if (enemies[i].flashTimer > 0) {
            enemies[i].flashTimer--;
        }
        
        enemies[i].draw(myGameArea.context);

        if (enemies[i].x + enemies[i].width < 0) {
            enemies.splice(i, 1);
        }
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        for (let j = bullets.length - 1; j >= 0; j--) {
            if (isColliding(bullets[j], enemies[i])) {
                enemies[i].hp--;
                enemies[i].flashTimer = 2;
                bullets.splice(j, 1);

                if (enemies[i].hp <= 0) {
                    enemies.splice(i, 1);
                    score++;
                }
                break;
            }
        }
    }
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (playerHitboxCollision(objetoPlayer, enemies[i])) {
            alert("GAME OVER MANÉ!");
            clearInterval(myGameArea.interval);
            location.reload(); // Reinício automático pós-game over.
        }
    }

    prevKeys = { ...keys };
}

function component(width, height, color, x, y, forma) {
    this.width = width;
    this.height = height;
    this.color = color;
    this.x = x;
    this.y = y;
    this.forma = forma;
    this.speedX = 0;
    this.speedY = 0;
    this.hitboxRadius = 8;

    this.update = function() {
        var ctx = myGameArea.context;
        ctx.fillStyle = this.color;

        if (this.forma === "triangleplayer") {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x, this.y + this.height);
            ctx.lineTo(this.x + this.width, this.y + this.height / 2);
            ctx.closePath();
            ctx.fill();
        }
        else if (this.forma === "square") { // ALTERAR PARA ELSE IFS DAS FORMAS DOS OUTROS CABRAS
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }

        if (keys["ShiftLeft"] || keys["ShiftRight"]) {
            let centerX = this.x + this.width * 0.5;
            let centerY = this.y + this.height / 2;

            ctx.fillStyle = "red";
            ctx.beginPath();
            ctx.arc(centerX, centerY, this.hitboxRadius, 0, Math.PI * 2);
            ctx.fill();
        }
    };
    this.newPos = function() {
            this.x += this.speedX;
            this.y += this.speedY;   

            if (this.x < 0) this.x = 0;
            if (this.y < 0) this.y = 0;

            if (this.x + this.width > myGameArea.canvas.width) {
                this.x = myGameArea.canvas.width - this.width;
        }

            if (this.y + this.height > myGameArea.canvas.height) {
                this.y = myGameArea.canvas.height - this.height;
        }
        }

}

function Bullet(x, y, speed) {
    this.x = x;
    this.y = y;
    this.width = 4;
    this.height = 10;
    this.speed = speed;

    this.update = function() {
        this.x += this.speed;
    };

    this.draw = function(ctx) {
        ctx.fillStyle = "yellow";
        ctx.fillRect(this.x, this.y, this.width, this.height);
    };
}

function Enemy(x, y, speed, hp = 5) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 30;
    this.speed = speed;
    this.maxHp = hp;
    this.hp = hp;
    this.flashTimer = 0;

    this.update = function() {
        this.x -= this.speed;
    };

    this.draw = function(ctx) {
        
        if (this.flashTimer > 0) {
            ctx.fillStyle = "ccccccc";
        }
        else {
            let faixahp = this.hp / this.maxHp

        if (faixahp > 0.66) ctx.fillStyle = "green";
        else if (faixahp > 0.33) ctx.fillStyle = "yellow";
        else ctx.fillStyle = "red";
}

        ctx.fillRect(this.x, this.y, this.width, this.height);
    };
}

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function playerHitboxCollision(circle, rect) {
    let circleX = circle.x + circle.width * 0.5;
    let circleY = circle.y + circle.height / 2;

    let closestX = Math.max(rect.x, Math.min(circleX, rect.x + rect.width));
    let closestY = Math.max(rect.y, Math.min(circleY, rect.y + rect.height));

    let dx = circleX - closestX;
    let dy = circleY - closestY;

    return (dx * dx + dy * dy) < (circle.hitboxRadius * circle.hitboxRadius);
}


var myGameArea = {
    canvas : document.createElement("canvas"),
    start : function() {
        this.canvas.width = 848;
        this.canvas.height = 480;
        this.context = this.canvas.getContext("2d");
        document.getElementById("gameContainer").appendChild(this.canvas);
        this.interval = setInterval(updateGameArea, 20);
    },
    clear: function() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

startGame();