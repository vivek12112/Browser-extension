
chrome.alarms.create("usageCheck", {
  periodInMinutes: 60
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "usageCheck") {
    // Get the active tab and send a message to its content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { message: "showSidebar" });
      }
    });
  }
});