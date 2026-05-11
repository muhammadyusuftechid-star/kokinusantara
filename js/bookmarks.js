const bookmarks = {
    async save(text, btnElement) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        const previewText = text.substring(0, 100) + "...";
        
        const { error } = await supabase
            .from('bookmarks')
            .insert([
                { 
                    user_id: user.id, 
                    content: text, 
                    preview: previewText,
                    created_at: new Date()
                }
            ]);
        
        if (error) {
            alert('Gagal menyimpan bookmark: ' + error.message);
        } else {
            btnElement.innerHTML = '<i class="fa-solid fa-check text-green-500"></i>';
            setTimeout(() => { btnElement.innerHTML = '<i class="fa-solid fa-bookmark"></i>'; }, 2000);
        }
    },
    
    async loadBookmarks() {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];
        
        const { data, error } = await supabase
            .from('bookmarks')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('Error loading bookmarks:', error);
            return [];
        }
        
        return data;
    },
    
    async openModal() {
        const bookmarksList = document.getElementById('bookmarks-list');
        bookmarksList.innerHTML = '<div class="text-center text-gray-400 mt-10"><i class="fa-solid fa-spinner fa-spin text-4xl"></i><br>Loading...</div>';
        
        const bookmarks = await this.loadBookmarks();
        const modal = document.getElementById('bookmarks-modal');
        
        if (bookmarks.length === 0) {
            bookmarksList.innerHTML = `<div class="text-center text-gray-400 mt-10"><i class="fa-solid fa-folder-open text-4xl mb-3"></i><br>Belum ada resep yang disimpan.</div>`;
        } else {
            bookmarksList.innerHTML = '';
            bookmarks.forEach((bm, index) => {
                const item = document.createElement('div');
                item.className = "bg-white p-3 rounded-xl shadow-sm border border-gray-200 relative";
                item.innerHTML = `
                    <p class="text-xs text-gray-400 mb-1">${new Date(bm.created_at).toLocaleDateString('id-ID')}</p>
                    <p class="text-sm text-gray-700 line-clamp-3 mb-2">${bm.preview}</p>
                    <div class="flex gap-2">
                        <button onclick="bookmarks.copyToClipboard('${encodeURIComponent(bm.content)}', this)" class="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded text-gray-600">
                            <i class="fa-solid fa-copy"></i> Salin
                        </button>
                        <button onclick="bookmarks.delete('${bm.id}')" class="text-xs text-red-500 hover:underline ml-auto">Hapus</button>
                    </div>
                `;
                bookmarksList.appendChild(item);
            });
        }
        modal.classList.remove('hidden');
    },
    
    closeModal() {
        document.getElementById('bookmarks-modal').classList.add('hidden');
    },
    
    async delete(id) {
        const { error } = await supabase
            .from('bookmarks')
            .delete()
            .eq('id', id);
        
        if (error) {
            alert('Gagal menghapus bookmark: ' + error.message);
        } else {
            this.openModal(); // Refresh list
        }
    },
    
    shareToWhatsApp(text) {
        const textToShare = "Coba resep ini dari Chef Budi:\n\n" + text;
        window.open(`https://wa.me/?text=${encodeURIComponent(textToShare)}`, '_blank');
    },
    
    copyToClipboard(encodedText, btnElement) {
        const text = decodeURIComponent(encodedText);
        navigator.clipboard.writeText(text).then(() => {
            const originalHtml = btnElement.innerHTML;
            btnElement.innerHTML = '<i class="fa-solid fa-check text-green-500"></i>';
            setTimeout(() => { btnElement.innerHTML = originalHtml; }, 2000);
        });
    }
};