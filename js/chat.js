// js/chat.js
const chat = {
    history: [],
    currentImageBase64: null,
    currentImageMimeType: null,
    
    async sendMessage(message) {
        if (!message && !this.currentImageBase64) return;
        
        const messageText = message || "Tolong beri ide resep dari bahan ini.";
        const userImgSrc = this.currentImageBase64 ? document.getElementById('image-preview').src : null;
        
        this.appendMessage(messageText, 'user', userImgSrc);
        document.getElementById('user-input').value = '';
        
        if (this.currentImageBase64) this.removeImage();
        
        const loadingId = this.showLoading();
        
        try {
            // Format request body yang benar untuk Gemini API
            const requestBody = {
                contents: [
                    {
                        parts: [
                            {
                                text: `${CONFIG.SYSTEM_PROMPT}\n\nPertanyaan pengguna: ${messageText}\n\nJawab sebagai Chef AI dengan ramah dan berikan resep yang detail:`
                            }
                        ]
                    }
                ]
            };
            
            console.log('Sending request to Gemini API...');
            console.log('URL:', CONFIG.GEMINI_API_URL);
            
            const response = await fetch(`${CONFIG.GEMINI_API_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            const data = await response.json();
            console.log('API Response:', data);
            
            document.getElementById(loadingId)?.remove();
            
            // Cek response dari Gemini
            if (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
                const aiResponse = data.candidates[0].content.parts[0].text;
                this.appendMessage(aiResponse, 'model');
                
                // Simpan ke history (opsional)
                this.history.push({ 
                    role: "user", 
                    content: messageText 
                });
                this.history.push({ 
                    role: "model", 
                    content: aiResponse 
                });
            } else if (data && data.error) {
                console.error('Gemini API Error:', data.error);
                let errorMsg = data.error.message || 'Unknown API error';
                
                if (data.error.code === 403) {
                    errorMsg = '❌ API Key tidak valid atau sudah kadaluarsa. Periksa kembali API Key Anda.';
                } else if (data.error.code === 404) {
                    errorMsg = '❌ Model AI tidak ditemukan. Periksa URL API.';
                } else if (data.error.code === 429) {
                    errorMsg = '⚠️ Terlalu banyak request. Tunggu sebentar lalu coba lagi.';
                } else if (data.error.code === 400) {
                    errorMsg = '⚠️ Request tidak valid. Periksa format pertanyaan Anda.';
                }
                this.appendMessage(`Error: ${errorMsg}`, 'error');
            } else {
                throw new Error("Invalid response structure from API");
            }
        } catch (error) {
            console.error('Fetch error:', error);
            document.getElementById(loadingId)?.remove();
            
            let errorMessage = "Terjadi gangguan koneksi! Mohon coba lagi.";
            if (error.message === 'Failed to fetch') {
                errorMessage = "❌ Tidak dapat terhubung ke server AI. Periksa koneksi internet Anda dan pastikan API Key valid.";
            } else if (error.message.includes('CORS')) {
                errorMessage = "❌ Error CORS. Pastikan Anda menjalankan aplikasi melalui web server (gunakan Live Server).";
            } else {
                errorMessage = `❌ Error: ${error.message}`;
            }
            
            this.appendMessage(errorMessage, 'error');
        }
    },
    
    appendMessage(text, sender, imgSrc = null) {
        const chatBox = document.getElementById('chat-box');
        const msgDiv = document.createElement('div');
        msgDiv.className = `flex gap-3 max-w-[90%] group relative ${sender === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`;
        
        const avatarHtml = sender === 'user' ? 
            `<div class="w-8 h-8 rounded-full bg-slate-800 flex-shrink-0 flex items-center justify-center text-white border mt-1">
                <i class="fa-solid fa-user text-sm"></i>
             </div>` :
            `<div class="w-8 h-8 rounded-full ${sender === 'error' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'} flex-shrink-0 flex items-center justify-center border mt-1">
                <i class="fa-solid ${sender === 'error' ? 'fa-triangle-exclamation' : 'fa-robot'} text-sm"></i>
             </div>`;
        
        const bubbleClasses = sender === 'user' ? 
            'bg-orange-600 text-white p-3 rounded-2xl rounded-tr-none shadow-sm text-sm' : 
            sender === 'error' ? 
            'bg-red-50 border border-red-200 p-3 rounded-2xl rounded-tl-none text-sm text-red-700' : 
            'bg-white border border-gray-200 p-3 pt-10 rounded-2xl rounded-tl-none shadow-sm text-sm text-gray-800 markdown-body w-full';
        
        let contentHtml = sender === 'model' ? marked.parse(text) : text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        let imageHtml = imgSrc ? `<img src="${imgSrc}" class="w-full max-w-[150px] rounded-lg mb-2 border">` : '';
        
        let actionsHtml = '';
        const safeText = encodeURIComponent(text);
        if (sender === 'model') {
            actionsHtml = `
                <div class="absolute top-2 right-2 flex gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity z-10 bg-white bg-opacity-90 p-1 rounded-lg">
                    <button onclick="speech.toggleSpeak(decodeURIComponent('${safeText}'), this)" class="bg-gray-100 hover:bg-gray-200 text-gray-600 text-[10px] w-6 h-6 flex justify-center items-center rounded border" title="Baca Teks">
                        <i class="fa-solid fa-volume-high"></i>
                    </button>
                    <button onclick="bookmarks.save(decodeURIComponent('${safeText}'), this)" class="bg-gray-100 hover:bg-gray-200 text-gray-600 text-[10px] w-6 h-6 flex justify-center items-center rounded border" title="Simpan Resep">
                        <i class="fa-solid fa-bookmark"></i>
                    </button>
                    <button onclick="bookmarks.shareToWhatsApp(decodeURIComponent('${safeText}'))" class="bg-green-100 hover:bg-green-200 text-green-700 text-[10px] w-6 h-6 flex justify-center items-center rounded border" title="Kirim ke WhatsApp">
                        <i class="fa-brands fa-whatsapp text-sm"></i>
                    </button>
                    <button onclick="bookmarks.copyToClipboard(decodeURIComponent('${safeText}'), this)" class="bg-gray-100 hover:bg-gray-200 text-gray-600 text-[10px] w-6 h-6 flex justify-center items-center rounded border" title="Salin Teks">
                        <i class="fa-regular fa-copy"></i>
                    </button>
                </div>
            `;
        }
        
        msgDiv.innerHTML = `${avatarHtml}<div class="${bubbleClasses}">${actionsHtml}${imageHtml}<div class="content-wrapper">${contentHtml}</div></div>`;
        chatBox.appendChild(msgDiv);
        
        if (sender === 'model') {
            this.addChecklistFeature(msgDiv);
        }
        
        this.scrollToBottom();
    },
    
    addChecklistFeature(msgDiv) {
        const listItems = msgDiv.querySelectorAll('.content-wrapper ul li');
        listItems.forEach(li => {
            li.classList.add('checklist-item');
            const originalContent = li.innerHTML;
            li.innerHTML = `<i class="fa-regular fa-square text-gray-400 mt-1 flex-shrink-0"></i> <span>${originalContent}</span>`;
            
            li.addEventListener('click', function() {
                this.classList.toggle('checked');
                const icon = this.querySelector('i');
                if (this.classList.contains('checked')) {
                    icon.classList.replace('fa-square', 'fa-square-check');
                    icon.classList.replace('text-gray-400', 'text-green-500');
                } else {
                    icon.classList.replace('fa-square-check', 'fa-square');
                    icon.classList.replace('text-green-500', 'text-gray-400');
                }
            });
        });
    },
    
    showLoading() {
        const id = 'loading-' + Date.now();
        const chatBox = document.getElementById('chat-box');
        const msgDiv = document.createElement('div');
        msgDiv.id = id;
        msgDiv.className = `flex gap-3 max-w-[90%] self-start`;
        msgDiv.innerHTML = `
            <div class="w-8 h-8 rounded-full bg-orange-100 flex-shrink-0 flex items-center justify-center text-orange-600 border mt-1">
                <i class="fa-solid fa-robot text-sm"></i>
            </div>
            <div class="bg-white border p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1 items-center h-[42px]">
                <div class="w-2 h-2 bg-orange-400 rounded-full typing-dot"></div>
                <div class="w-2 h-2 bg-orange-400 rounded-full typing-dot"></div>
                <div class="w-2 h-2 bg-orange-400 rounded-full typing-dot"></div>
            </div>
        `;
        chatBox.appendChild(msgDiv);
        this.scrollToBottom();
        return id;
    },
    
    scrollToBottom() {
        const chatBox = document.getElementById('chat-box');
        chatBox.scrollTop = chatBox.scrollHeight;
    },
    
    clearChat() {
        if (confirm("Mulai obrolan baru?")) {
            this.history = [];
            document.getElementById('chat-box').innerHTML = `
                <div class="flex gap-3 max-w-[90%]">
                    <div class="w-8 h-8 rounded-full bg-orange-100 flex-shrink-0 flex items-center justify-center text-orange-600 border border-orange-200 mt-1">
                        <i class="fa-solid fa-robot text-sm"></i>
                    </div>
                    <div class="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-gray-700">
                        Obrolan baru. Mau masak apa?
                    </div>
                </div>
            `;
        }
    },
    
    usePrompt(text) {
        this.sendMessage(text);
    },
    
    removeImage() {
        this.currentImageBase64 = null;
        this.currentImageMimeType = null;
        document.getElementById('file-input').value = '';
        document.getElementById('image-preview-container').classList.add('hidden');
    },
    
    showWelcomeMessage() {
        // Welcome message already in HTML
    }
};

// Event listener untuk file upload
if (document.getElementById('file-input')) {
    document.getElementById('file-input').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(event) {
            chat.currentImageBase64 = event.target.result.split(',')[1];
            chat.currentImageMimeType = file.type;
            document.getElementById('image-preview').src = event.target.result;
            document.getElementById('image-preview-container').classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    });
}

// Event listener untuk chat form
if (document.getElementById('chat-form')) {
    document.getElementById('chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('user-input');
        if (input.value.trim()) {
            chat.sendMessage(input.value.trim());
            input.value = '';
        }
    });
}