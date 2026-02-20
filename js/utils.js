/**
 * Utility to split text into chars/words/lines for animation.
 * Replaces GSAP SplitText for basic needs.
 */
function splitTextIntoChars(selector) {
    const elements = document.querySelectorAll(selector);
    
    elements.forEach(element => {
        // Simple splitting logic:
        // 1. Get text content
        // 2. Wrap each character in a span with class 'char-inner'
        // 3. Wrap words to keep them together (optional but good for spacing)
        
        const text = element.innerText;
        const words = text.split(' ');
        
        element.innerHTML = '';
        
        words.forEach((word, wordIndex) => {
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.whiteSpace = 'nowrap';
            wordSpan.innerHTML = word.split('').map(char => {
                return `<span class="char-wrapper"><span class="char-inner">${char}</span></span>`;
            }).join('');
            
            element.appendChild(wordSpan);
            
            // Add space unless it's the last word
            if (wordIndex < words.length - 1) {
                const space = document.createElement('span');
                space.innerHTML = '&nbsp;';
                element.appendChild(space);
            }
        });
        
        // Mark as split
        element.classList.add('is-split');
    });
}
