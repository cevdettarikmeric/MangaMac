document.addEventListener('DOMContentLoaded', async () => {
    // Kurulum ve Güvenlik
    if (!sessionStorage.getItem('loggedInUser') || sessionStorage.getItem('loggedInUser') !== 'admin') {
        alert('Bu sayfaya erişim yetkiniz yok!');
        window.location.href = 'admin-login.html';
        return;
    }
    try {
        await window.db.initDB();
    } catch (error) {
        console.error("Veritabanı başlatılamadı:", error);
        alert('Veritabanı hatası oluştu.');
        return;
    }

    // Global Değişkenler ve Elementler
    let series = [], users = [], currentTags = [];
    const seriesModal = document.getElementById('seriesModal');
    const seriesModalTitle = document.getElementById('seriesModalTitle');
    const seriesForm = document.getElementById('seriesForm');
    const seriesIdInput = document.getElementById('seriesId');
    const seriesTitleInput = document.getElementById('seriesTitle');
    const seriesAuthorInput = document.getElementById('seriesAuthor');
    const seriesDescriptionInput = document.getElementById('seriesDescription');
    const seriesCoverInput = document.getElementById('seriesCover');
    const seriesListContainer = document.getElementById('series-list-container');
    const userTableBody = document.querySelector('.user-table tbody');
    const chapterForm = document.getElementById('chapterForm');
    const seriesSelect = document.getElementById('series-select');
    const chaptersForSeriesList = document.getElementById('chapters-for-series-list');
    const logoTextInput = document.getElementById('setting-logo-text');
    const fontFamilySelect = document.getElementById('setting-font-family');
    const accentColorInput = document.getElementById('setting-accent-color');
    const backgroundColorInput = document.getElementById('setting-background-color');
    const tagsContainer = document.getElementById('tags-container');
    const seriesCategoriesInput = document.getElementById('seriesCategories');
    const seriesIsVipCheckbox = document.getElementById('series-is-vip');
    const seriesVipStatus = document.getElementById('series-vip-status');

    // Olay Yakalayıcılar
    document.getElementById('logout').addEventListener('click', (e) => { e.preventDefault(); sessionStorage.removeItem('loggedInUser'); window.location.href = 'index.html'; });
    document.querySelectorAll('.nav-menu li[data-target]').forEach(link => link.addEventListener('click', handleTabSwitch));
    document.getElementById('addSeriesBtn').addEventListener('click', openSeriesModalForCreate);
    document.getElementById('close-series-modal').addEventListener('click', () => seriesModal.style.display = 'none');
    seriesForm.addEventListener('submit', handleSeriesSubmit);
    seriesListContainer.addEventListener('click', handleSeriesActions);
    chapterForm.addEventListener('submit', handleChapterSubmit);
    seriesSelect.addEventListener('change', (e) => renderChaptersForSelectedSeries(parseInt(e.target.value)));
    chaptersForSeriesList.addEventListener('click', handleChapterActions);
    document.getElementById('save-settings-btn').addEventListener('click', saveSiteSettings);
    document.getElementById('reset-settings-btn').addEventListener('click', resetSiteSettings);
    accentColorInput.addEventListener('input', (e) => document.documentElement.style.setProperty('--accent-color', e.target.value));
    backgroundColorInput.addEventListener('input', (e) => document.documentElement.style.setProperty('--bg-color', e.target.value));
    userTableBody.addEventListener('click', handleUserDelete);
    userTableBody.addEventListener('change', handleUserRoleChange);
    seriesCategoriesInput.addEventListener('keydown', handleTagInput);
    tagsContainer.addEventListener('click', handleTagRemove);
    seriesIsVipCheckbox.addEventListener('change', () => { seriesVipStatus.textContent = seriesIsVipCheckbox.checked ? 'Bu seri SADECE VIP üyelere özel' : 'Bu seri normal üyelere açık'; });

    // Ana Fonksiyonlar
    async function initializePage() {
        try {
            series = await window.db.getAllSeries();
            users = await window.db.getAllUsers();
            renderSeries();
            populateSeriesSelect();
            renderUsers();
            updateStats();
            loadSiteSettings();
        } catch (error) { console.error("Veriler yenilenirken hata oluştu:", error); }
    }
    
    // Seri Yönetimi Fonksiyonları
    function openSeriesModalForCreate() {
        seriesForm.reset();
        seriesIdInput.value = '';
        seriesModalTitle.textContent = 'Yeni Seri Ekle';
        currentTags = [];
        renderTags();
        seriesIsVipCheckbox.checked = false;
        seriesVipStatus.textContent = 'Bu seri normal üyelere açık';
        seriesModal.style.display = 'block';
    }

    function openSeriesModalForEdit(seriesData) {
        seriesForm.reset();
        seriesIdInput.value = seriesData.id;
        seriesModalTitle.textContent = 'Seriyi Düzenle';
        seriesTitleInput.value = seriesData.title;
        seriesAuthorInput.value = seriesData.author;
        seriesDescriptionInput.value = seriesData.description || '';
        seriesCoverInput.value = seriesData.cover;
        currentTags = seriesData.categories || [];
        renderTags();
        seriesIsVipCheckbox.checked = seriesData.isVip || false;
        seriesVipStatus.textContent = seriesIsVipCheckbox.checked ? 'Bu seri SADECE VIP üyelere özel' : 'Bu seri normal üyelere açık';
        seriesModal.style.display = 'block';
    }

    async function handleSeriesSubmit(e) {
        e.preventDefault();
        const id = seriesIdInput.value ? parseInt(seriesIdInput.value) : null;
        const seriesData = {
            id: id || Date.now(),
            title: seriesTitleInput.value,
            author: seriesAuthorInput.value,
            description: seriesDescriptionInput.value,
            cover: seriesCoverInput.value,
            categories: currentTags,
            isVip: seriesIsVipCheckbox.checked
        };
        try {
            await window.db.putSeries(seriesData);
            await initializePage();
            seriesModal.style.display = 'none';
        } catch (error) { console.error('Seri kaydedilemedi:', error); alert('Seri kaydedilemedi.'); }
    }
    
    async function handleSeriesActions(e) { const target = e.target.closest("button"); if (!target) return; const id = parseInt(target.dataset.id); if (target.classList.contains("edit-btn")) { const seriesToEdit = series.find(s => s.id === id); openSeriesModalForEdit(seriesToEdit); } else if (target.classList.contains("delete-btn")) { if (confirm("Bu seriyi ve TÜM BÖLÜMLERİNİ silmek istediğinizden emin misiniz?")) { const chaptersToDelete = await window.db.getChaptersBySeriesId(id); for (const chapter of chaptersToDelete) { await window.db.deleteChapter(chapter.id); } await window.db.deleteSeries(id); await initializePage(); } } }
    
    // Bölüm Yönetimi Fonksiyonları
    async function handleChapterSubmit(e) {
        e.preventDefault();
        const seriesId = parseInt(seriesSelect.value);
        const pdfFile = document.getElementById('chapter-pdf-file').files[0];
        if (!seriesId || !pdfFile) { alert('Lütfen bir seri seçin ve PDF dosyası ekleyin.'); return; }
        const chapterData = { seriesId, chapterTitle: document.getElementById('chapter-title').value, chapterNumber: parseFloat(document.getElementById('chapter-number').value), pdfFile };
        try {
            await window.db.putChapter(chapterData);
            alert(`'${series.find(s => s.id === seriesId).title}' serisine yeni bölüm eklendi!`);
            e.target.reset();
            document.getElementById('chapter-file-name-display').textContent = "Bir PDF dosyası seçin";
            renderChaptersForSelectedSeries(seriesId);
        } catch (error) { alert('Bölüm eklenirken bir hata oluştu.'); console.error(error); }
    }
    
    async function handleChapterActions(e) { const target = e.target.closest("button"); if (target && target.classList.contains("delete")) { const id = parseInt(target.dataset.id); if (confirm("Bu bölümü kalıcı olarak silmek istediğinizden emin misiniz?")) { await window.db.deleteChapter(id); await renderChaptersForSelectedSeries(parseInt(seriesSelect.value)); } } }

    // Diğer tüm fonksiyonlar...
    function renderTags() { tagsContainer.innerHTML = ''; currentTags.forEach(tag => { tagsContainer.innerHTML += `<span class="tag">${tag}<span class="close-tag" data-tag="${tag}">&times;</span></span>`; }); }
    function handleTagInput(e) { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); const tag = e.target.value.trim(); if (tag && !currentTags.includes(tag)) { currentTags.push(tag); renderTags(); } e.target.value = ''; } }
    function handleTagRemove(e) { if (e.target.classList.contains('close-tag')) { const tagToRemove = e.target.dataset.tag; currentTags = currentTags.filter(tag => tag !== tagToRemove); renderTags(); } }
    function handleTabSwitch(e) { e.preventDefault(); const t = e.currentTarget; const a = t.getAttribute("data-target"); document.querySelectorAll(".nav-menu li").forEach(e => e.classList.remove("active")); document.querySelectorAll(".content-section").forEach(e => e.classList.remove("active")); t.classList.add("active"); document.getElementById(a).classList.add("active"); }
    function renderSeries() { seriesListContainer.innerHTML = ''; if (series.length === 0) { seriesListContainer.innerHTML = "<p>Henüz hiç seri eklenmemiş.</p>"; return; } series.forEach(s => { const vipBadge = s.isVip ? `<div class="admin-vip-badge"><i class="fas fa-crown"></i>VIP</div>` : ''; seriesListContainer.innerHTML += `<div class="book-card-admin">${vipBadge}<img src="${s.cover || 'https://via.placeholder.com/150x220.png?text=KapakYok'}" alt="${s.title}"><h4>${s.title}</h4><p>${s.author}</p><div class="book-actions"><button class="edit-btn" data-id="${s.id}"><i class="fas fa-edit"></i></button><button class="delete-btn" data-id="${s.id}"><i class="fas fa-trash"></i></button></div></div>`; }); }
    async function renderChaptersForSelectedSeries(seriesId) { if (!seriesId) { chaptersForSeriesList.innerHTML = '<p>Bölümleri görmek için bir seri seçin.</p>'; return; } const chapters = await window.db.getChaptersBySeriesId(seriesId); chaptersForSeriesList.innerHTML = ''; if (chapters.length === 0) { chaptersForSeriesList.innerHTML = '<p>Bu seriye ait bölüm bulunamadı.</p>'; return; } chapters.sort((a,b) => a.chapterNumber - b.chapterNumber).forEach(ch => { chaptersForSeriesList.innerHTML += `<div class="item-card"><span>Bölüm ${ch.chapterNumber}: ${ch.chapterTitle}</span><button class="action-btn delete" data-id="${ch.id}"><i class="fas fa-trash-alt"></i></button></div>`; }); }
    function renderUsers() { userTableBody.innerHTML = ''; if (users.length === 0) { userTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Kayıtlı kullanıcı bulunamadı.</td></tr>'; return; } users.forEach(user => { if (user.username === 'admin') return; const role = user.role || 'normal'; userTableBody.innerHTML += `<tr><td>${user.id}</td><td>${user.username}</td><td>${user.email}</td><td><select class="role-select" data-id="${user.id}"><option value="normal" ${role === 'normal' ? 'selected' : ''}>Normal</option><option value="vip" ${role === 'vip' ? 'selected' : ''}>VIP</option><option value="yetkili" ${role === 'yetkili' ? 'selected' : ''}>Yetkili</option><option value="cezali" ${role === 'cezali' ? 'selected' : ''}>Cezalı</option></select></td><td><button class="action-btn delete" data-id="${user.id}" title="Kullanıcıyı Sil"><i class="fas fa-trash-alt"></i></button></td></tr>`; }); }
    function populateSeriesSelect() { seriesSelect.innerHTML = '<option value="">-- Seri Seçin --</option>'; series.forEach(s => { seriesSelect.innerHTML += `<option value="${s.id}">${s.title}</option>`; }); }
    function updateStats() { document.getElementById("totalSeries").textContent = series.length; document.getElementById("totalUsers").textContent = users.length; }
    async function handleUserDelete(e) { const target = e.target.closest('.action-btn.delete'); if (target) { const id = parseInt(target.dataset.id); if (confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) { await window.db.deleteUser(id); await initializePage(); } } }
    async function handleUserRoleChange(e) { const target = e.target; if (target.classList.contains('role-select')) { const id = parseInt(target.dataset.id); const newRole = target.value; try { const userToUpdate = users.find(u => u.id === id); if (userToUpdate) { userToUpdate.role = newRole; await window.db.putUser(userToUpdate); alert(`'${userToUpdate.username}' kullanıcısının rolü '${newRole}' olarak güncellendi.`); } } catch (error) { console.error("Rol güncellenirken hata:", error); alert("Rol güncellenemedi."); } } }
    const defaultSettings = { logoText: 'BiblioTech', accentColor: '#bb86fc', backgroundColor: '#121212', fontFamily: "'Inter', sans-serif" };
    function loadSiteSettings() { const settings = JSON.parse(localStorage.getItem('siteSettings')) || defaultSettings; logoTextInput.value = settings.logoText; fontFamilySelect.value = settings.fontFamily; accentColorInput.value = settings.accentColor; backgroundColorInput.value = settings.backgroundColor; }
    function saveSiteSettings() { const newSettings = { logoText: logoTextInput.value, fontFamily: fontFamilySelect.value, accentColor: accentColorInput.value, backgroundColor: backgroundColorInput.value }; localStorage.setItem('siteSettings', JSON.stringify(newSettings)); alert('Ayarlar kaydedildi!'); }
    function resetSiteSettings() { if (confirm("Tüm site ayarlarını sıfırlamak istediğinizden emin misiniz?")) { localStorage.removeItem('siteSettings'); loadSiteSettings(); location.reload(); } }
    
    initializePage();
});