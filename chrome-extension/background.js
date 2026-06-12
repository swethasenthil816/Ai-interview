chrome.action.onClicked.addListener((tab) => {
  // Only send the message if we are on Google Meet
  if (tab.url && tab.url.includes("meet.google.com")) {
    chrome.tabs.sendMessage(tab.id, { action: "toggle_ai_assistant" });
  }
});
