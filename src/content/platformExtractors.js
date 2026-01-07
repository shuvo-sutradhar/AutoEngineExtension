// Platform-specific context extractors for social media sites

export function detectPlatform() {
  const url = window.location.hostname;
  
  if (url.includes('linkedin.com')) return 'linkedin';
  if (url.includes('facebook.com') || url.includes('fb.com')) return 'facebook';
  if (url.includes('instagram.com')) return 'instagram';
  if (url.includes('twitter.com') || url.includes('x.com')) return 'x';
  
  return 'generic';
}

export function extractContext(targetField) {
  const platform = detectPlatform();
  
  const extractors = {
    linkedin: extractLinkedInContext,
    facebook: extractFacebookContext,
    instagram: extractInstagramContext,
    x: extractXContext,
    generic: extractGenericContext
  };
  
  const extractor = extractors[platform] || extractors.generic;
  return extractor(targetField);
}

// ========== LinkedIn ==========
function extractLinkedInContext(targetField) {
  const context = { platform: 'LinkedIn', postContent: '', commentContent: '', authorName: '', existingComments: [] };
  
  try {
    // Find the closest post container - LinkedIn uses various class patterns
    const postContainer = targetField.closest('.feed-shared-update-v2') 
      || targetField.closest('.occludable-update')
      || targetField.closest('[data-urn]')
      || targetField.closest('[data-id]')
      || document.querySelector('.feed-shared-update-v2');
    
    if (postContainer) {
      // Extract post text - try multiple selectors
      const postTextSelectors = [
        '.feed-shared-update-v2__description',
        '.feed-shared-text',
        '.break-words',
        '.update-components-text',
        '[data-test-id="main-feed-activity-card__commentary"]',
        '.feed-shared-inline-show-more-text'
      ];
      
      for (const selector of postTextSelectors) {
        const postText = postContainer.querySelector(selector);
        if (postText && postText.innerText.trim()) {
          context.postContent = postText.innerText.trim().substring(0, 1500);
          break;
        }
      }
      
      // Extract author name
      const authorSelectors = [
        '.update-components-actor__name',
        '.feed-shared-actor__name',
        '.update-components-actor__title',
        'a[data-tracking-control-name*="actor"]'
      ];
      
      for (const selector of authorSelectors) {
        const authorEl = postContainer.querySelector(selector);
        if (authorEl && authorEl.innerText.trim()) {
          context.authorName = authorEl.innerText.trim().split('\n')[0].replace(/\s+/g, ' ');
          break;
        }
      }
      
      // Extract existing comments to understand the conversation tone
      const commentItems = postContainer.querySelectorAll('.comments-comment-item, .comments-comment-entity');
      commentItems.forEach((item, idx) => {
        if (idx < 3) { // Get first 3 comments for context
          const text = item.querySelector('.comments-comment-item__main-content, .comments-comment-entity__content');
          if (text) {
            context.existingComments.push(text.innerText.trim().substring(0, 200));
          }
        }
      });
    }
    
    // Check if replying to a specific comment
    const commentThread = targetField.closest('.comments-comment-item') 
      || targetField.closest('.comments-reply-item');
    if (commentThread) {
      const commentText = commentThread.querySelector('.comments-comment-item__main-content');
      if (commentText) {
        context.commentContent = commentText.innerText.trim().substring(0, 500);
      }
      
      const commentAuthor = commentThread.querySelector('.comments-post-meta__name-text, .comments-comment-meta__description');
      if (commentAuthor) {
        context.replyingTo = commentAuthor.innerText.trim().split('\n')[0];
      }
    }
  } catch (e) {
    console.warn('AutoEngine: Error extracting LinkedIn context', e);
  }
  
  return context;
}

// ========== Facebook ==========
function extractFacebookContext(targetField) {
  const context = { platform: 'Facebook', postContent: '', commentContent: '', authorName: '' };
  
  try {
    // Find the closest post container
    const postContainer = targetField.closest('[data-pagelet*="FeedUnit"]')
      || targetField.closest('[role="article"]')
      || targetField.closest('.x1yztbdb');
    
    if (postContainer) {
      // Extract post text - Facebook uses various structures
      const postText = postContainer.querySelector('[data-ad-preview="message"]')
        || postContainer.querySelector('[dir="auto"]:not([role])');
      if (postText) {
        context.postContent = postText.innerText.trim().substring(0, 1000);
      }
      
      // Extract author
      const authorEl = postContainer.querySelector('h4 a, strong a, [role="link"] span');
      if (authorEl) {
        context.authorName = authorEl.innerText.trim();
      }
    }
    
    // Check for comment reply context
    const commentContainer = targetField.closest('[aria-label*="comment"]')
      || targetField.closest('.x1n2onr6');
    if (commentContainer) {
      const commentText = commentContainer.querySelector('[dir="auto"]');
      if (commentText && commentText !== targetField) {
        context.commentContent = commentText.innerText.trim().substring(0, 500);
      }
    }
  } catch (e) {
    console.warn('AutoEngine: Error extracting Facebook context', e);
  }
  
  return context;
}

// ========== Instagram ==========
function extractInstagramContext(targetField) {
  const context = { platform: 'Instagram', postContent: '', commentContent: '', authorName: '' };
  
  try {
    // Instagram post modal or feed
    const postContainer = targetField.closest('article')
      || targetField.closest('[role="dialog"]');
    
    if (postContainer) {
      // Caption text
      const captionEl = postContainer.querySelector('h1')
        || postContainer.querySelector('span[dir="auto"]');
      if (captionEl) {
        context.postContent = captionEl.innerText.trim().substring(0, 1000);
      }
      
      // Author
      const authorEl = postContainer.querySelector('header a')
        || postContainer.querySelector('[role="link"] span');
      if (authorEl) {
        context.authorName = authorEl.innerText.trim();
      }
    }
    
    // If in comment section, try to get parent comment
    const commentList = targetField.closest('ul[class*="Comment"]');
    if (commentList) {
      const comments = commentList.querySelectorAll('li');
      if (comments.length > 0) {
        const lastComment = comments[comments.length - 1];
        const text = lastComment.querySelector('span[dir="auto"]');
        if (text) {
          context.commentContent = text.innerText.trim().substring(0, 300);
        }
      }
    }
  } catch (e) {
    console.warn('AutoEngine: Error extracting Instagram context', e);
  }
  
  return context;
}

// ========== X (Twitter) ==========
function extractXContext(targetField) {
  const context = { platform: 'X/Twitter', postContent: '', commentContent: '', authorName: '' };
  
  try {
    // Find tweet container
    const tweetContainer = targetField.closest('article')
      || targetField.closest('[data-testid="tweet"]');
    
    if (tweetContainer) {
      // Tweet text
      const tweetText = tweetContainer.querySelector('[data-testid="tweetText"]')
        || tweetContainer.querySelector('[lang]');
      if (tweetText) {
        context.postContent = tweetText.innerText.trim().substring(0, 500);
      }
      
      // Author
      const authorEl = tweetContainer.querySelector('[data-testid="User-Name"] a');
      if (authorEl) {
        context.authorName = authorEl.innerText.trim();
      }
    }
    
    // If in reply composer, get the tweet being replied to
    const replyModal = targetField.closest('[aria-modal="true"]');
    if (replyModal) {
      const originalTweet = replyModal.querySelector('[data-testid="tweetText"]');
      if (originalTweet) {
        context.commentContent = originalTweet.innerText.trim().substring(0, 500);
      }
    }
  } catch (e) {
    console.warn('AutoEngine: Error extracting X context', e);
  }
  
  return context;
}

// ========== Generic ==========
function extractGenericContext(targetField) {
  const context = { platform: 'Web', postContent: '', commentContent: '' };
  
  try {
    // Try to get nearby text content
    const parent = targetField.closest('article, section, .post, .content, main');
    if (parent) {
      const headings = parent.querySelectorAll('h1, h2, h3');
      const paragraphs = parent.querySelectorAll('p');
      
      let content = '';
      headings.forEach(h => content += h.innerText + '\n');
      paragraphs.forEach(p => content += p.innerText + '\n');
      
      context.postContent = content.trim().substring(0, 800);
    }
  } catch (e) {
    console.warn('AutoEngine: Error extracting generic context', e);
  }
  
  return context;
}

// Format context for AI prompt
export function formatContextForAI(context) {
  let formatted = `Platform: ${context.platform}\n`;
  
  if (context.authorName) {
    formatted += `Post Author: ${context.authorName}\n`;
  }
  
  if (context.postContent) {
    formatted += `\nOriginal Post:\n"${context.postContent}"\n`;
  }
  
  if (context.existingComments && context.existingComments.length > 0) {
    formatted += `\nExisting comments on this post (for tone reference):\n`;
    context.existingComments.forEach((c, i) => {
      formatted += `- "${c}"\n`;
    });
  }
  
  if (context.commentContent) {
    formatted += `\nComment you are replying to:\n"${context.commentContent}"\n`;
  }
  
  if (context.replyingTo) {
    formatted += `Replying to: ${context.replyingTo}\n`;
  }
  
  return formatted;
}
