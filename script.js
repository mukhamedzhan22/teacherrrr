document.addEventListener('DOMContentLoaded', () => {
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const card = document.getElementById('main-card');
    const btnContainer = document.getElementById('btn-container');
    const placeholder = document.getElementById('btn-yes-placeholder');
    const questionText = document.getElementById('question-text');
    const stickerBlock = document.getElementById('sticker-block');
    const successScreen = document.getElementById('success-screen');
    const bgContainer = document.getElementById('emoji-background');

    let currentQuadrant = -1;

    // Align the "Yes" button exactly on top of its placeholder
    function initPosition() {
        const rect = placeholder.getBoundingClientRect();
        btnYes.style.left = `${rect.left + window.scrollX}px`;
        btnYes.style.top = `${rect.top + window.scrollY}px`;
        currentQuadrant = -1;
    }

    setTimeout(initPosition, 100);
    window.addEventListener('resize', initPosition);

    // Runaway function that switches screen corners AND avoids the "No" button area
    function runaway() {
        const btnRect = btnYes.getBoundingClientRect();
        const btnNoRect = btnNo.getBoundingClientRect();

        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const padding = 25;

        // Find the absolute center coordinates of the "No" button on the screen
        const noCenterX = btnNoRect.left + btnNoRect.width / 2;
        const noCenterY = btnNoRect.top + btnNoRect.height / 2;

        if (currentQuadrant === -1) {
            const currentRect = btnYes.getBoundingClientRect();
            const isLeft = currentRect.left < screenWidth / 2;
            const isTop = currentRect.top < screenHeight / 2;
            if (isLeft && isTop) currentQuadrant = 0;
            else if (!isLeft && isTop) currentQuadrant = 1;
            else if (isLeft && !isTop) currentQuadrant = 2;
            else currentQuadrant = 3;
        }

        let targetX, targetY;
        let attempts = 0;
        let distanceToNo = 0;
        let nextQuadrant = currentQuadrant;

        // Loop runs until it finds a point inside a new corner that is FAR away from the "No" button
        do {
            // Pick a different corner than the current one
            const availableQuadrants = [0, 1, 2, 3].filter(q => q !== currentQuadrant);
            nextQuadrant = availableQuadrants[Math.floor(Math.random() * availableQuadrants.length)];

            let minX, maxX, minY, maxY;

            switch (nextQuadrant) {
                case 0: // Top Left
                    minX = padding;
                    maxX = screenWidth / 2 - btnRect.width - padding;
                    minY = padding;
                    maxY = screenHeight / 2 - btnRect.height - padding;
                    break;
                case 1: // Top Right
                    minX = screenWidth / 2 + padding;
                    maxX = screenWidth - btnRect.width - padding;
                    minY = padding;
                    maxY = screenHeight / 2 - btnRect.height - padding;
                    break;
                case 2: // Bottom Left
                    minX = padding;
                    maxX = screenWidth / 2 - btnRect.width - padding;
                    minY = screenHeight / 2 + padding;
                    maxY = screenHeight - btnRect.height - padding;
                    break;
                case 3: // Bottom Right
                    minX = screenWidth / 2 + padding;
                    maxX = screenWidth - btnRect.width - padding;
                    minY = screenHeight / 2 + padding;
                    maxY = screenHeight - btnRect.height - padding;
                    break;
            }

            targetX = Math.random() * (maxX - minX) + minX;
            targetY = Math.random() * (maxY - minY) + minY;

            // Calculate the distance from the new "Yes" center to the "No" center
            const yesCenterX = targetX + btnRect.width / 2;
            const yesCenterY = targetY + btnRect.height / 2;
            const dx = yesCenterX - noCenterX;
            const dy = yesCenterY - noCenterY;
            distanceToNo = Math.sqrt(dx * dx + dy * dy);

            attempts++;
            // 200px safeguard radius to ensure it never overlaps with the "No" button
        } while (distanceToNo < 200 && attempts < 50);

        currentQuadrant = nextQuadrant;

        btnYes.style.left = `${targetX}px`;
        btnYes.style.top = `${targetY}px`;
    }

    btnYes.addEventListener('mouseenter', runaway);
    btnYes.addEventListener('touchstart', (e) => {
        e.preventDefault();
        runaway();
    });

    btnNo.addEventListener('click', () => {
        questionText.style.display = 'none';
        btnContainer.style.display = 'none';
        stickerBlock.style.display = 'none';
        btnYes.style.display = 'none';
        successScreen.style.display = 'block';
    });


    // --- FLOATING BACKGROUND EMOJIS ---
    const emojiPool = ['🎈', '✨', '🌸', '🎉', '💖', '🍀', '⭐️', '👑', '🧸', '🌈'];
    const emojisCount = 20;
    const emojiArray = [];

    for (let i = 0; i < emojisCount; i++) {
        const span = document.createElement('span');
        span.className = 'floating-emoji';
        span.textContent = emojiPool[Math.floor(Math.random() * emojiPool.length)];
        bgContainer.appendChild(span);

        const item = {
            element: span,
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            dx: (Math.random() - 0.5) * 2.5,
            dy: (Math.random() - 0.5) * 2.5,
            size: Math.random() * (36 - 22) + 22
        };

        item.element.style.fontSize = `${item.size}px`;
        emojiArray.push(item);
    }

    function updatePhysics() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        emojiArray.forEach(item => {
            item.x += item.dx;
            item.y += item.dy;

            if (item.x < 0 || item.x > width - 40) item.dx *= -1;
            if (item.y < 0 || item.y > height - 40) item.dy *= -1;

            item.element.style.transform = `translate3d(${item.x}px, ${item.y}px, 0)`;
        });

        requestAnimationFrame(updatePhysics);
    }
    requestAnimationFrame(updatePhysics);
});