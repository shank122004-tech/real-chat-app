// ===========================
// ChatSphere — Complete WhatsApp-like App
// ===========================

// ---------- Utilities ----------
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const uid = () => 'id' + Math.random().toString(36).slice(2,9);

// ---------- Local State & Storage ----------
const STORAGE_KEYS = { 
    PROFILE: 'cs_profile', 
    CHATS: 'cs_chats', 
    STATUS: 'cs_status',
    PRIVACY: 'cs_privacy',
    CONTACTS: 'cs_contacts'
};

let profile = { 
    name: 'Your Name', 
    img: 'https://randomuser.me/api/portraits/men/42.jpg',
    status: 'Hey there! I use ChatSphere'
};

let chats = [];    // chats with messages
let statuses = []; // status objects {id, type, url, ts}
let contacts = []; // contact list
let currentChatId = null;
let privacySettings = {
    lastSeen: 'everyone',
    profilePhoto: 'everyone',
    status: 'everyone',
    readReceipts: 'everyone',
    groups: 'everyone'
};

// Load saved data
try{
    const p = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if(p) profile = JSON.parse(p);
    
    const c = localStorage.getItem(STORAGE_KEYS.CHATS);
    if(c) chats = JSON.parse(c);
    
    const s = localStorage.getItem(STORAGE_KEYS.STATUS);
    if(s) statuses = JSON.parse(s);
    
    const pr = localStorage.getItem(STORAGE_KEYS.PRIVACY);
    if(pr) privacySettings = JSON.parse(pr);
    
    const co = localStorage.getItem(STORAGE_KEYS.CONTACTS);
    if(co) contacts = JSON.parse(co);
} catch(e) { 
    console.warn('Error loading data:', e);
}

// ---------- Demo Seed (if no chats) ----------
if(!chats || chats.length === 0){
    const demoNames = [
        {name:'Aarav Mehta', img:'https://randomuser.me/api/portraits/men/32.jpg'},
        {name:'Priya Sharma', img:'https://randomuser.me/api/portraits/women/45.jpg'},
        {name:'Rohan Patel', img:'https://randomuser.me/api/portraits/men/51.jpg'},
        {name:'Sneha Kapoor', img:'https://randomuser.me/api/portraits/women/68.jpg'},
        {name:'Karan Singh', img:'https://randomuser.me/api/portraits/men/71.jpg'}
    ];
    
    chats = demoNames.map((d, i) => ({
        id: uid(), 
        name: d.name, 
        img: d.img,
        type: 'individual',
        messages: [
            {id:uid(), from:'them', text: i%2===0 ? 'Hello!' : 'See you soon', ts:Date.now()-1000*60*60*(i+1)}
        ]
    }));
    
    // Add a demo group
    chats.push({
        id: uid(),
        name: 'Family Group',
        img: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
        type: 'group',
        members: ['Aarav Mehta', 'Priya Sharma', 'Rohan Patel'],
        messages: [
            {id:uid(), from:'Aarav Mehta', text: 'Hey everyone!', ts:Date.now()-1000*60*60*2},
            {id:uid(), from:'Priya Sharma', text: 'Hi Aarav! How are you?', ts:Date.now()-1000*60*60*1.5},
            {id:uid(), from:'Rohan Patel', text: 'Family dinner this weekend?', ts:Date.now()-1000*60*60*1}
        ]
    });
    
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
}

// Initialize contacts if empty
if(!contacts || contacts.length === 0) {
    contacts = [
        {id: uid(), name: 'Aarav Mehta', phone: '+91 98765 43210', img: 'https://randomuser.me/api/portraits/men/32.jpg'},
        {id: uid(), name: 'Priya Sharma', phone: '+91 98765 43211', img: 'https://randomuser.me/api/portraits/women/45.jpg'},
        {id: uid(), name: 'Rohan Patel', phone: '+91 98765 43212', img: 'https://randomuser.me/api/portraits/men/51.jpg'},
        {id: uid(), name: 'Sneha Kapoor', phone: '+91 98765 43213', img: 'https://randomuser.me/api/portraits/women/68.jpg'},
        {id: uid(), name: 'Karan Singh', phone: '+91 98765 43214', img: 'https://randomuser.me/api/portraits/men/71.jpg'},
        {id: uid(), name: 'Anjali Verma', phone: '+91 98765 43215', img: 'https://randomuser.me/api/portraits/women/33.jpg'},
        {id: uid(), name: 'Vikram Joshi', phone: '+91 98765 43216', img: 'https://randomuser.me/api/portraits/men/22.jpg'}
    ];
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
}

// ---------- Elements ----------
const splash = $('#splash');
const app = $('#app');
const navItems = $$('.nav-item');
const pages = $$('.page');
const headerTitle = $('#headerTitle');
const search = $('#search');
const searchWrap = $('#searchWrap');

const chatList = $('#chatList');
const chatWindow = $('#chatWindow');
const chatMessages = $('#chatMessages');
const chatTitle = $('#chatTitle');
const chatAvatar = $('#chatAvatar');
const chatBack = $('#chatBack');
const chatInput = $('#chatInput');
const chatSend = $('#chatSend');

const cameraOverlay = $('#cameraOverlay');
const cameraVideo = $('#cameraVideo');
const shutter = $('#shutter');
const closeCam = $('#closeCam');
const flipCam = $('#flipCam');

const profilePic = $('#profilePic');
const profileName = $('#profileName');
const editNameBtn = $('#editNameBtn');
const changePicBtn = $('#changePicBtn');
const inviteRow = $('#inviteRow');
const inviteDp = $('#inviteDp');

const statusList = $('#statusList');
const addStatusBtn = $('#addStatusBtn');

const callList = $('#callList');

const modal = $('#modal');
const modalImg = $('#modalImg');
const modalClose = $('#modalClose');

// New elements for enhanced features
const emojiBtn = $('#emojiBtn');
const emojiPicker = $('#emojiPicker');
const emojiCategories = $('#emojiCategories');
const emojiGrid = $('#emojiGrid');
const attachmentBtn = $('#attachmentBtn');
const attachmentPicker = $('#attachmentPicker');
const profileViewer = $('#profileViewer');
const viewerProfilePic = $('#viewerProfilePic');
const viewerProfileName = $('#viewerProfileName');
const viewerProfileStatus = $('#viewerProfileStatus');
const closeProfileViewer = $('#closeProfileViewer');

// Group creation elements
const createGroupBtn = $('#createGroupBtn');
const groupModal = $('#groupModal');
const closeGroupModal = $('#closeGroupModal');
const groupNameInput = $('#groupNameInput');
const groupParticipants = $('#groupParticipants');
const cancelGroup = $('#cancelGroup');
const createGroup = $('#createGroup');

// Privacy settings elements
const lastSeenPrivacy = $('#lastSeenPrivacy');
const profilePhotoPrivacy = $('#profilePhotoPrivacy');
const statusPrivacy = $('#statusPrivacy');
const readReceiptsPrivacy = $('#readReceiptsPrivacy');
const groupsPrivacy = $('#groupsPrivacy');
const blockedContactsBtn = $('#blockedContactsBtn');

// ---------- Contact Access Permission ----------
async function requestContactPermission() {
    try {
        // Check if Contacts API is available
        if (!('contacts' in navigator && 'select' in navigator.contacts)) {
            console.warn('Contacts API not supported in this browser');
            showContactPermissionFallback();
            return false;
        }

        // Request permission and get contacts
        const contacts = await navigator.contacts.select(['name', 'email', 'tel', 'icon'], { multiple: true });
        
        if (contacts && contacts.length > 0) {
            await processDeviceContacts(contacts);
            return true;
        } else {
            console.log('No contacts selected or no contacts available');
            return false;
        }
    } catch (error) {
        console.error('Error accessing contacts:', error);
        showContactPermissionFallback();
        return false;
    }
}

// Process and store device contacts
async function processDeviceContacts(deviceContacts) {
    const processedContacts = deviceContacts.map(contact => ({
        id: uid(),
        name: contact.name ? contact.name[0] : 'Unknown Contact',
        email: contact.email ? contact.email[0] : '',
        phone: contact.tel ? contact.tel[0] : '',
        img: contact.icon && contact.icon.length > 0 ? contact.icon[0] : `https://ui-avatars.com/api/?name=${encodeURIComponent(contact.name ? contact.name[0] : 'Unknown')}&background=random&size=100`,
        isDeviceContact: true,
        lastSynced: Date.now()
    }));

    // Merge with existing contacts, avoiding duplicates
    const existingPhones = contacts.map(c => c.phone);
    const newContacts = processedContacts.filter(newContact => 
        !existingPhones.includes(newContact.phone) && newContact.phone
    );

    if (newContacts.length > 0) {
        contacts.push(...newContacts);
        localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
        
        // Auto-create chats for new contacts
        newContacts.forEach(contact => {
            createChatFromContact(contact);
        });
        
        renderChats();
        
        showNotification(`Added ${newContacts.length} new contacts from your device`);
    } else {
        showNotification('No new contacts found on your device');
    }
}

function showContactPermissionFallback() {
    // Show manual contact addition option
    const fallbackModal = document.createElement('div');
    fallbackModal.className = 'modal active';
    fallbackModal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">Contact Access</div>
                <button class="modal-close" id="closeFallbackModal">✕</button>
            </div>
            <div class="modal-body">
                <p style="margin-bottom: 15px; color: var(--muted);">
                    Contact access is not supported in your browser or you denied permission.
                </p>
                <p style="margin-bottom: 20px; color: var(--muted);">
                    You can manually add contacts below.
                </p>
                <div style="display: flex; gap: 10px; flex-direction: column;">
                    <button class="modal-btn primary" id="addManualContact">Add Contact Manually</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(fallbackModal);
    
    document.getElementById('closeFallbackModal').addEventListener('click', () => fallbackModal.remove());
    document.getElementById('addManualContact').addEventListener('click', () => {
        fallbackModal.remove();
        showAddContactModal();
    });
}

function createChatFromContact(contact) {
    // Check if chat already exists for this contact
    const existingChat = chats.find(chat => 
        chat.type === 'individual' && chat.name === contact.name
    );
    
    if (!existingChat) {
        const newChat = {
            id: uid(),
            name: contact.name,
            img: contact.img,
            type: 'individual',
            contactId: contact.id,
            messages: [
                {
                    id: uid(),
                    from: 'system',
                    text: `You started a conversation with ${contact.name}`,
                    ts: Date.now()
                }
            ]
        };
        
        chats.push(newChat);
        localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(notificationStyles);

// ---------- Manual Contact Addition ----------
function showAddContactModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">Add New Contact</div>
                <button class="modal-close" id="closeContactModal">✕</button>
            </div>
            <div class="modal-body">
                <input type="text" class="modal-input" id="contactName" placeholder="Contact Name" required>
                <input type="tel" class="modal-input" id="contactPhone" placeholder="Phone Number">
                <input type="email" class="modal-input" id="contactEmail" placeholder="Email">
                <div style="margin-top:15px">
                    <label style="display:block;margin-bottom:5px;color:var(--muted)">Profile Picture</label>
                    <input type="file" id="contactPhoto" accept="image/*" style="color:white">
                </div>
            </div>
            <div class="modal-footer">
                <button class="modal-btn secondary" id="cancelContact">Cancel</button>
                <button class="modal-btn primary" id="saveContact">Save Contact</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Event handlers
    document.getElementById('closeContactModal').addEventListener('click', () => modal.remove());
    document.getElementById('cancelContact').addEventListener('click', () => modal.remove());
    
    document.getElementById('saveContact').addEventListener('click', () => {
        const name = document.getElementById('contactName').value.trim();
        const phone = document.getElementById('contactPhone').value.trim();
        const email = document.getElementById('contactEmail').value.trim();
        const photoFile = document.getElementById('contactPhoto').files[0];
        
        if (!name) {
            alert('Please enter a contact name');
            return;
        }
        
        let imgUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
        
        if (photoFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imgUrl = e.target.result;
                saveNewContact(name, phone, email, imgUrl);
                modal.remove();
            };
            reader.readAsDataURL(photoFile);
        } else {
            saveNewContact(name, phone, email, imgUrl);
            modal.remove();
        }
    });
}

function saveNewContact(name, phone, email, imgUrl) {
    const newContact = {
        id: uid(),
        name,
        phone,
        email,
        img: imgUrl,
        synced: false
    };
    
    contacts.push(newContact);
    createChatFromContact(newContact);
    
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    
    renderChats();
    
    showNotification(`Added ${name} to contacts`);
    
    // Auto-open the new chat
    setTimeout(() => {
        const newChat = chats.find(chat => chat.contactId === newContact.id);
        if (newChat) {
            openChat(newChat.id);
            document.querySelector('.nav-item[data-target="chats"]').click();
        }
    }, 500);
}

// ---------- Splash -> Show App ----------
setTimeout(() => {
    splash.style.display = 'none';
    app.style.display = 'block';
    renderProfileUI();
    renderChats();
    renderStatuses();
    renderCalls();
    initWhatsAppFeatures();
    loadPrivacySettings();
    
    // Auto-request contact permission on first load
    setTimeout(() => {
        if (contacts.length <= 7) { // Only demo contacts exist
            showContactPermissionPrompt();
        }
    }, 2000);
}, 2600);

function showContactPermissionPrompt() {
    const permissionModal = document.createElement('div');
    permissionModal.className = 'modal active';
    permissionModal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">Connect with Contacts</div>
            </div>
            <div class="modal-body">
                <p style="margin-bottom: 15px; color: var(--muted);">
                    ChatSphere works better with your contacts. Would you like to sync your device contacts?
                </p>
                <p style="margin-bottom: 20px; color: var(--muted); font-size: 14px;">
                    This will create chats for your contacts and help you stay connected.
                </p>
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button class="modal-btn secondary" id="skipContactSync">Not Now</button>
                    <button class="modal-btn primary" id="allowContactSync">Sync Contacts</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(permissionModal);
    
    document.getElementById('skipContactSync').addEventListener('click', () => permissionModal.remove());
    document.getElementById('allowContactSync').addEventListener('click', async () => {
        permissionModal.remove();
        await requestContactPermission();
    });
}

// ---------- Navigation ----------
// Remove contacts from navigation
const contactsNavItem = document.querySelector('.nav-item[data-target="contacts"]');
if (contactsNavItem) {
    contactsNavItem.style.display = 'none';
}

navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        const t = item.dataset.target;
        pages.forEach(p => p.classList.remove('active'));
        $('#page-' + t).classList.add('active');
        headerTitle.textContent = t.charAt(0).toUpperCase() + t.slice(1);
        
        // Show/hide search bar
        if(t === 'chats' || t === 'status') { 
            searchWrap.style.display = 'block'; 
        } else { 
            searchWrap.style.display = 'none'; 
        }
    });
});

// Default navigation
document.querySelector('.nav-item.active').click();

// ---------- Render Functions ----------
function renderProfileUI() {
    profilePic.src = profile.img;
    profileName.textContent = profile.name;
    $('#profileStatus').textContent = profile.status;
    $('#inviteDp').src = profile.img;
}

function saveProfile() { 
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile)); 
    renderProfileUI(); 
}

// Chats
function renderChats(filter = '') {
    chatList.innerHTML = '';
    const list = chats.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));
    
    list.forEach(c => {
        const last = c.messages[c.messages.length - 1];
        const preview = last ? (last.text || (last.media ? '[Media]' : '')) : '';
        const timeText = last ? timeAgo(last.ts) : '';
        
        const el = document.createElement('div');
        el.className = 'chat-item';
        
        let groupIndicator = '';
        if (c.type === 'group') {
            groupIndicator = '<span class="group-indicator">GROUP</span>';
        }
        
        el.innerHTML = `
            <img class="avatar" src="${c.img}" alt="${c.name}" data-chat-id="${c.id}">
            <div class="chat-meta">
                <div class="chat-name">${c.name}${groupIndicator}</div>
                <div class="chat-preview">${preview}</div>
            </div>
            <div class="chat-right">${timeText}</div>
        `;
        
        el.onclick = () => openChat(c.id);
        chatList.appendChild(el);
    });
    
    // Add click handlers for profile pictures in chat list
    $$('.chat-item .avatar').forEach(avatar => {
        avatar.addEventListener('click', (e) => {
            e.stopPropagation();
            const chatId = avatar.dataset.chatId;
            showProfileViewer(chatId);
        });
    });
}

// Statuses
function renderStatuses() {
    statusList.innerHTML = '';
    
    // My status first (if any)
    const myStatuses = statuses.filter(s => s.owner === 'me');
    if(myStatuses.length) {
        const box = document.createElement('div'); 
        box.className = 'status-item';
        box.innerHTML = `<div style="font-weight:700">My Status</div><div style="color:var(--muted)">${myStatuses.length} item(s)</div>`;
        statusList.appendChild(box);
    } else {
        const box = document.createElement('div'); 
        box.className = 'status-item';
        box.innerHTML = `<div style="font-weight:700">No status yet</div><div style="color:var(--muted)">Add one</div>`;
        statusList.appendChild(box);
    }
    
    // Others' statuses
    const otherStatuses = statuses.filter(s => s.owner !== 'me');
    otherStatuses.forEach(s => {
        const row = document.createElement('div'); 
        row.className = 'status-item';
        row.innerHTML = `<img src="${s.thumbnail || s.url}" class="avatar"><div><div style="font-weight:700">${s.ownerName || 'Contact'}</div><div style="color:var(--muted);font-size:13px">${timeAgo(s.ts)}</div></div>`;
        row.onclick = () => openStatusViewer(s);
        statusList.appendChild(row);
    });
}

// Calls
function renderCalls() {
    // Demo calls
    const demo = [
        {id: uid(), name: 'Aarav Mehta', type: 'voice', time: Date.now() - 3600000},
        {id: uid(), name: 'Priya Sharma', type: 'video', time: Date.now() - 7200000}
    ];
    
    callList.innerHTML = '';
    demo.forEach(c => {
        const r = document.createElement('div');
        r.className = 'status-item';
        r.innerHTML = `<div style="font-weight:700">${c.name}</div><div style="color:var(--muted)">${c.type} • ${timeAgo(c.time)}</div>`;
        callList.appendChild(r);
    });
}

// ---------- Helpers ----------
function timeAgo(ts) {
    if(!ts) return '';
    const diff = Date.now() - ts;
    if(diff < 60000) return 'now';
    if(diff < 3600000) return Math.floor(diff/60000) + 'm';
    if(diff < 86400000) return Math.floor(diff/3600000) + 'h';
    return new Date(ts).toLocaleDateString();
}

// ---------- Chat Open/Send ----------
function openChat(chatId) {
    currentChatId = chatId;
    const chat = chats.find(c => c.id === chatId);
    if(!chat) return;
    
    $('#chatAvatar').src = chat.img;
    $('#chatTitle').textContent = chat.name;
    $('#chatWindow').classList.add('active');
    $('#chatWindow').setAttribute('aria-hidden', 'false');
    renderChatMessages(chatId);
    
    // Add click handler for chat header avatar
    chatAvatar.onclick = () => showProfileViewer(chatId);
}

function renderChatMessages(chatId) {
    const chat = chats.find(c => c.id === chatId);
    chatMessages.innerHTML = '';
    
    chat.messages.forEach(m => {
        if(m.media) {
            const mediaContainer = document.createElement('div');
            mediaContainer.className = 'bubble media-message ' + (m.from === 'me' ? 'sent' : 'received');
            mediaContainer.style.alignSelf = m.from === 'me' ? 'flex-end' : 'flex-start';
            mediaContainer.style.maxWidth = '70%';
            
            if(m.mediaType === 'video') {
                const video = document.createElement('video');
                video.src = m.media;
                video.controls = true;
                video.style.width = '100%';
                video.style.borderRadius = '8px';
                video.style.maxHeight = '300px';
                mediaContainer.appendChild(video);
            } else {
                const img = document.createElement('img');
                img.src = m.media;
                img.style.width = '100%';
                img.style.borderRadius = '8px';
                img.style.cursor = 'pointer';
                img.addEventListener('click', () => {
                    modalImg.src = m.media;
                    modal.style.display = 'flex';
                });
                mediaContainer.appendChild(img);
            }
            
            if(m.text) {
                const caption = document.createElement('div');
                caption.className = 'media-caption';
                caption.textContent = m.text;
                caption.style.marginTop = '8px';
                caption.style.padding = '4px 8px';
                mediaContainer.appendChild(caption);
            }
            
            chatMessages.appendChild(mediaContainer);
        } else {
            const d = document.createElement('div');
            d.className = 'bubble ' + (m.from === 'me' ? 'sent' : 'received');
            
            // For group chats, show sender name
            if (chat.type === 'group' && m.from !== 'me') {
                const sender = document.createElement('div');
                sender.className = 'message-sender';
                sender.textContent = m.from;
                d.appendChild(sender);
            }
            
            const text = document.createElement('div');
            text.textContent = m.text || '';
            d.appendChild(text);
            
            chatMessages.appendChild(d);
        }
    });
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatBack.addEventListener('click', () => {
    $('#chatWindow').classList.remove('active');
    $('#chatWindow').setAttribute('aria-hidden', 'true');
    currentChatId = null;
    hideEmojiPicker();
    hideAttachmentPicker();
});

chatSend.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keydown', e => { 
    if(e.key === 'Enter') sendChatMessage(); 
});

function sendChatMessage() {
    const txt = chatInput.value.trim();
    if(!txt || !currentChatId) return;
    
    const chat = chats.find(c => c.id === currentChatId);
    const message = { 
        id: uid(), 
        from: 'me', 
        text: txt, 
        ts: Date.now() 
    };
    
    chat.messages.push(message);
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    chatInput.value = ''; 
    renderChatMessages(currentChatId); 
    renderChats(search.value);
    
    // Simulate a reply
    setTimeout(() => {
        let replyFrom = 'them';
        let replyText = 'Thanks!';
        
        // For group chats, pick a random member
        if (chat.type === 'group') {
            const members = chat.members || ['Aarav Mehta', 'Priya Sharma', 'Rohan Patel'];
            replyFrom = members[Math.floor(Math.random() * members.length)];
            replyText = ['Okay!', 'Sounds good!', 'I agree!', 'Let me check...'][Math.floor(Math.random() * 4)];
        }
        
        chat.messages.push({ 
            id: uid(), 
            from: replyFrom, 
            text: replyText, 
            ts: Date.now() 
        });
        
        localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
        renderChatMessages(currentChatId);
    }, 800);
}

// ---------- Search ----------
search.addEventListener('input', () => renderChats(search.value));

// ---------- Settings Interactions ----------
editNameBtn.addEventListener('click', () => {
    const newName = prompt('Set display name', profile.name);
    if(newName !== null) {
        profile.name = newName.trim() || 'Your Name';
        saveProfile();
    }
});

changePicBtn.addEventListener('click', async () => {
    // File picker
    const f = document.createElement('input'); 
    f.type = 'file'; 
    f.accept = 'image/*';
    f.onchange = e => {
        const file = e.target.files[0];
        if(!file) return;
        const url = URL.createObjectURL(file);
        profile.img = url; 
        saveProfile();
    };
    f.click();
});

inviteRow.addEventListener('click', async () => {
    const text = `Join me on ChatSphere — demo app!`;
    if(navigator.share) {
        try { 
            await navigator.share({ title: 'ChatSphere invite', text }); 
        } catch(e) {}
    } else {
        // Copy fallback
        await navigator.clipboard.writeText('Join ChatSphere demo: ' + text);
        alert('Invite text copied to clipboard');
    }
});

inviteDp.addEventListener('click', () => {
    // Clickable dp preview
    modalImg.src = inviteDp.src;
    modal.style.display = 'flex';
});

// Modal close
modalClose.addEventListener('click', () => modal.style.display = 'none');
modal.addEventListener('click', (e) => { 
    if(e.target === modal) modal.style.display = 'none'; 
});

// ---------- Camera Integration ----------
let stream = null;
let usingFront = false;

closeCam.addEventListener('click', closeCamera);

flipCam.addEventListener('click', async () => {
    usingFront = !usingFront;
    if(stream) stopStream(stream);
    await startCameraStream();
});

async function openCamera() {
    cameraOverlay.style.display = 'flex';
    await startCameraStream();
}

async function startCameraStream() {
    try {
        const constraints = { video: { facingMode: usingFront ? 'user' : 'environment' } };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
        cameraVideo.srcObject = stream;
        await cameraVideo.play();
    } catch(err) {
        alert('Unable to access camera: ' + (err && err.message));
        closeCamera();
    }
}

function stopStream(s) {
    if(!s) return;
    try { 
        s.getTracks().forEach(t => t.stop()); 
    } catch(e) {}
}

function closeCamera() {
    cameraOverlay.style.display = 'none';
    if(stream) { 
        stopStream(stream); 
        stream = null; 
    }
    
    // Restore cam overlay controls markup
    cameraOverlay.innerHTML = `
        <video id="cameraVideo" autoplay playsinline></video>
        <div class="cam-bottom">
            <button id="flipCam" class="btn-icon">🔁</button>
            <button id="shutter" class="btn-icon" style="width:72px;height:72px;border-radius:50%;background:#fff;color:#000;font-size:22px">●</button>
            <button id="closeCam" class="btn-icon">✕</button>
        </div>`;
    
    // Rebind
    document.getElementById('closeCam').addEventListener('click', closeCamera);
    document.getElementById('shutter').addEventListener('click', captureShutter);
    document.getElementById('flipCam').addEventListener('click', async () => {
        usingFront = !usingFront;
        if(stream) stopStream(stream);
        await startCameraStream();
    });
}

shutter.addEventListener('click', captureShutter);

// Capture & preview actions
function captureShutter() {
    if(!stream) return alert('Camera not ready');
    
    const videoEl = cameraVideo;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth; 
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');

    // Show preview with Send / Set as Profile / Cancel
    cameraOverlay.innerHTML = `
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">
            <img src="${dataUrl}" style="max-width:98%;max-height:80%;border-radius:12px;object-fit:cover"/>
        </div>
        <div style="position:absolute;bottom:28px;display:flex;gap:14px;align-items:center;justify-content:center;width:100%">
            <button id="camSend" class="btn-icon" style="background:var(--accent);width:64px;height:44px;border-radius:12px">Send</button>
            <button id="camSet" class="btn-icon" style="background:#fff;color:#000;width:64px;height:44px;border-radius:12px">Set as Profile</button>
            <button id="camRetake" class="btn-icon" style="background:#333;width:64px;height:44px;border-radius:12px">Retake</button>
        </div>
    `;
    
    document.getElementById('camSend').addEventListener('click', () => {
        if(!currentChatId) { 
            alert('Open a chat to send this photo'); 
            closeCamera(); 
            return; 
        }
        
        const chat = chats.find(c => c.id === currentChatId);
        const msg = { 
            id: uid(), 
            from: 'me', 
            media: dataUrl, 
            mediaType: 'image', 
            ts: Date.now() 
        };
        
        chat.messages.push(msg);
        localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
        renderChatMessages(currentChatId);
        closeCamera();
        renderChats(search.value);
    });
    
    document.getElementById('camSet').addEventListener('click', () => {
        profile.img = dataUrl; 
        saveProfile();
        if(currentChatId) renderChatMessages(currentChatId);
        closeCamera();
    });
    
    document.getElementById('camRetake').addEventListener('click', async () => {
        // Restart camera
        cameraOverlay.innerHTML = `
            <video id="cameraVideo" autoplay playsinline></video>
            <div class="cam-bottom">
                <button id="flipCam" class="btn-icon">🔁</button>
                <button id="shutter" class="btn-icon" style="width:72px;height:72px;border-radius:50%;background:#fff;color:#000;font-size:22px">●</button>
                <button id="closeCam" class="btn-icon">✕</button>
            </div>`;
        
        // Rebind
        document.getElementById('closeCam').addEventListener('click', closeCamera);
        document.getElementById('shutter').addEventListener('click', captureShutter);
        document.getElementById('flipCam').addEventListener('click', async () => {
            usingFront = !usingFront;
            if(stream) stopStream(stream);
            await startCameraStream();
        });
        
        await startCameraStream();
    });
}

// ---------- Status Upload ----------
addStatusBtn.addEventListener('click', () => {
    const f = document.createElement('input'); 
    f.type = 'file'; 
    f.accept = 'image/*,video/*';
    f.onchange = e => {
        const file = e.target.files[0];
        if(!file) return;
        const url = URL.createObjectURL(file);
        const type = file.type.startsWith('video') ? 'video' : 'image';
        const s = { 
            id: uid(), 
            type, 
            url, 
            ts: Date.now(), 
            owner: 'me', 
            ownerName: profile.name 
        };
        statuses.push(s);
        localStorage.setItem(STORAGE_KEYS.STATUS, JSON.stringify(statuses));
        renderStatuses();
    };
    f.click();
});

function openStatusViewer(s) {
    // Simple modal for now
    modalImg.src = s.url;
    modal.style.display = 'flex';
}

// ---------- Enhanced WhatsApp Features ----------
function initWhatsAppFeatures() {
    // Emoji picker
    emojiBtn.addEventListener('click', toggleEmojiPicker);
    
    // Attachment picker
    attachmentBtn.addEventListener('click', toggleAttachmentPicker);
    
    // Initialize emoji picker
    initEmojiPicker();
    
    // Initialize attachment picker
    initAttachmentPicker();
}

function toggleEmojiPicker() {
    if (emojiPicker.style.display === 'block') {
        hideEmojiPicker();
    } else {
        hideAttachmentPicker();
        emojiPicker.style.display = 'block';
        emojiPicker.style.animation = 'slideUp 0.3s ease';
    }
}

function hideEmojiPicker() {
    emojiPicker.style.animation = 'slideDown 0.3s ease';
    setTimeout(() => {
        emojiPicker.style.display = 'none';
    }, 300);
}

function toggleAttachmentPicker() {
    if (attachmentPicker.style.display === 'block') {
        hideAttachmentPicker();
    } else {
        hideEmojiPicker();
        attachmentPicker.style.display = 'block';
        attachmentPicker.style.animation = 'slideUp 0.3s ease';
    }
}

function hideAttachmentPicker() {
    attachmentPicker.style.animation = 'slideDown 0.3s ease';
    setTimeout(() => {
        attachmentPicker.style.display = 'none';
    }, 300);
}

function initEmojiPicker() {
    // Simplified emoji categories and grid
    const emojiCategoriesData = [
        { name: 'Smileys', icon: '😀' },
        { name: 'People', icon: '👋' },
        { name: 'Nature', icon: '🐶' },
        { name: 'Food', icon: '🍎' },
        { name: 'Travel', icon: '🚗' },
        { name: 'Objects', icon: '💡' },
        { name: 'Symbols', icon: '❤️' },
        { name: 'Flags', icon: '🏳️' }
    ];
    
    const emojiGridData = [
        '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
        '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
        '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜',
        '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
        '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
        '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠',
        '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨',
        '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥'
    ];
    
    // Render emoji categories
    emojiCategories.innerHTML = '';
    emojiCategoriesData.forEach(category => {
        const button = document.createElement('button');
        button.className = 'emoji-category-btn';
        button.textContent = category.icon;
        button.title = category.name;
        emojiCategories.appendChild(button);
    });
    
    // Render emoji grid
    emojiGrid.innerHTML = '';
    emojiGridData.forEach(emoji => {
        const button = document.createElement('button');
        button.className = 'emoji-btn';
        button.textContent = emoji;
        button.addEventListener('click', () => {
            chatInput.value += emoji;
            chatInput.focus();
        });
        emojiGrid.appendChild(button);
    });
}

function initAttachmentPicker() {
    // Attachment options
    const attachmentOptions = [
        { icon: '📷', label: 'Camera', action: openCamera },
        { icon: '🖼️', label: 'Gallery', action: openGallery },
        { icon: '📁', label: 'Document', action: openDocumentPicker },
        { icon: '📍', label: 'Location', action: shareLocation },
        { icon: '👤', label: 'Contact', action: shareContact }
    ];
    
    attachmentPicker.innerHTML = '';
    attachmentOptions.forEach(option => {
        const button = document.createElement('button');
        button.className = 'attachment-option';
        button.innerHTML = `
            <div class="attachment-icon">${option.icon}</div>
            <div class="attachment-label">${option.label}</div>
        `;
        button.addEventListener('click', option.action);
        attachmentPicker.appendChild(button);
    });
}

function openGallery() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/*';
    input.multiple = true;
    input.onchange = (e) => {
        const files = Array.from(e.target.files);
        files.forEach(file => {
            const url = URL.createObjectURL(file);
            const mediaType = file.type.startsWith('video') ? 'video' : 'image';
            sendMediaMessage(url, mediaType);
        });
        hideAttachmentPicker();
    };
    input.click();
}

function openDocumentPicker() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '*/*';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // For demo purposes, we'll just show a message
            alert(`Document "${file.name}" selected (file upload would be implemented in production)`);
        }
        hideAttachmentPicker();
    };
    input.click();
}

function shareLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const locationUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
                const message = {
                    id: uid(),
                    from: 'me',
                    text: `📍 My Location: ${locationUrl}`,
                    ts: Date.now()
                };
                sendMessage(message);
                hideAttachmentPicker();
            },
            (error) => {
                alert('Unable to get location: ' + error.message);
                hideAttachmentPicker();
            }
        );
    } else {
        alert('Geolocation is not supported by this browser.');
        hideAttachmentPicker();
    }
}

function shareContact() {
    // Show contact selection modal
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">Share Contact</div>
                <button class="modal-close" id="closeContactShare">✕</button>
            </div>
            <div class="modal-body">
                <div class="contact-list">
                    ${contacts.map(contact => `
                        <div class="contact-item" data-contact-id="${contact.id}">
                            <img src="${contact.img}" class="avatar">
                            <div class="contact-info">
                                <div class="contact-name">${contact.name}</div>
                                <div class="contact-phone">${contact.phone}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('closeContactShare').addEventListener('click', () => modal.remove());
    
    modal.querySelectorAll('.contact-item').forEach(item => {
        item.addEventListener('click', () => {
            const contactId = item.dataset.contactId;
            const contact = contacts.find(c => c.id === contactId);
            if (contact) {
                const message = {
                    id: uid(),
                    from: 'me',
                    text: `👤 Contact: ${contact.name}\n📞 ${contact.phone}`,
                    ts: Date.now()
                };
                sendMessage(message);
                modal.remove();
                hideAttachmentPicker();
            }
        });
    });
}

function sendMediaMessage(url, mediaType, caption = '') {
    if (!currentChatId) {
        alert('Please open a chat to send media');
        return;
    }
    
    const chat = chats.find(c => c.id === currentChatId);
    const message = {
        id: uid(),
        from: 'me',
        media: url,
        mediaType: mediaType,
        text: caption,
        ts: Date.now()
    };
    
    chat.messages.push(message);
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    renderChatMessages(currentChatId);
    renderChats(search.value);
}

function sendMessage(message) {
    if (!currentChatId) {
        alert('Please open a chat to send a message');
        return;
    }
    
    const chat = chats.find(c => c.id === currentChatId);
    chat.messages.push(message);
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    renderChatMessages(currentChatId);
    renderChats(search.value);
}

// ---------- Profile Viewer ----------
function showProfileViewer(chatId) {
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;
    
    viewerProfilePic.src = chat.img;
    viewerProfileName.textContent = chat.name;
    
    if (chat.type === 'group') {
        viewerProfileStatus.textContent = `Group • ${chat.members ? chat.members.length : '0'} members`;
    } else {
        viewerProfileStatus.textContent = 'Online';
    }
    
    profileViewer.style.display = 'block';
    profileViewer.style.animation = 'slideUp 0.3s ease';
}

closeProfileViewer.addEventListener('click', () => {
    profileViewer.style.animation = 'slideDown 0.3s ease';
    setTimeout(() => {
        profileViewer.style.display = 'none';
    }, 300);
});

// ---------- Group Creation ----------
createGroupBtn.addEventListener('click', () => {
    groupModal.style.display = 'flex';
    renderGroupParticipants();
});

closeGroupModal.addEventListener('click', () => {
    groupModal.style.display = 'none';
});

cancelGroup.addEventListener('click', () => {
    groupModal.style.display = 'none';
});

createGroup.addEventListener('click', () => {
    const groupName = groupNameInput.value.trim();
    if (!groupName) {
        alert('Please enter a group name');
        return;
    }
    
    const selectedContacts = Array.from(groupParticipants.querySelectorAll('.contact-checkbox:checked'))
        .map(cb => contacts.find(contact => contact.id === cb.dataset.contactId))
        .filter(Boolean);
    
    if (selectedContacts.length === 0) {
        alert('Please select at least one contact for the group');
        return;
    }
    
    const newGroup = {
        id: uid(),
        name: groupName,
        img: `https://ui-avatars.com/api/?name=${encodeURIComponent(groupName)}&background=random`,
        type: 'group',
        members: selectedContacts.map(c => c.name),
        messages: [
            {
                id: uid(),
                from: 'system',
                text: `Group "${groupName}" created. ${selectedContacts.length + 1} members joined.`,
                ts: Date.now()
            }
        ]
    };
    
    chats.push(newGroup);
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    groupModal.style.display = 'none';
    renderChats();
    
    // Auto-open the new group chat
    setTimeout(() => {
        openChat(newGroup.id);
        document.querySelector('.nav-item[data-target="chats"]').click();
    }, 500);
});

function renderGroupParticipants() {
    groupParticipants.innerHTML = '';
    
    contacts.forEach(contact => {
        const contactItem = document.createElement('div');
        contactItem.className = 'contact-item';
        contactItem.innerHTML = `
            <img src="${contact.img}" class="avatar">
            <div class="contact-info">
                <div class="contact-name">${contact.name}</div>
                <div class="contact-phone">${contact.phone}</div>
            </div>
            <input type="checkbox" class="contact-checkbox" data-contact-id="${contact.id}">
        `;
        groupParticipants.appendChild(contactItem);
    });
}

// ---------- Enhanced Privacy Settings ----------
function loadPrivacySettings() {
    // Set current privacy settings in the UI
    lastSeenPrivacy.value = privacySettings.lastSeen;
    profilePhotoPrivacy.value = privacySettings.profilePhoto;
    statusPrivacy.value = privacySettings.status;
    readReceiptsPrivacy.value = privacySettings.readReceipts;
    groupsPrivacy.value = privacySettings.groups;
    
    // Add event listeners for privacy settings
    lastSeenPrivacy.addEventListener('change', (e) => {
        privacySettings.lastSeen = e.target.value;
        savePrivacySettings();
    });
    
    profilePhotoPrivacy.addEventListener('change', (e) => {
        privacySettings.profilePhoto = e.target.value;
        savePrivacySettings();
    });
    
    statusPrivacy.addEventListener('change', (e) => {
        privacySettings.status = e.target.value;
        savePrivacySettings();
    });
    
    readReceiptsPrivacy.addEventListener('change', (e) => {
        privacySettings.readReceipts = e.target.value;
        savePrivacySettings();
    });
    
    groupsPrivacy.addEventListener('change', (e) => {
        privacySettings.groups = e.target.value;
        savePrivacySettings();
    });
    
    blockedContactsBtn.addEventListener('click', showBlockedContacts);
}

function savePrivacySettings() {
    localStorage.setItem(STORAGE_KEYS.PRIVACY, JSON.stringify(privacySettings));
    showNotification('Privacy settings updated');
}

function showBlockedContacts() {
    const blockedContacts = contacts.filter(contact => contact.blocked);
    
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">Blocked Contacts</div>
                <button class="modal-close" id="closeBlockedModal">✕</button>
            </div>
            <div class="modal-body">
                ${blockedContacts.length === 0 ? 
                    '<p style="text-align:center;color:var(--muted);padding:20px;">No blocked contacts</p>' : 
                    blockedContacts.map(contact => `
                        <div class="contact-item">
                            <img src="${contact.img}" class="avatar">
                            <div class="contact-info">
                                <div class="contact-name">${contact.name}</div>
                                <div class="contact-phone">${contact.phone}</div>
                            </div>
                            <button class="unblock-btn" data-contact-id="${contact.id}">Unblock</button>
                        </div>
                    `).join('')
                }
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('closeBlockedModal').addEventListener('click', () => modal.remove());
    
    modal.querySelectorAll('.unblock-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const contactId = btn.dataset.contactId;
            const contact = contacts.find(c => c.id === contactId);
            if (contact) {
                contact.blocked = false;
                localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
                modal.remove();
                showBlockedContacts(); // Refresh the list
                showNotification(`Unblocked ${contact.name}`);
            }
        });
    });
}

// ---------- Enhanced CSS ----------
const enhancedStyles = document.createElement('style');
enhancedStyles.textContent = `
    /* Enhanced Privacy Settings */
    .privacy-section {
        background: var(--card-bg);
        border-radius: 12px;
        margin: 15px 0;
        overflow: hidden;
    }
    
    .privacy-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-bottom: 1px solid var(--border);
    }
    
    .privacy-item:last-child {
        border-bottom: none;
    }
    
    .privacy-label {
        flex: 1;
    }
    
    .privacy-title {
        font-weight: 600;
        margin-bottom: 4px;
        color: var(--text);
    }
    
    .privacy-description {
        font-size: 13px;
        color: var(--muted);
    }
    
    .privacy-select {
        background: var(--bg);
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 8px 12px;
        color: var(--text);
        min-width: 120px;
    }
    
    .blocked-contacts-btn {
        background: transparent;
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 12px 16px;
        color: var(--text);
        width: 100%;
        text-align: left;
        margin-top: 10px;
    }
    
    .blocked-contacts-btn:hover {
        background: var(--hover);
    }
    
    /* Enhanced Profile Viewer */
    .profile-viewer {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        background: var(--card-bg);
        border-radius: 20px 20px 0 0;
        padding: 20px;
        z-index: 1000;
        display: none;
    }
    
    .profile-header {
        text-align: center;
        margin-bottom: 20px;
    }
    
    .profile-avatar {
        width: 100px;
        height: 100px;
        border-radius: 50%;
        margin: 0 auto 15px;
        border: 3px solid var(--accent);
    }
    
    .profile-name {
        font-size: 20px;
        font-weight: 600;
        margin-bottom: 5px;
    }
    
    .profile-status {
        color: var(--muted);
        font-size: 14px;
    }
    
    .profile-actions {
        display: flex;
        gap: 10px;
        margin-top: 20px;
    }
    
    .profile-action-btn {
        flex: 1;
        background: var(--bg);
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 12px;
        color: var(--text);
        text-align: center;
    }
    
    .profile-action-btn.primary {
        background: var(--accent);
        color: white;
        border: none;
    }
    
    /* Enhanced Group Creation */
    .group-participants {
        max-height: 300px;
        overflow-y: auto;
        margin: 15px 0;
    }
    
    .contact-checkbox {
        margin-left: auto;
    }
    
    /* Enhanced Media Messages */
    .media-message {
        position: relative;
    }
    
    .media-caption {
        background: rgba(0,0,0,0.7);
        color: white;
        border-radius: 4px;
        font-size: 14px;
    }
    
    /* Enhanced Notifications */
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease;
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    /* Group Indicators */
    .group-indicator {
        background: var(--accent);
        color: white;
        font-size: 10px;
        padding: 2px 6px;
        border-radius: 4px;
        margin-left: 8px;
    }
    
    /* Message Sender Name */
    .message-sender {
        font-weight: 600;
        font-size: 12px;
        margin-bottom: 4px;
        color: var(--accent);
    }
    
    /* Enhanced Attachment Picker */
    .attachment-options {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
        padding: 20px;
    }
    
    .attachment-option {
        background: var(--card-bg);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 15px;
        text-align: center;
        transition: all 0.2s ease;
    }
    
    .attachment-option:hover {
        background: var(--hover);
        transform: translateY(-2px);
    }
    
    .attachment-icon {
        font-size: 24px;
        margin-bottom: 8px;
    }
    
    .attachment-label {
        font-size: 12px;
        color: var(--text);
    }
    
    /* Enhanced Emoji Picker */
    .emoji-categories {
        display: flex;
        border-bottom: 1px solid var(--border);
        padding: 10px;
        gap: 5px;
    }
    
    .emoji-category-btn {
        background: transparent;
        border: none;
        padding: 8px;
        border-radius: 6px;
        font-size: 18px;
        cursor: pointer;
    }
    
    .emoji-category-btn:hover {
        background: var(--hover);
    }
    
    .emoji-grid {
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        gap: 5px;
        padding: 15px;
        max-height: 200px;
        overflow-y: auto;
    }
    
    .emoji-btn {
        background: transparent;
        border: none;
        padding: 8px;
        border-radius: 6px;
        font-size: 18px;
        cursor: pointer;
        transition: background 0.2s ease;
    }
    
    .emoji-btn:hover {
        background: var(--hover);
    }
    
    /* Premium Settings Look */
    .settings-section {
        background: var(--card-bg);
        border-radius: 16px;
        margin: 20px 0;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    
    .settings-header {
        padding: 20px;
        border-bottom: 1px solid var(--border);
        background: linear-gradient(135deg, var(--accent) 0%, #667eea 100%);
        color: white;
    }
    
    .settings-title {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 5px;
    }
    
    .settings-subtitle {
        font-size: 14px;
        opacity: 0.9;
    }
    
    .settings-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 20px;
        border-bottom: 1px solid var(--border);
        transition: background 0.2s ease;
    }
    
    .settings-item:last-child {
        border-bottom: none;
    }
    
    .settings-item:hover {
        background: var(--hover);
    }
    
    .settings-label {
        flex: 1;
    }
    
    .settings-name {
        font-weight: 600;
        margin-bottom: 4px;
        color: var(--text);
    }
    
    .settings-desc {
        font-size: 13px;
        color: var(--muted);
    }
    
    .settings-toggle {
        position: relative;
        width: 44px;
        height: 24px;
        background: var(--border);
        border-radius: 12px;
        transition: all 0.3s ease;
    }
    
    .settings-toggle.active {
        background: var(--accent);
    }
    
    .settings-toggle::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 2px;
        width: 20px;
        height: 20px;
        background: white;
        border-radius: 50%;
        transition: all 0.3s ease;
    }
    
    .settings-toggle.active::after {
        left: 22px;
    }
    
    /* Contact Sync Styles */
    .contact-sync-section {
        text-align: center;
        padding: 30px 20px;
    }
    
    .contact-sync-icon {
        font-size: 48px;
        margin-bottom: 15px;
        opacity: 0.7;
    }
    
    .contact-sync-title {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 10px;
    }
    
    .contact-sync-desc {
        color: var(--muted);
        margin-bottom: 20px;
        line-height: 1.5;
    }
    
    .contact-sync-buttons {
        display: flex;
        gap: 10px;
        justify-content: center;
    }
    
    /* Enhanced Modal Styles */
    .modal-content {
        background: var(--card-bg);
        border-radius: 16px;
        width: 90%;
        max-width: 400px;
        max-height: 80vh;
        overflow: hidden;
        animation: modalSlideUp 0.3s ease;
    }
    
    @keyframes modalSlideUp {
        from { transform: translateY(100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    
    .modal-header {
        padding: 20px;
        border-bottom: 1px solid var(--border);
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .modal-title {
        font-size: 18px;
        font-weight: 600;
    }
    
    .modal-close {
        background: transparent;
        border: none;
        font-size: 20px;
        color: var(--muted);
        cursor: pointer;
    }
    
    .modal-body {
        padding: 20px;
        max-height: 60vh;
        overflow-y: auto;
    }
    
    .modal-footer {
        padding: 20px;
        border-top: 1px solid var(--border);
        display: flex;
        gap: 10px;
        justify-content: flex-end;
    }
    
    .modal-input {
        width: 100%;
        padding: 12px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--bg);
        color: var(--text);
        margin-bottom: 15px;
    }
    
    .modal-btn {
        padding: 10px 20px;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    .modal-btn.primary {
        background: var(--accent);
        color: white;
    }
    
    .modal-btn.secondary {
        background: var(--card-bg);
        color: var(--text);
        border: 1px solid var(--border);
    }
    
    .modal-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    }
`;

document.head.appendChild(enhancedStyles);