// DOM Elements
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');
const energyFill = document.getElementById('energy-fill');
const wordCountDisplay = document.getElementById('word-count');
const energyConsumptionDisplay = document.getElementById('energy-consumption');

// Constants
const ENERGY_PER_100_WORDS = 0.14; // kWh per 100 words
const MAX_ENERGY_DISPLAY = 0.5; // kWh (for visualization purposes)

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Auto-resize textarea as user types
    userInput.addEventListener('input', autoResizeTextarea);
    
    // Send message on button click
    sendButton.addEventListener('click', handleSendMessage);
    
    // Send message on Enter key (Shift+Enter for new line)
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });
    
    // Update energy usage in real-time
    userInput.addEventListener('input', updateEnergyUsage);
    
    // Initial setup
    updateEnergyUsage();
});

// Auto-resize textarea based on content
function autoResizeTextarea() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
}

// Handle sending a message
function handleSendMessage() {
    const message = userInput.value.trim();
    if (message === '') return;
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Simulate AI response after a short delay
    setTimeout(() => {
        const response = generateAIResponse(message);
        addMessage(response, 'ai');
    }, 1000);
    
    // Clear input and reset height
    userInput.value = '';
    userInput.style.height = 'auto';
    
    // Update energy usage
    updateEnergyUsage();
}

// Add a message to the chat
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    contentDiv.textContent = text;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Calculate and update energy usage
function updateEnergyUsage() {
    const text = userInput.value;
    const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    const energyConsumption = (wordCount / 100) * ENERGY_PER_100_WORDS;
    
    // Update displays
    wordCountDisplay.textContent = wordCount;
    energyConsumptionDisplay.textContent = energyConsumption.toFixed(4);
    
    // Update energy meter (capped at MAX_ENERGY_DISPLAY for visualization)
    const fillPercentage = Math.min((energyConsumption / MAX_ENERGY_DISPLAY) * 100, 100);
    energyFill.style.width = `${fillPercentage}%`;
    
    // Change color based on consumption
    if (fillPercentage > 80) {
        energyFill.style.background = 'linear-gradient(90deg, #ff6b6b, #f94144)';
    } else if (fillPercentage > 50) {
        energyFill.style.background = 'linear-gradient(90deg, #f8961e, #f3722c)';
    } else {
        energyFill.style.background = 'linear-gradient(90deg, #4cc9f0, #4361ee)';
    }
}

// Generate a simple AI response
function generateAIResponse(userMessage) {
    const responses = [
        "I've processed your message and here's what I found.",
        "That's an interesting point! Here's my response.",
        "Thanks for your message! Here's some information for you.",
        "I've analyzed your input. Here are the details you requested.",
        "Great question! Here's what you need to know."
    ];
    
    // Count words in the response for accurate energy calculation
    const wordCount = userMessage.split(/\s+/).length;
    const responseEnergy = ((wordCount / 100) * ENERGY_PER_100_WORDS).toFixed(4);
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    return `${randomResponse} (This response consumed approximately ${responseEnergy} kWh of energy)`;
}

// Add some fun floating elements (bubbles)
function createFloatingElements() {
    const container = document.querySelector('.chat-container');
    const bubble = document.createElement('div');
    bubble.classList.add('bubble');
    
    // Random position and size
    const size = Math.random() * 40 + 10; // 10px to 50px
    const posX = Math.random() * 100; // 0% to 100%
    const duration = Math.random() * 15 + 10; // 10s to 25s
    const delay = Math.random() * 5; // 0s to 5s
    
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${posX}%`;
    bubble.style.animationDuration = `${duration}s`;
    bubble.style.animationDelay = `${delay}s`;
    
    container.appendChild(bubble);
    
    // Remove bubble after animation completes
    setTimeout(() => {
        bubble.remove();
    }, (duration + delay) * 1000);
}

// Add some bubbles periodically
setInterval(createFloatingElements, 2000);

// Add some initial bubbles
for (let i = 0; i < 5; i++) {
    setTimeout(createFloatingElements, i * 1000);
}
