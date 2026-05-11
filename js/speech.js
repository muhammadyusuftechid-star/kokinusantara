const speech = {
    recognition: null,
    isSpeaking: false,
    
    init() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.lang = 'id-ID';
            this.recognition.interimResults = false;
            
            this.recognition.onstart = () => {
                const micBtn = document.getElementById('mic-btn');
                micBtn.classList.add('mic-active');
                document.getElementById('user-input').placeholder = "Mendengarkan...";
            };
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                document.getElementById('user-input').value = transcript;
                chat.sendMessage(transcript);
            };
            
            this.recognition.onerror = () => {
                this.stopMic();
            };
            
            this.recognition.onend = () => {
                this.stopMic();
            };
        } else {
            document.getElementById('mic-btn').style.display = 'none';
        }
    },
    
    toggleMic() {
        if (!this.recognition) return alert("Browser Anda tidak mendukung input suara.");
        if (document.getElementById('mic-btn').classList.contains('mic-active')) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    },
    
    stopMic() {
        const micBtn = document.getElementById('mic-btn');
        micBtn.classList.remove('mic-active');
        document.getElementById('user-input').placeholder = "Ketik atau bicara...";
    },
    
    toggleSpeak(text, btnElement) {
        if (this.isSpeaking) {
            window.speechSynthesis.cancel();
            this.isSpeaking = false;
            btnElement.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            return;
        }
        
        const cleanText = text.replace(/[*#`_]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'id-ID';
        utterance.rate = 1.0;
        
        utterance.onend = () => {
            this.isSpeaking = false;
            btnElement.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        };
        
        this.isSpeaking = true;
        btnElement.innerHTML = '<i class="fa-solid fa-volume-xmark text-red-500"></i>';
        window.speechSynthesis.speak(utterance);
    }
};