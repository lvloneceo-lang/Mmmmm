// Get canvas and context
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Set canvas size - responsive
function resizeCanvas() {
    const maxWidth = Math.min(800, window.innerWidth - 100);
    const maxHeight = Math.min(600, window.innerHeight - 200);
    
    canvas.width = maxWidth;
    canvas.height = maxHeight;
}

// Initial resize
resizeCanvas();

// Resize on window resize
window.addEventListener('resize', resizeCanvas);

// Dog class
class Dog {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 40;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 2;
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.direction = 1; // 1 for right, -1 for left
        this.isEating = false;
        this.eatTimer = 0;
        this.targetBall = null;
        this.hunger = 0;
        this.maxHunger = 100;
    }

    update(balls) {
        // Find the closest ball
        let closestBall = null;
        let closestDistance = Infinity;
        
        balls.forEach(ball => {
            const distance = Math.sqrt(
                Math.pow(ball.x - this.x, 2) + Math.pow(ball.y - this.y, 2)
            );
            if (distance < closestDistance) {
                closestDistance = distance;
                closestBall = ball;
            }
        });

        this.targetBall = closestBall;

        if (this.isEating) {
            this.eatTimer--;
            if (this.eatTimer <= 0) {
                this.isEating = false;
                this.hunger = Math.max(0, this.hunger - 20);
            }
        } else if (this.targetBall && closestDistance < 100) {
            // Move towards the target ball
            const dx = this.targetBall.x - this.x;
            const dy = this.targetBall.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                this.velocityX = (dx / distance) * this.speed;
                this.velocityY = (dy / distance) * this.speed;
                this.direction = dx > 0 ? 1 : -1;
            }

            // Check if close enough to eat
            if (distance < this.targetBall.radius + 30) {
                this.eatBall(this.targetBall, balls);
            }
        } else {
            // Random movement when no balls nearby
            this.velocityX += (Math.random() - 0.5) * 0.5;
            this.velocityY += (Math.random() - 0.5) * 0.5;
            
            // Apply friction
            this.velocityX *= 0.95;
            this.velocityY *= 0.95;
        }

        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Keep dog within canvas bounds
        this.x = Math.max(this.width/2, Math.min(canvas.width - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(canvas.height - this.height/2, this.y));

        // Update animation
        this.animationFrame += this.animationSpeed;
        if (this.animationFrame >= 4) this.animationFrame = 0;

        // Increase hunger over time
        this.hunger = Math.min(this.maxHunger, this.hunger + 0.1);
    }

    eatBall(ball, balls) {
        this.isEating = true;
        this.eatTimer = 30; // frames
        this.hunger = Math.max(0, this.hunger - 15);
        
        // Remove ball from array
        const index = balls.indexOf(ball);
        if (index > -1) {
            balls.splice(index, 1);
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        if (this.direction === -1) {
            ctx.scale(-1, 1);
        }

        // Draw dog body
        this.drawDogBody();
        
        // Draw tail wagging
        this.drawTail();
        
        // Draw eating effect
        if (this.isEating) {
            this.drawEatingEffect();
        }

        ctx.restore();

        // Draw hunger bar
        this.drawHungerBar();
    }

    drawDogBody() {
        const frame = Math.floor(this.animationFrame);
        
        // Body
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-25, -10, 50, 20);
        
        // Head
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(-35, -15, 20, 20);
        
        // Snout
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(-40, -10, 10, 8);
        
        // Eyes
        ctx.fillStyle = 'black';
        ctx.fillRect(-32, -12, 3, 3);
        ctx.fillRect(-28, -12, 3, 3);
        
        // Nose
        ctx.fillStyle = 'black';
        ctx.fillRect(-38, -8, 4, 3);
        
        // Ears
        ctx.fillStyle = '#654321';
        ctx.fillRect(-30, -18, 8, 6);
        ctx.fillRect(-22, -18, 8, 6);
        
        // Legs (animated)
        ctx.fillStyle = '#8B4513';
        const legOffset = Math.sin(this.animationFrame * 2) * 2;
        ctx.fillRect(-20, 10, 4, 8 + legOffset);
        ctx.fillRect(-10, 10, 4, 8 - legOffset);
        ctx.fillRect(5, 10, 4, 8 + legOffset);
        ctx.fillRect(15, 10, 4, 8 - legOffset);
    }

    drawTail() {
        ctx.save();
        ctx.translate(25, 0);
        
        const tailWag = Math.sin(this.animationFrame * 3) * 0.3;
        ctx.rotate(tailWag);
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, -3, 15, 6);
        
        ctx.restore();
    }

    drawEatingEffect() {
        // Draw "NOM NOM" text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('NOM!', 0, -30);
        
        // Draw eating particles
        for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 * i) / 5;
            const x = Math.cos(angle) * 20;
            const y = Math.sin(angle) * 20;
            
            ctx.fillStyle = `rgba(255, 255, 0, ${0.8 - i * 0.1})`;
            ctx.fillRect(x - 2, y - 2, 4, 4);
        }
    }

    drawHungerBar() {
        const barWidth = 100;
        const barHeight = 8;
        const x = this.x - barWidth/2;
        const y = this.y - 40;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Hunger level
        const hungerPercent = this.hunger / this.maxHunger;
        ctx.fillStyle = hungerPercent > 0.7 ? '#ff4444' : hungerPercent > 0.3 ? '#ffaa44' : '#44ff44';
        ctx.fillRect(x, y, barWidth * hungerPercent, barHeight);
        
        // Border
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, barWidth, barHeight);
    }
}

// Ball class
class Ball {
    constructor(x, y, radius, color, velocityX, velocityY) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.gravity = 0.2;
        this.friction = 0.98;
        this.bounce = 0.8;
    }

    update() {
        // Apply gravity
        this.velocityY += this.gravity;
        
        // Apply friction
        this.velocityX *= this.friction;
        this.velocityY *= this.friction;
        
        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Bounce off walls
        if (this.x - this.radius <= 0 || this.x + this.radius >= canvas.width) {
            this.velocityX *= -this.bounce;
            this.x = this.x - this.radius <= 0 ? this.radius : canvas.width - this.radius;
        }
        
        if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
            this.velocityY *= -this.bounce;
            this.y = this.y - this.radius <= 0 ? this.radius : canvas.height - this.radius;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Create gradient for 3D effect
        const gradient = ctx.createRadialGradient(
            this.x - this.radius * 0.3, 
            this.y - this.radius * 0.3, 
            0,
            this.x, 
            this.y, 
            this.radius
        );
        
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 0.3));
        
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Add highlight
        ctx.beginPath();
        ctx.arc(
            this.x - this.radius * 0.3, 
            this.y - this.radius * 0.3, 
            this.radius * 0.3, 
            0, 
            Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();
        
        // Add border
        ctx.strokeStyle = this.darkenColor(this.color, 0.5);
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    darkenColor(color, factor) {
        // Simple color darkening function
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }
}

// Colors array
const colors = ['#4CAF50', '#F44336', '#2196F3', '#FF9800', '#9C27B0', '#00BCD4', '#FFC107', '#E91E63'];

// Create balls array and dog
const balls = [];
let dog;

// Function to create a random ball
function createRandomBall() {
    const radius = Math.random() * 20 + 15; // Random radius between 15-35
    const x = Math.random() * (canvas.width - radius * 2) + radius;
    const y = Math.random() * (canvas.height - radius * 2) + radius;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const velocityX = (Math.random() - 0.5) * 10;
    const velocityY = (Math.random() - 0.5) * 10;
    
    return new Ball(x, y, radius, color, velocityX, velocityY);
}

// Initialize game
function initGame() {
    // Create initial balls
    for (let i = 0; i < 8; i++) {
        balls.push(createRandomBall());
    }
    
    // Create dog
    dog = new Dog(canvas.width / 2, canvas.height / 2);
}

// Initialize the game
initGame();

// Animation loop
function animate() {
    // Clear canvas with semi-transparent background for trail effect
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw each ball
    balls.forEach(ball => {
        ball.update();
        ball.draw();
    });
    
    // Update and draw dog
    if (dog) {
        dog.update(balls);
        dog.draw();
    }
    
    // Continue animation
    requestAnimationFrame(animate);
}

// Add click event to create new balls
canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const radius = Math.random() * 20 + 15;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const velocityX = (Math.random() - 0.5) * 15;
    const velocityY = (Math.random() - 0.5) * 15;
    
    balls.push(new Ball(x, y, radius, color, velocityX, velocityY));
    
    // Limit number of balls to prevent performance issues
    if (balls.length > 20) {
        balls.shift();
    }
    
    // Make dog more interested in new balls
    if (dog) {
        dog.hunger = Math.min(dog.maxHunger, dog.hunger + 10);
    }
});

// Add keyboard event to clear all balls
document.addEventListener('keydown', (event) => {
    if (event.key === 'c' || event.key === 'C') {
        balls.length = 0;
        if (dog) dog.hunger = 0; // Reset dog hunger when clearing
    } else if (event.key === 'a' || event.key === 'A') {
        // Add 5 random balls
        for (let i = 0; i < 5; i++) {
            balls.push(createRandomBall());
        }
        if (dog) dog.hunger = Math.min(dog.maxHunger, dog.hunger + 20); // Make dog hungry
    } else if (event.key === 'd' || event.key === 'D') {
        // Feed the dog (reduce hunger)
        if (dog) dog.hunger = Math.max(0, dog.hunger - 30);
    }
});

// Start animation
animate();

// Add instructions
const instructions = document.createElement('div');
instructions.innerHTML = `
    <p style="color: white; margin-top: 15px; font-size: 14px; opacity: 0.8;">
        Click to add balls • Press 'C' to clear • Press 'A' to add 5 random balls<br>
        Press 'D' to feed the dog • Watch the dog chase and eat the balls! 🐕
    </p>
`;
document.querySelector('.container').appendChild(instructions);
