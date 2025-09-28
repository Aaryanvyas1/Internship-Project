const API_URL = 'http://localhost:3001';

document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.fade-in');
    animatedElements.forEach((el, index) => {
        el.style.setProperty('--delay', `${index * 0.1}s`);
    });
});

document.addEventListener('DOMContentLoaded', () => {


    if (document.body.contains(document.getElementById('welcome-view'))) {
        const welcomeView = document.getElementById('welcome-view');
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');
        const verifyForm = document.getElementById('verify-form');
        const errorMessage = document.getElementById('error-message');
        const showLoginBtn = document.getElementById('show-login-btn');
        const showSignupBtn = document.getElementById('show-signup-btn');
        const guestBtn = document.getElementById('guest-btn');
        const backLinks = document.querySelectorAll('.back-link');

        const welcomeTitle = document.getElementById('welcome-title');
        if (welcomeTitle) {
            const text = welcomeTitle.textContent;
            welcomeTitle.textContent = '';
            text.split('').forEach((char, index) => {
                const span = document.createElement('span');
                if (char === ' ') {
                    span.innerHTML = '&nbsp;';
                } else {
                    span.textContent = char;
                }
                span.style.animationDelay = `${index * 0.05}s`;
                welcomeTitle.appendChild(span);
            });
        }

        function switchView(viewToShow) {
            welcomeView.classList.add('hidden');
            loginForm.classList.add('hidden');
            signupForm.classList.add('hidden');
            verifyForm.classList.add('hidden');
            errorMessage.innerText = '';
            loginForm.classList.remove('slide-in');
            signupForm.classList.remove('slide-in');
            verifyForm.classList.remove('slide-in');
            viewToShow.classList.remove('hidden');
            if (viewToShow !== welcomeView) {
                viewToShow.classList.add('slide-in');
            }
        }

        showLoginBtn.addEventListener('click', () => switchView(loginForm));
        showSignupBtn.addEventListener('click', () => switchView(signupForm));
        backLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                switchView(welcomeView);
            });
        });

        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorMessage.innerText = '';
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            const username = document.getElementById('signup-username').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            try {
                const response = await fetch(`${API_URL}/api/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || 'Signup failed');
                document.getElementById('verify-email').value = email;
                switchView(verifyForm);
            } catch (error) {
                errorMessage.innerText = error.message;
                submitBtn.classList.add('shake-error');
                setTimeout(() => submitBtn.classList.remove('shake-error'), 600);
            }
        });

        verifyForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const verifyError = document.getElementById('verify-error-message');
            verifyError.innerText = '';
            const email = document.getElementById('verify-email').value;
            const code = document.getElementById('verify-code').value;
            try {
                const response = await fetch(`${API_URL}/api/verify`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, code })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || 'Verification failed');
                alert('Verification successful! Please log in.');
                switchView(loginForm);
            } catch (error) {
                verifyError.innerText = error.message;
            }
        });

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorMessage.innerText = '';
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            try {
                const response = await fetch(`${API_URL}/api/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || 'Login failed');
                sessionStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = '/Frontend/dashboard.html';
            } catch (error) {
                errorMessage.innerText = error.message;
                submitBtn.classList.add('shake-error');
                setTimeout(() => submitBtn.classList.remove('shake-error'), 600);
            }
        });

        guestBtn.addEventListener('click', () => {
            const randomId = Math.floor(Math.random() * 10000);
            const guestName = `Guest-${randomId}`;
            const guestUser = { id: null, username: guestName, isGuest: true };
            sessionStorage.setItem('user', JSON.stringify(guestUser));
            window.location.href = '/Frontend/dashboard.html';
        });
    }

    // --- LOGIC FOR DASHBOARD.HTML ---
    if (document.body.contains(document.getElementById('dashboard-container'))) {
        const user = JSON.parse(sessionStorage.getItem('user'));
        if (!user) {
            window.location.href = '/Frontend/index.html';
        } else {
            document.getElementById('welcome-message').innerText = `Welcome, ${user.username}!`;
            if (user.isGuest) {
                document.getElementById('guest-view').classList.remove('hidden');
            } else {
                document.getElementById('user-view').classList.remove('hidden');
            }
        }
        const dashboardError = document.getElementById('dashboard-error');
        const createRoomBtn = document.getElementById('create-room-btn');
        if (createRoomBtn) {
            createRoomBtn.addEventListener('click', async () => {
                try {
                    const response = await fetch(`${API_URL}/api/rooms`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ created_by_user_id: user.id })
                    });
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.message);
                    window.location.href = `/Frontend/chat.html?room=${data.roomCode}`;
                } catch (error) {
                    dashboardError.innerText = error.message;
                }
            });
        }
        const handleJoinRoom = async (roomCode) => {
            try {
                const response = await fetch(`${API_URL}/api/rooms/${roomCode}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.message);
                window.location.href = `/Frontend/chat.html?room=${roomCode}`;
            } catch (error) {
                dashboardError.innerText = error.message;
            }
        };
        const userJoinForm = document.getElementById('user-join-form');
        if (userJoinForm) {
            userJoinForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const roomCode = document.getElementById('user-room-code').value;
                handleJoinRoom(roomCode);
            });
        }
        const guestJoinForm = document.getElementById('guest-join-form');
        if (guestJoinForm) {
            guestJoinForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const roomCode = document.getElementById('guest-room-code').value;
                handleJoinRoom(roomCode);
            });
        }
    }


    if (document.body.contains(document.getElementById('chat-app-container'))) {
        const user = JSON.parse(sessionStorage.getItem('user'));
        const params = new URLSearchParams(window.location.search);
        const roomCode = params.get('room');

        const roomNameEl = document.getElementById('room-name');
        const roomAvatarEl = document.getElementById('room-avatar');
        const roomCodeDisplayEl = document.getElementById('room-code-display');
        const chatMessagesEl = document.getElementById('chat-messages');
        const messageForm = document.getElementById('message-form');
        const messageInput = document.getElementById('message-input');
        const anonBtn = document.getElementById('anon-btn');
        const anonStatus = document.getElementById('anon-status');
        const attachmentInput = document.getElementById('attachment-input');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const fileViewerContent = document.getElementById('file-viewer-content');
        const lightboxModal = document.getElementById('lightbox-modal');
        const lightboxImage = document.getElementById('lightbox-image');
        const closeBtn = document.querySelector('.close-btn');
        
        const animals = [
            { name: 'Lion', image: '/Frontend/images/lion.jpeg', group: 'The Lion Legends' },
            { name: 'Tiger', image: '/Frontend/images/tiger.jpeg', group: 'The Tiger Tribe' },
            { name: 'Eagle', image: '/Frontend/images/eagle.jpeg', group: 'The Eagle Empire' },
            { name: 'Wolf', image: '/Frontend/images/wolf.jpeg', group: 'The Wolf Pack' },
            { name: 'Fox', image: '/Frontend/images/fox.jpeg', group: 'The Fox Federation' },
            { name: 'Bear', image: '/Frontend/images/bear.jpeg', group: 'The Bear Brotherhood' },
            { name: 'Shark', image: '/Frontend/images/shark.jpeg', group: 'The Shark Syndicate' }
        ];
        
        let allMessages = [];

        if (!user || !roomCode) {
            window.location.href = '/Frontend/index.html';
            return;
        } else {
            const randomIndex = Math.floor(Math.random() * animals.length);
            const selectedAnimal = animals[randomIndex];
            roomNameEl.innerText = selectedAnimal.group;
            roomAvatarEl.src = selectedAnimal.image;
            roomCodeDisplayEl.innerText = roomCode;
        }

        const isImage = (url) => url && /\.(jpeg|jpg|gif|png)$/i.test(url);
        const isFile = (url) => url && !isImage(url);
        const scrollToBottom = () => { chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight; };
        const getDisplayDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        const renderMessages = () => {
            chatMessagesEl.innerHTML = '';
            let lastDate = null;
            allMessages.forEach(message => {
                const messageDate = getDisplayDate(message.created_at);
                if (messageDate !== lastDate) {
                    const dateDivider = document.createElement('div');
                    dateDivider.classList.add('date-divider');
                    dateDivider.innerText = messageDate;
                    chatMessagesEl.appendChild(dateDivider);
                    lastDate = messageDate;
                }
                const bubble = document.createElement('div');
                bubble.classList.add('message-bubble');
                let content = '';
                if (message.attachment_url) {
                    if (isImage(message.attachment_url)) {
                        content = `<img src="${API_URL}${message.attachment_url}" alt="Image attachment" class="chat-image" data-fullsrc="${API_URL}${message.attachment_url}">`;
                    } else {
                        content = `<a href="${API_URL}${message.attachment_url}" target="_blank" class="chat-file-link">Download File</a>`;
                    }
                } else {
                    content = `<div class="message-content">${message.message_text}</div>`;
                }
                if (message.sender_username === 'Anonymous') {
                    bubble.classList.add('anonymous-message', 'other-message');
                    bubble.innerHTML = `<div class="sender-name">Anonymous</div>${content}`;
                } else if (message.sender_username === user.username) {
                    bubble.classList.add('my-message');
                    bubble.innerHTML = content;
                } else {
                    bubble.classList.add('other-message');
                    bubble.innerHTML = `<div class="sender-name">${message.sender_username}</div>${content}`;
                }
                chatMessagesEl.appendChild(bubble);
            });
            scrollToBottom();
        };

        const updateFileViewer = (filter) => {
            fileViewerContent.innerHTML = '';
            const filteredAttachments = allMessages.filter(msg => {
                if (filter === 'images') return isImage(msg.attachment_url);
                if (filter === 'files') return isFile(msg.attachment_url);
                return false;
            });
            filteredAttachments.forEach(msg => {
                let fileElement;
                if (isImage(msg.attachment_url)) {
                    fileElement = document.createElement('img');
                    fileElement.src = `${API_URL}${msg.attachment_url}`;
                } else {
                    fileElement = document.createElement('a');
                    fileElement.href = `${API_URL}${msg.attachment_url}`;
                    fileElement.textContent = msg.attachment_url.split('/').pop();
                    fileElement.target = '_blank';
                    fileElement.classList.add('chat-file-link');
                }
                fileViewerContent.appendChild(fileElement);
            });
        };

        const fetchMessages = async () => {
            try {
                const response = await fetch(`${API_URL}/api/rooms/${roomCode}/messages`);
                allMessages = await response.json();
                renderMessages();
                const currentActiveFilter = document.querySelector('.filter-btn.active').dataset.filter;
                updateFileViewer(currentActiveFilter);
            } catch (error) {
                console.error('Failed to fetch messages:', error);
            }
        };

        anonBtn.addEventListener('click', () => {
            anonBtn.classList.toggle('active');
            if (anonBtn.classList.contains('active')) {
                anonStatus.classList.remove('hidden');
            } else {
                anonStatus.classList.add('hidden');
            }
        });

        messageForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const messageText = messageInput.value.trim();
            if (!user || !messageText) return;
            if (user.isGuest) { alert("Guests cannot send messages."); return; }
            const payload = {
                user_id: user.id,
                message_text: messageText,
                is_anonymous: anonBtn.classList.contains('active')
            };
            try {
                await fetch(`${API_URL}/api/rooms/${roomCode}/messages`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                messageInput.value = '';
                anonBtn.classList.remove('active');
                anonStatus.classList.add('hidden');
                fetchMessages();
            } catch (error) {
                console.error('Send Message Error:', error);
            }
        });

        attachmentInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file || !user) return;
            if (user.isGuest) { alert("Guests cannot upload files."); return; }
            try {
                const roomRes = await fetch(`${API_URL}/api/rooms/${roomCode}`);
                const roomData = await roomRes.json();
                const formData = new FormData();
                formData.append('attachment', file);
                formData.append('room_id', roomData.id);
                formData.append('user_id', user.id);
                formData.append('is_anonymous', anonBtn.classList.contains('active'));
                await fetch(`${API_URL}/api/upload`, { method: 'POST', body: formData });
                anonBtn.classList.remove('active');
                anonStatus.classList.add('hidden');
                e.target.value = null;
                fetchMessages();
            } catch (error) {
                console.error('File Upload Error:', error);
            }
        });

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.dataset.filter;
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                updateFileViewer(filter);
            });
        });

        chatMessagesEl.addEventListener('click', (e) => {
            if (e.target && e.target.classList.contains('chat-image')) {
                lightboxModal.classList.remove('hidden');
                lightboxImage.src = e.target.dataset.fullsrc;
            }
        });

        const closeModal = () => { lightboxModal.classList.add('hidden'); };
        closeBtn.addEventListener('click', closeModal);
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                closeModal();
            }
        });

        fetchMessages();
        setInterval(fetchMessages, 3000);
    }
});