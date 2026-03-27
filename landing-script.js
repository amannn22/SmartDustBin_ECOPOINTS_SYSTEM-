// Navbar Scroll Effect
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Scroll Reveal Animations using Intersection Observer
const revealElements = document.querySelectorAll('.reveal');

const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const revealOnScroll = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
        if (!entry.isIntersecting) {
            return;
        } else {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
}, revealOptions);

revealElements.forEach(el => {
    revealOnScroll.observe(el);
});

// Smooth Scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80, // Offset for fixed navbar
                behavior: 'smooth'
            });
        }
    });
});

// Typewriter Effect for Hero Headline
const heroHeadline = document.getElementById('hero-headline');

function typeWriterWithHTML(element, speed = 100) {
    if (!element) return;
    
    // Store original HTML and clear element
    const originalHTML = element.innerHTML;
    element.innerHTML = '';
    
    // Create elements
    const textSpan = document.createElement('span');
    element.appendChild(textSpan);
    
    const cursor = document.createElement('span');
    cursor.innerHTML = '|';
    cursor.style.color = 'var(--accent)';
    cursor.style.fontWeight = '300';
    cursor.style.animation = 'blink-caret 0.8s step-end infinite';
    element.appendChild(cursor);

    // Create a temporary div to parse HTML nodes
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = originalHTML;
    
    let nodes = Array.from(tempDiv.childNodes);
    let currentNodeIndex = 0;
    let currentCharIndex = 0;
    
    // Add logic to type through nodes
    function type() {
        if (currentNodeIndex >= nodes.length) {
            // Finished typing all nodes
            setTimeout(() => {
                if(element.contains(cursor)) cursor.remove();
            }, 3000);
            return;
        }

        const currentNode = nodes[currentNodeIndex];

        if (currentNode.nodeType === Node.TEXT_NODE) {
            // Typing text node
            if (currentCharIndex < currentNode.textContent.length) {
                textSpan.appendChild(document.createTextNode(currentNode.textContent.charAt(currentCharIndex)));
                currentCharIndex++;
                setTimeout(type, speed);
            } else {
                // Move to next node
                currentNodeIndex++;
                currentCharIndex = 0;
                setTimeout(type, speed);
            }
        } else if (currentNode.nodeType === Node.ELEMENT_NODE) {
            // For element nodes (like the <span class="highlight">), we append the whole element but empty
            const newElement = currentNode.cloneNode(false); // Clone without children
            textSpan.appendChild(newElement);
            
            // Re-assign inner typing to type inside this new node
            const innerText = currentNode.textContent;
            let innerCharIndex = 0;
            
            function typeInner() {
                if (innerCharIndex < innerText.length) {
                    newElement.appendChild(document.createTextNode(innerText.charAt(innerCharIndex)));
                    innerCharIndex++;
                    setTimeout(typeInner, speed);
                } else {
                    currentNodeIndex++;
                    currentCharIndex = 0;
                    setTimeout(type, speed);
                }
            }
            typeInner();
        }
    }
    
    setTimeout(type, 500); // Initial delay
}

// Start typing medium speed (75ms per character)
typeWriterWithHTML(heroHeadline, 75);
