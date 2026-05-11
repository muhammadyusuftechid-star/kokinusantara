// js/auth.js
const auth = {
    async login() {
        // Cek apakah supabase tersedia
        if (typeof supabase === 'undefined' || !supabase.auth) {
            alert('Error: Koneksi database tidak tersedia. Silakan refresh halaman!');
            console.error('Supabase or supabase.auth is undefined!');
            console.log('Supabase value:', supabase);
            return;
        }
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        
        if (!email || !password) {
            alert('Email dan password harus diisi!');
            return;
        }
        
        // Validasi email sederhana
        if (!email.includes('@') || !email.includes('.')) {
            alert('Email tidak valid!');
            return;
        }
        
        console.log('Attempting login for:', email);
        
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });
            
            if (error) {
                if (error.message === 'Invalid login credentials') {
                    alert('Email atau password salah!');
                } else if (error.message.includes('Email not confirmed')) {
                    alert('Email belum dikonfirmasi. Periksa email Anda!');
                } else {
                    alert('Login gagal: ' + error.message);
                }
                console.error('Login error:', error);
            } else {
                alert('Login berhasil! Selamat datang ' + (data.user.user_metadata?.full_name || 'Chef'));
                console.log('Login success:', data.user.email);
                
                // Sembunyikan form login, tampilkan app utama
                document.getElementById('auth-container').classList.add('hidden');
                document.getElementById('main-app').classList.remove('hidden');
                
                // Reset form login
                document.getElementById('login-email').value = '';
                document.getElementById('login-password').value = '';
                
                // Load bookmarks jika ada
                if (typeof bookmarks !== 'undefined' && bookmarks.loadBookmarks) {
                    await bookmarks.loadBookmarks();
                }
            }
        } catch (err) {
            alert('Error koneksi: ' + err.message);
            console.error('Login exception:', err);
        }
    },
    
    async register() {
        // Cek apakah supabase tersedia
        if (typeof supabase === 'undefined' || !supabase.auth) {
            alert('Error: Koneksi database tidak tersedia. Silakan refresh halaman!');
            console.error('Supabase or supabase.auth is undefined!');
            console.log('Supabase value:', supabase);
            return;
        }
        
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        
        if (!name || !email || !password) {
            alert('Semua field harus diisi!');
            return;
        }
        
        if (name.length < 2) {
            alert('Nama minimal 2 karakter!');
            return;
        }
        
        if (password.length < 6) {
            alert('Password minimal 6 karakter!');
            return;
        }
        
        if (!email.includes('@') || !email.includes('.')) {
            alert('Email tidak valid!');
            return;
        }
        
        console.log('Registering with:', { email, name });
        
        try {
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name,
                        created_at: new Date().toISOString()
                    }
                }
            });
            
            if (error) {
                if (error.message.includes('already registered')) {
                    alert('Email sudah terdaftar! Silakan login.');
                    auth.showLogin();
                } else {
                    alert('Registrasi gagal: ' + error.message);
                }
                console.error('Register error:', error);
            } else {
                if (data.user?.identities?.length === 0) {
                    alert('Email sudah terdaftar! Silakan login.');
                    auth.showLogin();
                } else {
                    alert('Registrasi berhasil! Silakan login dengan akun Anda.');
                    console.log('Register success:', data.user?.email);
                    
                    // Reset form registrasi
                    document.getElementById('register-name').value = '';
                    document.getElementById('register-email').value = '';
                    document.getElementById('register-password').value = '';
                    
                    // Pindah ke form login
                    auth.showLogin();
                }
            }
        } catch (err) {
            alert('Error: ' + err.message);
            console.error('Register exception:', err);
        }
    },
    
    async logout() {
        if (typeof supabase === 'undefined' || !supabase.auth) {
            console.error('Supabase not available for logout');
            return;
        }
        
        try {
            const { error } = await supabase.auth.signOut();
            if (error) {
                alert('Logout gagal: ' + error.message);
                console.error('Logout error:', error);
            } else {
                // Reset UI
                document.getElementById('auth-container').classList.remove('hidden');
                document.getElementById('main-app').classList.add('hidden');
                
                // Reset forms
                document.getElementById('login-email').value = '';
                document.getElementById('login-password').value = '';
                document.getElementById('register-name').value = '';
                document.getElementById('register-email').value = '';
                document.getElementById('register-password').value = '';
                
                // Clear chat history jika ada
                if (typeof chat !== 'undefined' && chat.clearChat) {
                    chat.history = [];
                }
                
                console.log('Logout successful');
            }
        } catch (err) {
            console.error('Logout exception:', err);
        }
    },
    
    showRegister() {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
        
        // Focus ke field nama
        setTimeout(() => {
            document.getElementById('register-name').focus();
        }, 100);
    },
    
    showLogin() {
        document.getElementById('register-form').classList.add('hidden');
        document.getElementById('login-form').classList.remove('hidden');
        
        // Focus ke field email
        setTimeout(() => {
            document.getElementById('login-email').focus();
        }, 100);
    },
    
    // Cek status login saat halaman dimuat
    async checkSession() {
        if (typeof supabase === 'undefined' || !supabase.auth) {
            return false;
        }
        
        try {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) {
                console.error('Session check error:', error);
                return false;
            }
            
            if (session) {
                // User sudah login
                document.getElementById('auth-container').classList.add('hidden');
                document.getElementById('main-app').classList.remove('hidden');
                
                if (typeof bookmarks !== 'undefined' && bookmarks.loadBookmarks) {
                    await bookmarks.loadBookmarks();
                }
                return true;
            }
        } catch (err) {
            console.error('Session check exception:', err);
        }
        
        return false;
    }
};