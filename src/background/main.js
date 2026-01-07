// Background Service Worker
console.log('AutoEngine Background Script Loaded');

chrome.runtime.onInstalled.addListener(() => {
  console.log('AutoEngine Extension Installed');
});
