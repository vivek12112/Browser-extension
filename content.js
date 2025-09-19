
// File: content.js
// This script is injected into every webpage.
// It listens for messages from the background script and
// injects a progress sidebar into the page's body.
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.message === "showSidebar") {
    console.log("Received message to show sidebar.");
    
    // Check if the sidebar already exists to avoid duplicates
    if (document.getElementById('detox-sidebar')) {
      document.getElementById('detox-sidebar').remove();
    }
    
    // Create the main sidebar container
    const sidebar = document.createElement('div');
    sidebar.id = 'detox-sidebar';
    sidebar.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      width: 250px;
      height: 200px;
      background-color: #1a1a1a;
      color: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      font-family: 'Inter', sans-serif;
      z-index: 99999;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: transform 0.3s ease-in-out;
      transform: translateX(100%);
      animation: slideIn 0.5s forwards;
    `;

    // Add styles for the slide-in animation
    const styleTag = document.createElement('style');
    styleTag.innerHTML = `
      @keyframes slideIn {
        to { transform: translateX(0); }
      }
    `;
    document.head.appendChild(styleTag);

    // Sidebar content
    sidebar.innerHTML = `
      <div style="font-size: 18px; font-weight: bold; text-align: center;">Your Progress Update</div>
      <div style="font-size: 14px;">You've been focused for an hour! Here's a quick look at your usage today:</div>
      <ul style="list-style: none; padding: 0; margin: 0;">
        <li style="display: flex; justify-content: space-between; padding: 4px 0;"><span>YouTube:</span> <span style="font-weight: bold;">3h 10m</span></li>
        <li style="display: flex; justify-content: space-between; padding: 4px 0;"><span>Instagram:</span> <span style="font-weight: bold;">2h 15m</span></li>
      </ul>
      <button id="closeSidebar" style="
        background-color: #3b82f6;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        align-self: center;
        margin-top: auto;
      ">Close</button>
    `;

    document.body.appendChild(sidebar);

    // Add a click listener to the close button
    document.getElementById('closeSidebar').addEventListener('click', () => {
      sidebar.style.animation = 'slideOut 0.5s forwards';
      setTimeout(() => sidebar.remove(), 500);
      
      const slideOutStyleTag = document.createElement('style');
      slideOutStyleTag.innerHTML = `
        @keyframes slideOut {
          from { transform: translateX(0); }
          to { transform: translateX(100%); }
        }
      `;
      document.head.appendChild(slideOutStyleTag);
    });
  }
});