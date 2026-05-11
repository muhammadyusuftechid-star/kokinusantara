const timer = {
    interval: null,
    
    openModal() {
        document.getElementById('timer-modal').classList.remove('hidden');
    },
    
    closeModal() {
        document.getElementById('timer-modal').classList.add('hidden');
    },
    
    start() {
        const mins = parseInt(document.getElementById('timer-minutes').value);
        if (isNaN(mins) || mins <= 0) return;
        
        this.closeModal();
        this.stop();
        
        let timeRemaining = mins * 60;
        const widget = document.getElementById('active-timer-widget');
        const display = document.getElementById('timer-display');
        widget.classList.remove('hidden');
        
        this.interval = setInterval(() => {
            const m = Math.floor(timeRemaining / 60).toString().padStart(2, '0');
            const s = (timeRemaining % 60).toString().padStart(2, '0');
            display.innerText = `${m}:${s}`;
            
            if (timeRemaining <= 0) {
                this.stop();
                this.playAlarm();
                alert(`⏰ Waktu Memasak (${mins} Menit) Telah Habis!`);
            }
            timeRemaining--;
        }, 1000);
    },
    
    stop() {
        clearInterval(this.interval);
        document.getElementById('active-timer-widget').classList.add('hidden');
    },
    
    playAlarm() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1);
    }
};