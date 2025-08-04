document.addEventListener('DOMContentLoaded', function() {
    const saveBtn = document.getElementById('saveBtn');
    const quizForm = document.getElementById('quizForm');
    const messageDiv = document.getElementById('message');
    
    // Check if there's a saved answer in localStorage
    const savedAnswer = localStorage.getItem('quizAnswer');
    if (savedAnswer) {
        document.querySelector(`input[value="${savedAnswer}"]`).checked = true;
    }
    
    saveBtn.addEventListener('click', function() {
        const selectedOption = document.querySelector('input[name="answer"]:checked');
        
        if (!selectedOption) {
            showMessage('Please select an answer', 'error');
            return;
        }
        
        // Save the answer to localStorage
        localStorage.setItem('quizAnswer', selectedOption.value);
        showMessage('Answer saved successfully!', 'success');
    });
    
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = 'message';
        messageDiv.classList.add(type);
        
        // Hide message after 3 seconds
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            setTimeout(() => {
                messageDiv.className = 'message';
                messageDiv.style.opacity = '1';
            }, 500);
        }, 3000);
    }
});
