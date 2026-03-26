// Firebase configuration - REPLACE WITH YOUR CONFIG
const firebaseConfig = {
    // Get this from Firebase Console → Project Settings → Your apps → SDK setup
    apiKey: "AIzaSyBF18O885eEwbsvKthEu_JZr39uOQCeI0o",
             authDomain: "chat-c2656.firebaseapp.com",
             projectId: "chat-c2656",
            storageBucket: "chat-c2656.firebasestorage.app",
            messagingSenderId: "516678606291",
             appId: "1:516678606291:web:fb8d2a895492bcca2e6326"
};

// Initialize Firebase
const app = firebaseExports.initializeApp(firebaseConfig);
const db = firebaseExports.getFirestore(app);

// DOM Elements
const DOM = {
    userSelection: document.getElementById('user-selection'),
    chatInterface: document.getElementById('chat-interface'),
    currentUserEl: document.getElementById('current-user'),
    messagesEl: document.getElementById('messages'),
    messageInput: document.getElementById('message-input'),
    sendBtn: document.getElementById('send-btn'),
    connectionStatus: document.getElementById('connection-status'),
    usernameInput: document.getElementById('username')
};

let currentUser = '';
let unsubscribeMessages = null;

// Expose joinAs to global scope for HTML onclick
window.joinAs = function(username) {
    currentUser = username || DOM.usernameInput.value.trim() || 'Anonymous';
    if (!currentUser) {
        alert('Please enter a username!');
        return;
    }
    
    startChat();
};

// Start chat with Firebase real-time listener
function startChat() {
    DOM.userSelection.classList.add('hidden');
    DOM.chatInterface.classList.remove('hidden');
    DOM.currentUserEl.textContent = currentUser;
    
    // Clear welcome message
    DOM.messagesEl.innerHTML = '';
    
    // Real-time messages listener (only last 50 messages)
    const q = firebaseExports.query(
        firebaseExports.collection(db, 'messages'),
        firebaseExports.orderBy('timestamp', 'asc'),
        firebaseExports.limit(50)
    );
    
    unsubscribeMessages = firebaseExports.onSnapshot(q, (snapshot) => {
        DOM.messagesEl.innerHTML = '';
        snapshot.forEach((doc) => {
            const data = doc.data();
            addMessage(data);
        });
        scrollToBottom();
    }, (error) => {
        console.error('Firebase Error:', error);
        DOM.connectionStatus.textContent = '❌ Connection Error';
        DOM.connectionStatus.className = 'status disconnected';
    });
    
    DOM.messageInput.focus();
    DOM.connectionStatus.textContent = '🟢 Connected to Firebase';
    DOM.connectionStatus.className = 'status connected';
}

// Add message to UI
function addMessage(data) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${data.user.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    
    const time = data.timestamp 
        ? new Date(data.timestamp.toDate()).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
        : 'Pending...';
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-avatar">${data.user.charAt(0).toUpperCase()}</div>
            <div>
                <div class="message-bubble">${escapeHtml(data.message)}</div>
                <div class="message-time">${time}</div>
            </div>
        </div>
    `;
    
    DOM.messagesEl.appendChild(messageDiv);
}

// Send message to Firebase
async function sendMessage() {
    const message = DOM.messageInput.value.trim();
    if (!message || !currentUser) return;
    
    DOM.sendBtn.disabled = true;
    
    try {
        await firebaseExports.addDoc(firebaseExports.collection(db, 'messages'), {
            user: currentUser,
            message: message,
            timestamp: firebaseExports.serverTimestamp()
        });
        DOM.messageInput.value = '';
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Failed to send message. Check console.');
    } finally {
        DOM.sendBtn.disabled = false;
    }
}

// Scroll to bottom
function scrollToBottom() {
    DOM.messagesEl.scrollTop = DOM.messagesEl.scrollHeight;
}

// Event listeners
DOM.sendBtn.addEventListener('click', sendMessage);

DOM.messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

DOM.usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        window.joinAs();
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (unsubscribeMessages) {
        unsubscribeMessages();
    }
});

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Firebase Setup Instructions (remove after setup)
if (firebaseConfig.apiKey === "YOUR_API_KEY") {
    setTimeout(() => {
        alert(`🚀 QUICK FIREBASE SETUP:

1️⃣ Go to https://console.firebase.google.com
2️⃣ Create new project (or use existing)
3️⃣ Enable Firestore Database (test mode OK)
4️⃣ Project Settings → General → Your apps
5️⃣ Add "Web app" → Copy firebaseConfig
6️⃣ Replace config in script.js
7️⃣ Deploy to GitHub Pages!

Firestore Rules (set in console):
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /messages/{document} {
      allow read, write: if true;
    }
  }
}`);
    }, 500);
}