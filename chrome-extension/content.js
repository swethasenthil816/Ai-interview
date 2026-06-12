let iframeContainer = null;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "toggle_ai_assistant") {
    if (iframeContainer) {
      // Toggle visibility
      if (iframeContainer.style.display === "none") {
        iframeContainer.style.display = "flex";
      } else {
        iframeContainer.style.display = "none";
      }
    } else {
      createIframe();
    }
  }
});

function createIframe() {
  iframeContainer = document.createElement('div');
  iframeContainer.id = "ai-assistant-overlay-container";
  
  const header = document.createElement('div');
  header.id = "ai-assistant-overlay-header";
  header.innerHTML = `
    <span>AI Interview Assistant</span>
    <button id="ai-assistant-close-btn">&times;</button>
  `;
  
  const iframe = document.createElement('iframe');
  
  // NOTE: You can change this to your deployed Vercel URL later!
  iframe.src = "http://localhost:5173"; 
  iframe.allow = "microphone; camera";
  iframe.id = "ai-assistant-iframe";

  iframeContainer.appendChild(header);
  iframeContainer.appendChild(iframe);
  document.body.appendChild(iframeContainer);

  // Close button functionality
  document.getElementById('ai-assistant-close-btn').addEventListener('click', () => {
    iframeContainer.style.display = "none";
  });

  // Basic dragging logic
  let isDragging = false;
  let offsetX, offsetY;

  header.addEventListener('mousedown', (e) => {
    isDragging = true;
    offsetX = e.clientX - iframeContainer.getBoundingClientRect().left;
    offsetY = e.clientY - iframeContainer.getBoundingClientRect().top;
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      iframeContainer.style.left = (e.clientX - offsetX) + 'px';
      iframeContainer.style.top = (e.clientY - offsetY) + 'px';
      iframeContainer.style.bottom = 'auto'; // Disable bottom snap so top/left works
      iframeContainer.style.right = 'auto';
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
  });
}
