document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('vectorCanvas');
    const ctx = canvas.getContext('2d');
    const backgroundImage = document.getElementById('backgroundImage');
    const vectorNameInput = document.getElementById('vectorName');
    const vectorList = document.getElementById('vectorList');
    const drawBtn = document.getElementById('drawBtn');
    const saveBtn = document.getElementById('saveBtn');
    const clearBtn = document.getElementById('clearBtn');
    
    let isFirstClick = true;
    let startX, startY;
    let endX, endY;
    let currentVector = null;
    let vectors = JSON.parse(localStorage.getItem('savedVectors')) || [];
    let isDrawing = false;
    
    // Set canvas size to match the container exactly
    function resizeCanvas() {
        const container = document.querySelector('.drawing-area');
        
        // Get exact pixel dimensions
        const width = Math.floor(container.offsetWidth);
        const height = Math.floor(container.offsetHeight);
        
        // Set display size (CSS)
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        
        // Set internal canvas size (1:1 with display pixels for perfect alignment)
        canvas.width = width;
        canvas.height = height;
        
        // Disable image smoothing for crisp lines
        ctx.imageSmoothingEnabled = false;
        
        // Redraw everything
        redrawVectors();
    }
    
    // Handle image loading and errors
    backgroundImage.onload = function() {
        console.log('Image loaded successfully');
        // Set the canvas size to match the image
        resizeCanvas();
        updateVectorList();
        updateCursorStyle(false);
        
        // Improve rendering quality
        ctx.imageSmoothingEnabled = false;
    };
    
    // If image fails to load, use a grid background
    backgroundImage.onerror = function() {
        console.error('Error loading image');
        resizeCanvas();
        drawGrid();
    };
    
    // Draw a grid as fallback
    function drawGrid() {
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        const gridSize = 20;
        
        // Draw vertical lines
        for (let x = 0; x <= canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Draw horizontal lines
        for (let y = 0; y <= canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
    
    window.addEventListener('resize', resizeCanvas);
    
    // Drawing functions
    function getMousePos(canvas, evt) {
        const rect = canvas.getBoundingClientRect();
        // Get raw mouse position relative to the canvas
        // Apply window's device pixel ratio for precise positioning
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (evt.clientX - rect.left) * scaleX;
        const y = (evt.clientY - rect.top) * scaleY;
        return { x, y };
    }
    
    function handleCanvasClick(e) {
        if (drawBtn.textContent !== 'Drawing...') return;
        
        const mousePos = getMousePos(canvas, e);
        
        if (isFirstClick) {
            // First click - set start point
            isDrawing = true;
            startX = mousePos.x;
            startY = mousePos.y;
            isFirstClick = false;
            
            // Show visual feedback for start point
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            redrawVectors();
            drawVector(startX, startY, startX, startY, 'hsl(0, 100%, 50%)', 1.5, true);
        } else {
            // Second click - set end point and complete the vector
            endX = mousePos.x;
            endY = mousePos.y;
            
            // Only save if the vector has some length
            if (Math.abs(endX - startX) > 2 || Math.abs(endY - startY) > 2) {
                currentVector = {
                    startX,
                    startY,
                    endX,
                    endY,
                    name: vectorNameInput.value || `Vector ${vectors.length + 1}`,
                    color: getRandomColor()
                };
                
                // Add to vectors array
                vectors.push(currentVector);
                saveToLocalStorage();
                updateVectorList();
            }
            
            // Reset for next vector
            isFirstClick = true;
            isDrawing = false;
            
            // Redraw everything
            redrawVectors();
        }
    }
    
    function draw(e) {
        if (!isDrawing || isFirstClick) return;
        
        e.preventDefault();
        
        // Get mouse position and ensure it's within canvas bounds
        const rect = canvas.getBoundingClientRect();
        let mouseX = e.clientX - rect.left;
        let mouseY = e.clientY - rect.top;
        
        // Ensure coordinates are within canvas bounds
        mouseX = Math.max(0, Math.min(mouseX, rect.width));
        mouseY = Math.max(0, Math.min(mouseY, rect.height));
        
        // Clear the canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Redraw all saved vectors
        redrawVectors();
        
        // Draw the preview line from start point to current mouse position
        drawVector(startX, startY, mouseX, mouseY, 'hsl(0, 100%, 50%)', 1.5, true);
    }
    
    function stopDrawing() {
        // Reset drawing mode if needed
        if (isFirstClick) {
            drawBtn.textContent = 'Draw Vector';
            drawBtn.style.backgroundColor = '';
        }
    }
    
    function getRandomColor() {
        // Generate more vibrant colors by limiting to higher saturation and value
        const hue = Math.floor(Math.random() * 360);
        return `hsl(${hue}, 100%, 50%)`;
    }
    
    function drawVector(x1, y1, x2, y2, color, lineWidth = 1, isTemporary = false, name = '') {
        // Save the current context state
        ctx.save();
        
        // Enable crisp lines
        ctx.translate(0.5, 0.5);
        
        // Set line properties for crisp rendering with vibrant colors
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1; // Fixed line width for better crispness
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Draw the line with proper coordinates
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Draw the main line with pixel-snapping
        ctx.beginPath();
        // Snap coordinates to pixel grid for crisp lines
        const snapX1 = Math.round(x1) + 0.5;
        const snapY1 = Math.round(y1) + 0.5;
        const snapX2 = Math.round(x2) + 0.5;
        const snapY2 = Math.round(y2) + 0.5;
        
        ctx.moveTo(snapX1, snapY1);
        ctx.lineTo(snapX2, snapY2);
        ctx.stroke();
        
        // Draw arrow head if not temporary
        if (!isTemporary) {
            const headLength = 15;
            const angle = Math.atan2(y2 - y1, x2 - x1);
            
            // Draw arrow head
            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(
                x2 - headLength * Math.cos(angle - Math.PI / 7),
                y2 - headLength * Math.sin(angle - Math.PI / 7)
            );
            
            ctx.lineTo(
                x2 - headLength * Math.cos(angle + Math.PI / 7),
                y2 - headLength * Math.sin(angle + Math.PI / 7)
            );
            
            ctx.closePath();
            ctx.fill();
            
            // Draw vector name
            if (name) {
                const textX = (x1 + x2) / 2;
                const textY = (y1 + y2) / 2 - 10;
                
                ctx.font = 'bold 10px Arial, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Add a background for better visibility
                const textWidth = ctx.measureText(name).width;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.fillRect(
                    textX - textWidth/2 - 2,
                    textY - 7,
                    textWidth + 4,
                    12
                );
                
                // Draw the text
                ctx.fillStyle = color;
                ctx.fillText(name, textX, textY);
            }
        }
        
        // Restore the context state
        ctx.restore();
    }
    
    function redrawVectors() {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Redraw all saved vectors
        vectors.forEach(vector => {
            drawVector(
                vector.startX,
                vector.startY,
                vector.endX,
                vector.endY,
                vector.color,
                1,
                false,
                vector.name
            );
        });
    }
    
    // Save vector to the list
    function saveVector() {
        // If there's a current vector being drawn, save it first
        if (currentVector) {
            // Update name if changed
            if (vectorNameInput.value.trim() !== '') {
                currentVector.name = vectorNameInput.value.trim();
            }
            
            // Add to vectors array if not already there
            if (!vectors.some(v => 
                v.startX === currentVector.startX && 
                v.startY === currentVector.startY &&
                v.endX === currentVector.endX &&
                v.endY === currentVector.endY
            )) {
                vectors.push(currentVector);
            }
        }
        
        // Save all vectors to localStorage
        saveToLocalStorage();
        
        // Update UI
        updateVectorList();
        redrawVectors();
        
        // Show save confirmation
        showSaveConfirmation('Answer saved successfully!');
        
        // Reset current vector
        currentVector = null;
        vectorNameInput.value = '';
    }
    
    // Show save confirmation message
    function showSaveConfirmation(message) {
        // Remove any existing notification
        const existingNotification = document.querySelector('.save-notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create and show new notification
        const notification = document.createElement('div');
        notification.className = 'save-notification';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.backgroundColor = '#4CAF50';
        notification.style.color = 'white';
        notification.style.padding = '15px 25px';
        notification.style.borderRadius = '4px';
        notification.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
        notification.style.zIndex = '1000';
        notification.style.animation = 'fadeIn 0.3s, fadeOut 0.5s 2.5s';
        notification.style.animationFillMode = 'forwards';
        
        // Add CSS for animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes fadeOut {
                from { opacity: 1; transform: translateY(0); }
                to { opacity: 0; transform: translateY(-20px); visibility: hidden; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // Remove notification after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
            if (style.parentNode) {
                style.remove();
            }
        }, 3000);
    }
    
    // Delete a vector
    function deleteVector(index) {
        vectors.splice(index, 1);
        saveToLocalStorage();
        updateVectorList();
        redrawVectors();
    }
    
    // Update the vector list in the UI
    function updateVectorList() {
        vectorList.innerHTML = '';
        
        vectors.forEach((vector, index) => {
            const li = document.createElement('li');
            li.className = 'vector-item';
            li.innerHTML = `
                <span>${vector.name || 'Unnamed'} (${vector.startX.toFixed(0)}, ${vector.startY.toFixed(0)}) → (${vector.endX.toFixed(0)}, ${vector.endY.toFixed(0)})</span>
                <button class="delete-btn" data-index="${index}">Delete</button>
            `;
            
            // Add click handler to delete button
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteVector(index));
            
            vectorList.appendChild(li);
        });
    }
    
    // Save vectors to localStorage
    function saveToLocalStorage() {
        localStorage.setItem('savedVectors', JSON.stringify(vectors));
    }
    
    // Generate a random color
    function getRandomColor() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }
    
    // Update cursor style based on drawing state
    function updateCursorStyle(isDrawingMode) {
        if (isDrawingMode) {
            canvas.style.cursor = 'crosshair';
        } else {
            canvas.style.cursor = 'default';
        }
    }

    // Load saved snapshots from local storage
    function loadSavedSnapshots() {
        const snapshots = JSON.parse(localStorage.getItem('savedSnapshots') || '[]');
        const snapshotsContainer = document.getElementById('snapshotsContainer');
        snapshotsContainer.innerHTML = ''; // Clear existing snapshots
        
        snapshots.forEach((snapshot, index) => {
            createSnapshotElement(snapshot.dataUrl, snapshot.timestamp, index);
        });
    }
    
    // Create a snapshot element from saved data
    function createSnapshotElement(dataUrl, timestamp, index) {
        const snapshotsContainer = document.getElementById('snapshotsContainer');
        
        // Create container for the snapshot
        const snapshotContainer = document.createElement('div');
        snapshotContainer.style.position = 'relative';
        snapshotContainer.style.width = '300px';
        snapshotContainer.style.marginBottom = '20px';
        snapshotContainer.dataset.index = index;
        
        // Create image element for the snapshot
        const img = document.createElement('img');
        img.src = dataUrl;
        img.style.width = '100%';
        img.style.border = '1px solid #ddd';
        img.style.borderRadius = '4px';
        img.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
        
        // Add timestamp
        const timestampElement = document.createElement('div');
        timestampElement.textContent = `Saved: ${timestamp}`;
        timestampElement.style.fontSize = '12px';
        timestampElement.style.color = '#666';
        timestampElement.style.marginTop = '5px';
        
        // Add delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.style.position = 'absolute';
        deleteBtn.style.top = '10px';
        deleteBtn.style.right = '10px';
        deleteBtn.style.background = 'rgba(255, 0, 0, 0.7)';
        deleteBtn.style.color = 'white';
        deleteBtn.style.border = 'none';
        deleteBtn.style.borderRadius = '4px';
        deleteBtn.style.padding = '4px 8px';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.style.fontSize = '12px';
        deleteBtn.onclick = function() {
            deleteSnapshot(index);
        };
        
        // Add elements to the container
        snapshotContainer.appendChild(img);
        snapshotContainer.appendChild(deleteBtn);
        snapshotContainer.appendChild(timestampElement);
        
        // Add the snapshot to the page
        snapshotsContainer.insertBefore(snapshotContainer, snapshotsContainer.firstChild);
    }
    
    // Delete a snapshot
    function deleteSnapshot(index) {
        const snapshots = JSON.parse(localStorage.getItem('savedSnapshots') || '[]');
        if (index >= 0 && index < snapshots.length) {
            snapshots.splice(index, 1);
            localStorage.setItem('savedSnapshots', JSON.stringify(snapshots));
            loadSavedSnapshots(); // Refresh the display
        }
    }
    
    // Function to create and save a snapshot
    function createSnapshot() {
        // Create a temporary canvas to draw the background image and vectors
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        // Set the temporary canvas size to match the original
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        
        // Draw the background image
        if (backgroundImage.complete) {
            tempCtx.drawImage(backgroundImage, 0, 0, tempCanvas.width, tempCanvas.height);
        } else {
            // If image fails to load, use a light gray background
            tempCtx.fillStyle = '#f0f0f0';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        // Draw all vectors
        vectors.forEach(vector => {
            drawVectorOnContext(
                tempCtx,
                vector.startX,
                vector.startY,
                vector.endX,
                vector.endY,
                vector.color,
                1.5,
                false,
                vector.name
            );
        });
        
        // Get the image data URL
        const dataUrl = tempCanvas.toDataURL('image/png');
        const timestamp = new Date().toLocaleString();
        
        // Save to local storage
        const snapshots = JSON.parse(localStorage.getItem('savedSnapshots') || '[]');
        snapshots.unshift({ dataUrl, timestamp }); // Add new snapshot to beginning
        
        // Limit to 10 snapshots
        if (snapshots.length > 10) {
            snapshots.pop();
        }
        
        localStorage.setItem('savedSnapshots', JSON.stringify(snapshots));
        
        // Refresh the display
        loadSavedSnapshots();
        
        return dataUrl;
    }
    
    // Function to handle Save All button click
    function handleSaveAllClick() {
        try {
            // First save the current vectors
            saveToLocalStorage();
            
            // Then create and save the snapshot
            createSnapshot();
            
            // Make sure the snapshots container is visible
            const snapshotsSection = document.getElementById('savedSnapshots');
            if (snapshotsSection) {
                snapshotsSection.style.display = 'block';
            }
            
            // Show notification
            const notification = document.getElementById('saveAllNotification');
            if (notification) {
                notification.style.display = 'block';
                notification.style.opacity = '1';
                
                // Hide notification after 3 seconds
                setTimeout(() => {
                    notification.style.opacity = '0';
                    notification.style.transition = 'opacity 1s';
                    
                    // Hide the notification after fade out
                    setTimeout(() => {
                        notification.style.display = 'none';
                    }, 1000);
                }, 2000);
            }
        } catch (error) {
            console.error('Error saving snapshot:', error);
            alert('Error saving snapshot. Please try again.');
        }
    }
    
    // Function to initialize the Save All button
    function initSaveAllButton() {
        const saveAllBtn = document.getElementById('saveAllBtn');
        if (saveAllBtn) {
            // Remove any existing event listeners
            const newSaveBtn = saveAllBtn.cloneNode(true);
            saveAllBtn.parentNode.replaceChild(newSaveBtn, saveAllBtn);
            
            // Add new click event listener
            newSaveBtn.addEventListener('click', handleSaveAllClick);
            console.log('Save All button initialized');
        } else {
            console.error('Save All button not found!');
        }
    }
    
    // Initialize the Save All button when the DOM is fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSaveAllButton);
    } else {
        initSaveAllButton();
    }
    
    // Helper function to draw a vector on any context
    function drawVectorOnContext(ctx, x1, y1, x2, y2, color, lineWidth = 1, isTemporary = false, name = '') {
        // Save the current context state
        const savedFillStyle = ctx.fillStyle;
        const savedStrokeStyle = ctx.strokeStyle;
        const savedLineWidth = ctx.lineWidth;
        const savedFont = ctx.font;
        const savedTextAlign = ctx.textAlign;
        const savedTextBaseline = ctx.textBaseline;
        
        // Set line properties
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Draw the line
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Draw arrow head if it's not a temporary vector
        if (!isTemporary) {
            const headLength = 15;
            const angle = Math.atan2(y2 - y1, x2 - x1);
            
            // Arrow head
            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(
                x2 - headLength * Math.cos(angle - Math.PI / 6),
                y2 - headLength * Math.sin(angle - Math.PI / 6)
            );
            ctx.moveTo(x2, y2);
            ctx.lineTo(
                x2 - headLength * Math.cos(angle + Math.PI / 6),
                y2 - headLength * Math.sin(angle + Math.PI / 6)
            );
            ctx.stroke();
            
            // Add vector name
            if (name) {
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;
                // Add a background for better readability
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                const textWidth = ctx.measureText(name).width;
                const padding = 4;
                ctx.fillRect(
                    midX - textWidth / 2 - padding,
                    midY - 18 - padding,
                    textWidth + padding * 2,
                    16 + padding * 2
                );
                // Draw the text
                ctx.fillStyle = color;
                ctx.fillText(name, midX, midY);
            }
        }
        
        // Restore the context state
        ctx.fillStyle = savedFillStyle;
        ctx.strokeStyle = savedStrokeStyle;
        ctx.lineWidth = savedLineWidth;
        ctx.font = savedFont;
        ctx.textAlign = savedTextAlign;
        ctx.textBaseline = savedTextBaseline;
    }

    // Load saved snapshots when the page loads
    loadSavedSnapshots();
    
    // Add mouse event listeners for click-to-draw
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // Touch support for mobile devices
    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        const touch = e.changedTouches[0];
        const mouseEvent = new MouseEvent('click', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        canvas.dispatchEvent(mouseEvent);
    }, { passive: false });
    
    // Prevent default touch behavior
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        canvas.dispatchEvent(mouseEvent);
    }, { passive: false });
    
    // Prevent default drag behavior
    canvas.addEventListener('dragstart', (e) => e.preventDefault());
    canvas.addEventListener('drop', (e) => e.preventDefault());
    
    // Event listeners for buttons
    drawBtn.addEventListener('click', () => {
        if (drawBtn.textContent === 'Drawing...') {
            drawBtn.textContent = 'Draw Vector';
            updateCursorStyle(false);
            drawBtn.style.backgroundColor = '';
        } else {
            drawBtn.textContent = 'Drawing...';
            updateCursorStyle(true);
            drawBtn.style.backgroundColor = '#ff9800';
        }
    });
    
    saveBtn.addEventListener('click', () => {
        // If there are no vectors but there is a current vector being drawn, save it
        if ((!vectors || vectors.length === 0) && currentVector) {
            saveVector();
        } 
        // If there are vectors, save them
        else if (vectors && vectors.length > 0) {
            saveVector();
        }
        // If there's nothing to save, show a message
        else {
            showSaveConfirmation('Nothing to save');
        }
    });
    
    clearBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all vectors?')) {
            vectors = [];
            saveToLocalStorage();
            updateVectorList();
            redrawVectors();
        }
    });
    
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // Prevent context menu on right-click
    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
    
    // Load saved vectors on page load
    updateVectorList();
    
    // Initial redraw
    redrawVectors();
});
