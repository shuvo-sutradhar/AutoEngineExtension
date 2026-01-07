function v(){const e=window.location.hostname;return e.includes("linkedin.com")?"linkedin":e.includes("facebook.com")||e.includes("fb.com")?"facebook":e.includes("instagram.com")?"instagram":e.includes("twitter.com")||e.includes("x.com")?"x":"generic"}function x(e){const t=v(),n={linkedin:C,facebook:w,instagram:S,x:T,generic:A};return(n[t]||n.generic)(e)}function C(e){const t={platform:"LinkedIn",postContent:"",commentContent:"",authorName:"",existingComments:[]};try{const n=e.closest(".feed-shared-update-v2")||e.closest(".occludable-update")||e.closest("[data-urn]")||e.closest("[data-id]")||document.querySelector(".feed-shared-update-v2");if(n){const s=[".feed-shared-update-v2__description",".feed-shared-text",".break-words",".update-components-text",'[data-test-id="main-feed-activity-card__commentary"]',".feed-shared-inline-show-more-text"];for(const l of s){const u=n.querySelector(l);if(u&&u.innerText.trim()){t.postContent=u.innerText.trim().substring(0,1500);break}}const o=[".update-components-actor__name",".feed-shared-actor__name",".update-components-actor__title",'a[data-tracking-control-name*="actor"]'];for(const l of o){const u=n.querySelector(l);if(u&&u.innerText.trim()){t.authorName=u.innerText.trim().split(`
`)[0].replace(/\s+/g," ");break}}n.querySelectorAll(".comments-comment-item, .comments-comment-entity").forEach((l,u)=>{if(u<3){const m=l.querySelector(".comments-comment-item__main-content, .comments-comment-entity__content");m&&t.existingComments.push(m.innerText.trim().substring(0,200))}})}const a=e.closest(".comments-comment-item")||e.closest(".comments-reply-item");if(a){const s=a.querySelector(".comments-comment-item__main-content");s&&(t.commentContent=s.innerText.trim().substring(0,500));const o=a.querySelector(".comments-post-meta__name-text, .comments-comment-meta__description");o&&(t.replyingTo=o.innerText.trim().split(`
`)[0])}}catch(n){console.warn("AutoEngine: Error extracting LinkedIn context",n)}return t}function w(e){const t={platform:"Facebook",postContent:"",commentContent:"",authorName:""};try{const n=e.closest('[data-pagelet*="FeedUnit"]')||e.closest('[role="article"]')||e.closest(".x1yztbdb");if(n){const s=n.querySelector('[data-ad-preview="message"]')||n.querySelector('[dir="auto"]:not([role])');s&&(t.postContent=s.innerText.trim().substring(0,1e3));const o=n.querySelector('h4 a, strong a, [role="link"] span');o&&(t.authorName=o.innerText.trim())}const a=e.closest('[aria-label*="comment"]')||e.closest(".x1n2onr6");if(a){const s=a.querySelector('[dir="auto"]');s&&s!==e&&(t.commentContent=s.innerText.trim().substring(0,500))}}catch(n){console.warn("AutoEngine: Error extracting Facebook context",n)}return t}function S(e){const t={platform:"Instagram",postContent:"",commentContent:"",authorName:""};try{const n=e.closest("article")||e.closest('[role="dialog"]');if(n){const s=n.querySelector("h1")||n.querySelector('span[dir="auto"]');s&&(t.postContent=s.innerText.trim().substring(0,1e3));const o=n.querySelector("header a")||n.querySelector('[role="link"] span');o&&(t.authorName=o.innerText.trim())}const a=e.closest('ul[class*="Comment"]');if(a){const s=a.querySelectorAll("li");if(s.length>0){const i=s[s.length-1].querySelector('span[dir="auto"]');i&&(t.commentContent=i.innerText.trim().substring(0,300))}}}catch(n){console.warn("AutoEngine: Error extracting Instagram context",n)}return t}function T(e){const t={platform:"X/Twitter",postContent:"",commentContent:"",authorName:""};try{const n=e.closest("article")||e.closest('[data-testid="tweet"]');if(n){const s=n.querySelector('[data-testid="tweetText"]')||n.querySelector("[lang]");s&&(t.postContent=s.innerText.trim().substring(0,500));const o=n.querySelector('[data-testid="User-Name"] a');o&&(t.authorName=o.innerText.trim())}const a=e.closest('[aria-modal="true"]');if(a){const s=a.querySelector('[data-testid="tweetText"]');s&&(t.commentContent=s.innerText.trim().substring(0,500))}}catch(n){console.warn("AutoEngine: Error extracting X context",n)}return t}function A(e){const t={platform:"Web",postContent:"",commentContent:""};try{const n=e.closest("article, section, .post, .content, main");if(n){const a=n.querySelectorAll("h1, h2, h3"),s=n.querySelectorAll("p");let o="";a.forEach(i=>o+=i.innerText+`
`),s.forEach(i=>o+=i.innerText+`
`),t.postContent=o.trim().substring(0,800)}}catch(n){console.warn("AutoEngine: Error extracting generic context",n)}return t}function q(e){let t=`Platform: ${e.platform}
`;return e.authorName&&(t+=`Post Author: ${e.authorName}
`),e.postContent&&(t+=`
Original Post:
"${e.postContent}"
`),e.existingComments&&e.existingComments.length>0&&(t+=`
Existing comments on this post (for tone reference):
`,e.existingComments.forEach((n,a)=>{t+=`- "${n}"
`})),e.commentContent&&(t+=`
Comment you are replying to:
"${e.commentContent}"
`),e.replyingTo&&(t+=`Replying to: ${e.replyingTo}
`),t}console.log("AutoEngine Content Script Loaded");let p=null,c=null,d=null,r=null;function k(){const e=document.createElement("div");e.className="ae-fab-container",e.style.display="none";const t=document.createElement("button");return t.className="ae-fab-btn",t.innerHTML="✨",t.title="Generate with AutoEngine",t.addEventListener("click",n=>{n.preventDefault(),n.stopPropagation(),L(p)}),e.appendChild(t),document.body.appendChild(e),e}function I(e){d||(d=k());const t=e.getBoundingClientRect(),n=window.scrollX,a=window.scrollY;d.style.left=`${t.right+n-44}px`,d.style.top=`${t.bottom+a-44}px`,d.style.display="block",p=e,c=x(e)}function N(){const e=document.createElement("div");e.className="ae-inline-editor",e.style.display="none",e.innerHTML=`
    <div class="ae-editor-header ae-draggable">
      <span class="ae-editor-title">✨ AutoEngine</span>
      <span class="ae-platform-badge"></span>
      <button class="ae-editor-close">×</button>
    </div>
    <div class="ae-editor-body">
      <div class="ae-context-preview" style="display: none;">
        <div class="ae-context-label">📄 Context Detected</div>
        <div class="ae-context-text"></div>
      </div>
      <div class="ae-field-group">
        <label class="ae-field-label">Tone</label>
        <select class="ae-select ae-tone-select">
          <option value="Professional">Professional</option>
          <option value="Casual">Casual</option>
          <option value="Friendly">Friendly</option>
          <option value="Direct">Direct</option>
          <option value="Confident">Confident</option>
          <option value="Enthusiastic">Enthusiastic</option>
          <option value="Empathetic">Empathetic</option>
        </select>
      </div>
      <div class="ae-field-group">
        <label class="ae-field-label">What to write?</label>
        <textarea class="ae-textarea ae-prompt-input" placeholder="e.g., 'Write a supportive comment' or 'Reply agreeing with them'"></textarea>
      </div>
      <div class="ae-quick-actions">
        <button class="ae-quick-btn" data-action="agree">👍 Agree</button>
        <button class="ae-quick-btn" data-action="congratulate">🎉 Congrats</button>
        <button class="ae-quick-btn" data-action="question">❓ Ask</button>
        <button class="ae-quick-btn" data-action="thanks">🙏 Thanks</button>
      </div>
      <button class="ae-generate-btn">
        <span class="ae-btn-text">Generate</span>
      </button>
      <div class="ae-result-container" style="display: none;">
        <div class="ae-result-area">
          <div class="ae-result-text"></div>
          <div class="ae-result-actions">
            <button class="ae-action-btn secondary ae-regenerate-btn">🔄 Regenerate</button>
            <button class="ae-action-btn secondary ae-copy-btn">📋 Copy</button>
            <button class="ae-action-btn primary ae-insert-btn">✓ Insert</button>
          </div>
        </div>
      </div>
      <div class="ae-error" style="display: none;"></div>
    </div>
  `,e.querySelector(".ae-editor-close").addEventListener("click",y),e.querySelector(".ae-generate-btn").addEventListener("click",f),e.querySelector(".ae-copy-btn").addEventListener("click",P),e.querySelector(".ae-insert-btn").addEventListener("click",_),e.querySelector(".ae-regenerate-btn").addEventListener("click",f),e.querySelectorAll(".ae-quick-btn").forEach(o=>{o.addEventListener("click",()=>{const i=o.dataset.action,l={agree:"Write a comment agreeing with this post",congratulate:"Write a congratulatory comment for this post",question:"Write a thoughtful question about this post",thanks:"Write a thank you comment for sharing this"};e.querySelector(".ae-prompt-input").value=l[i]||"",f()})});const t=e.querySelector(".ae-editor-header");let n=!1,a=0,s=0;return t.addEventListener("mousedown",o=>{o.target.classList.contains("ae-editor-close")||(n=!0,a=o.clientX-e.getBoundingClientRect().left,s=o.clientY-e.getBoundingClientRect().top,t.style.cursor="grabbing",o.preventDefault())}),document.addEventListener("mousemove",o=>{if(!n)return;const i=o.clientX-a,l=o.clientY-s;e.style.left=`${Math.max(0,i)}px`,e.style.top=`${Math.max(0,l+window.scrollY)}px`}),document.addEventListener("mouseup",()=>{n=!1,t.style.cursor="grab"}),e.addEventListener("click",o=>o.stopPropagation()),document.body.appendChild(e),e}function L(e){r||(r=N()),p=e,c=x(e),console.log("AutoEngine: Opening editor for field",e.tagName),console.log("AutoEngine: Extracted context",c);const t=e.getBoundingClientRect(),n=window.scrollX,a=window.scrollY,s=400,o=window.innerHeight-t.bottom;o>s||o>t.top?r.style.top=`${t.bottom+a+8}px`:r.style.top=`${t.top+a-s-8}px`,r.style.left=`${Math.max(10,t.left+n)}px`,r.style.display="block",r.querySelector(".ae-prompt-input").value="",r.querySelector(".ae-result-container").style.display="none",r.querySelector(".ae-result-text").textContent="",r.querySelector(".ae-error").style.display="none";const i=r.querySelector(".ae-platform-badge");i.textContent=(c==null?void 0:c.platform)||"",i.style.display=c!=null&&c.platform?"inline-block":"none";const l=r.querySelector(".ae-context-preview"),u=r.querySelector(".ae-context-text");if(c&&(c.postContent||c.commentContent)){let m="";c.authorName&&(m+=`By: ${c.authorName}
`),c.postContent&&(m+=c.postContent.substring(0,150)+(c.postContent.length>150?"...":"")),c.commentContent&&(m+=`

↳ Comment: "${c.commentContent.substring(0,100)}..."`),u.textContent=m,l.style.display="block"}else l.style.display="none";r.querySelector(".ae-prompt-input").focus(),setTimeout(()=>{document.addEventListener("click",E)},100)}function y(){r&&(r.style.display="none"),document.removeEventListener("click",E)}function E(e){r&&!r.contains(e.target)&&!d.contains(e.target)&&y()}async function f(){let t=r.querySelector(".ae-prompt-input").value.trim();if(!t&&(c!=null&&c.postContent)&&(t="Write a relevant and engaging comment on this post"),!t){r.querySelector(".ae-error").textContent="Please enter what you want to write",r.querySelector(".ae-error").style.display="block";return}const n=r.querySelector(".ae-tone-select").value,a=r.querySelector(".ae-generate-btn"),s=a.querySelector(".ae-btn-text"),o=r.querySelector(".ae-result-container"),i=r.querySelector(".ae-result-text"),l=r.querySelector(".ae-error");a.disabled=!0,s.innerHTML='<span class="ae-loader"></span>',l.style.display="none",o.style.display="none";try{const m=(await chrome.storage.sync.get(["openaiApiKey"])).openaiApiKey;if(!m)throw new Error("Please set your API Key in extension settings (right-click icon → Options)");const g=await R(m,t,n,c);i.textContent=g,o.style.display="block"}catch(u){l.textContent=u.message,l.style.display="block"}finally{a.disabled=!1,s.textContent="Generate"}}async function R(e,t,n,a){var u;let s=`You are a real person writing a genuine social media comment. Your goal is to sound authentically human - like someone who actually read and understood the post, not an AI.

CRITICAL RULES:
1. NEVER start with "Great post!" or generic praise
2. NEVER summarize what the post says back to the author
3. NEVER use phrases like "I completely agree" or "This is so true" as openers
4. NEVER use corporate buzzwords or overly polished language
5. Write like a real professional having a genuine conversation

WHAT MAKES A GREAT COMMENT:
- Pick ONE specific idea from the post and add YOUR perspective on it
- Share a brief personal experience or insight that relates
- Ask a thoughtful question that shows you engaged deeply
- Agree by ADDING value, not just echoing
- Use natural, conversational language with occasional imperfections
- Match the energy and depth of the original post

TONE: ${n}

LENGTH: 1-3 sentences max. Real comments are concise.`,o=t;if(a&&(a.postContent||a.commentContent)){const m=q(a);let g="commenting on a post";a.commentContent&&(g="replying to a comment"),o=`You are ${g} on ${a.platform}.

${m}

Your task: ${t}

Remember: Sound like a real person who genuinely engaged with this content. Reference specific details from the post to show you actually read it. Be authentic, not performative.`;const b={LinkedIn:"Professional but warm. People appreciate insights and experiences. Light use of emojis (1-2 max) is acceptable.",Facebook:"Casual and friendly. Personal stories resonate well. Emojis are welcome.",Instagram:"Brief and punchy. Emojis are common. Keep it light and positive.","X/Twitter":"Sharp and witty. Get to the point fast. Minimal emojis.",Web:"Match the tone of the content you are responding to."};s+=`

PLATFORM STYLE (${a.platform}): ${b[a.platform]||b.Web}`,s+=`

LANGUAGE RULE (VERY IMPORTANT):
- Detect the language of the original post/comment
- ALWAYS respond in the SAME language as the post
- If the post is in English, write in English
- If the post is in Bangla (বাংলা), write in Bangla
- If the post is in German (Deutsch), write in German
- If the post is in Hindi, write in Hindi
- If the post is in Spanish, write in Spanish
- And so on for any other language
- NEVER translate or switch languages - match the original exactly`}const i=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${e}`},body:JSON.stringify({model:"gpt-4o-mini",messages:[{role:"system",content:s},{role:"user",content:o}],temperature:.9,max_tokens:200,presence_penalty:.6,frequency_penalty:.4})});if(!i.ok){const m=await i.json().catch(()=>({}));throw new Error(((u=m.error)==null?void 0:u.message)||"API request failed")}return(await i.json()).choices[0].message.content.trim()}function P(){const e=r.querySelector(".ae-result-text").textContent;navigator.clipboard.writeText(e);const t=r.querySelector(".ae-copy-btn");t.textContent="✓ Copied!",setTimeout(()=>{t.textContent="📋 Copy"},1500)}function _(){const e=r.querySelector(".ae-result-text").textContent;if(!e){console.warn("AutoEngine: No text to insert");return}console.log("AutoEngine: Attempting to insert:",e.substring(0,50)+"..."),console.log("AutoEngine: Target field:",p),p?(p.focus(),setTimeout(()=>{h(p,e),y()},50)):(console.warn("AutoEngine: No currentField saved, trying document.activeElement"),h(document.activeElement,e),y())}function h(e,t){if(!e){console.warn("AutoEngine: No field to insert into"),alert("Could not find the text field. Please click in the comment box and try again.");return}if(console.log("AutoEngine: Inserting into",e.tagName,"class:",e.className),e.tagName==="TEXTAREA"||e.tagName==="INPUT"){const a=e.selectionStart||0,s=e.selectionEnd||0,o=e.value||"";e.value=o.substring(0,a)+t+o.substring(s),e.dispatchEvent(new Event("input",{bubbles:!0})),e.dispatchEvent(new Event("change",{bubbles:!0})),e.selectionStart=e.selectionEnd=a+t.length,e.focus(),console.log("AutoEngine: Inserted into textarea/input successfully");return}if(e.isContentEditable||e.getAttribute("contenteditable")==="true"){e.focus();const a=window.getSelection();if(a.rangeCount===0){const o=document.createRange();o.selectNodeContents(e),o.collapse(!1),a.removeAllRanges(),a.addRange(o)}if(document.execCommand("insertText",!1,t)){console.log("AutoEngine: execCommand insertText succeeded"),e.dispatchEvent(new InputEvent("input",{bubbles:!0,inputType:"insertText",data:t}));return}if(console.log("AutoEngine: execCommand failed, trying Selection API"),a.rangeCount>0){const o=a.getRangeAt(0);o.deleteContents();const i=document.createTextNode(t);o.insertNode(i),o.setStartAfter(i),o.setEndAfter(i),a.removeAllRanges(),a.addRange(o),e.dispatchEvent(new InputEvent("input",{bubbles:!0,inputType:"insertText",data:t})),console.log("AutoEngine: Selection API insert succeeded");return}console.log("AutoEngine: Trying direct text append"),e.textContent=(e.textContent||"")+t,e.dispatchEvent(new InputEvent("input",{bubbles:!0}));return}const n=e.querySelector('[contenteditable="true"]');if(n){console.log("AutoEngine: Found nested contenteditable, retrying"),h(n,t);return}console.warn("AutoEngine: Unknown field type, trying value property"),e.value!==void 0?(e.value=t,e.dispatchEvent(new Event("input",{bubbles:!0}))):(e.textContent=t,e.dispatchEvent(new Event("input",{bubbles:!0})))}function $(e){const t=e.target;t.matches('textarea, input[type="text"], input[type="email"], [contenteditable="true"]')&&I(t)}document.addEventListener("focusin",$);chrome.runtime.onMessage.addListener((e,t,n)=>{e.action==="insertText"&&h(document.activeElement,e.text)});
