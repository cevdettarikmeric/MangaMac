document.addEventListener('DOMContentLoaded', async () => {
    // ... Kurulum, Değişkenler, Element Seçimleri ...
    // YENİ: Açıklama bölümü elementleri
    const descriptionText = document.getElementById('series-description-text');
    const toggleDescriptionBtn = document.getElementById('toggle-description-btn');

    // Olay Yakalayıcılar
    // ...
    // YENİ: Açıklama genişletme butonu için olay yakalayıcı
    toggleDescriptionBtn.addEventListener('click', toggleDescription);

    /**
     * DÜZELTME: Bu fonksiyon artık açıklama ve bölüm listesini doğru şekilde gösteriyor
     * ve "Daha Fazla Oku" butonunu yönetiyor.
     */
    async function showChapterView(seriesId) {
        const series = seriesList.find(s => s.id === seriesId);
        if (!series) {
            showAlert('Hata', 'Seri bilgileri yüklenemedi.', 'fa-exclamation-triangle');
            return;
        }

        homepageContent.parentElement.classList.add('hidden');
        chapterView.classList.remove('hidden');
        window.scrollTo(0, 0);
        
        currentChapters = await window.db.getChaptersBySeriesId(seriesId);

        // Arayüzü doldur
        document.getElementById('series-cover-img').src = series.cover || 'https://via.placeholder.com/200x300.png?text=KapakYok';
        document.getElementById('series-title-text').textContent = series.title;
        document.getElementById('series-author-text').textContent = series.author;
        descriptionText.textContent = series.description || 'Bu seri için bir açıklama eklenmemiş.';
        
        // YENİ: "Daha Fazla Oku" butonunu yöneten mantık
        // Önce başlangıç durumuna sıfırla
        descriptionText.classList.remove('expanded');
        toggleDescriptionBtn.innerHTML = 'Daha Fazla Oku <i class="fas fa-chevron-down"></i>';
        toggleDescriptionBtn.classList.remove('expanded');

        // Metnin yüksekliğini kontrol et. Eğer taşıyorsa butonu göster.
        // Kısa bir gecikme (setTimeout) ile tarayıcının metni render etmesine izin veriyoruz.
        setTimeout(() => {
            if (descriptionText.scrollHeight > descriptionText.clientHeight) {
                toggleDescriptionBtn.style.display = 'inline-block';
            } else {
                toggleDescriptionBtn.style.display = 'none';
            }
        }, 100);

        // Bölüm listesini doldur
        chapterList.innerHTML = '';
        if (currentChapters.length > 0) {
            currentChapters.sort((a, b) => a.chapterNumber - b.chapterNumber).forEach(ch => { 
                chapterList.innerHTML += `<li data-chapter-id="${ch.id}">Bölüm ${ch.chapterNumber}: ${ch.chapterTitle}</li>`; 
            });
        } else {
            chapterList.innerHTML = '<li>Bu seriye ait henüz bölüm eklenmemiş.</li>';
        }
    }

    /**
     * YENİ: Açıklama alanını genişletip daraltan fonksiyon.
     */
    function toggleDescription() {
        const isExpanded = descriptionText.classList.toggle('expanded');
        toggleDescriptionBtn.classList.toggle('expanded');
        if (isExpanded) {
            toggleDescriptionBtn.innerHTML = 'Daha Az Göster <i class="fas fa-chevron-down"></i>';
        } else {
            toggleDescriptionBtn.innerHTML = 'Daha Fazla Oku <i class="fas fa-chevron-down"></i>';
        }
    }
    
    // ... Dosyanın geri kalan tüm fonksiyonları aynıdır.
    // Eksik kalmaması için tüm dosya aşağıdadır.
    const loggedInUsername = sessionStorage.getItem('loggedInUser'); if (!loggedInUsername) { window.location.href = 'index.html'; return; } try { await window.db.initDB(); } catch (error) { console.error("Veritabanı başlatılamadı:", error); alert('Veritabanı hatası oluştu.'); return; }
    let seriesList = [], allUsers = [], currentUser = null, currentChapters = [], currentChapter = null; const defaultAvatar = 'https://i.imgur.com/39h2k2s.png'; const homepageContent = document.getElementById('homepage-content'); const searchInput = document.getElementById('searchInput'); const profileButton = document.getElementById('profile-button'); const profileNickname = document.getElementById('profile-nickname'); const profileAvatar = document.getElementById('profile-avatar'); const roleBadgeContainer = document.getElementById('role-badge-container'); const roleBadgeIcon = document.getElementById('role-badge-icon'); const roleBadgeText = document.getElementById('role-badge-text'); const profileModal = document.getElementById('profileModal'); const closeProfileModalBtn = document.getElementById('close-profile-modal'); const profileForm = document.getElementById('profileForm'); const pfpPreviewImg = document.getElementById('pfp-preview-img'); const pfpInput = document.getElementById('pfp-input'); const nicknameInput = document.getElementById('nickname-input'); const emailInput = document.getElementById('email-input'); const saveProfileBtn = document.getElementById('save-profile-btn'); const chapterView = document.getElementById('chapter-view'); const chapterList = document.getElementById('chapter-list'); const readerModal = document.getElementById('readerModal'); const pdfViewerContainer = document.getElementById('pdf-viewer-container'); const loader = document.getElementById('loader'); const commentForm = document.getElementById('comment-form'); const commentTextarea = document.getElementById('comment-textarea'); const commentsList = document.getElementById('comments-list'); const commentUserAvatar = document.getElementById('comment-user-avatar'); const topPrevBtn = document.getElementById('top-prev-chapter'); const topNextBtn = document.getElementById('top-next-chapter'); const bottomPrevBtn = document.getElementById('bottom-prev-chapter'); const bottomNextBtn = document.getElementById('bottom-next-chapter');
    let pdfDoc = null, currentScale = 1.2, currentPDFUrl = null; const alertModal = document.getElementById('alertModal'); const alertTitle = document.getElementById('alert-title'); const alertMessage = document.getElementById('alert-message'); const alertIcon = document.getElementById('alert-icon'); const closeAlertModalBtn = document.getElementById('close-alert-modal');
    document.getElementById('logout').addEventListener('click', (e) => { e.preventDefault(); sessionStorage.removeItem('loggedInUser'); window.location.href = 'index.html'; }); profileButton.addEventListener('click', openProfileModal); homepageContent.addEventListener('click', handleGalleryClick); document.getElementById('back-to-gallery-btn').addEventListener('click', showGalleryView); chapterList.addEventListener('click', handleChapterClick); closeProfileModalBtn.addEventListener('click', () => profileModal.style.display = 'none'); pfpInput.addEventListener('change', handlePfpPreview); profileForm.addEventListener('submit', handleProfileSave); document.querySelector('.close-reader').addEventListener('click', closeReader); document.getElementById('zoom-in').addEventListener('click', onZoomIn); document.getElementById('zoom-out').addEventListener('click', onZoomOut); document.querySelector('.theme-controls').addEventListener('click', handleThemeChange); searchInput.addEventListener('keyup', handleSearch); commentForm.addEventListener('submit', handleCommentSubmit); topPrevBtn.addEventListener('click', goToPrevChapter); topNextBtn.addEventListener('click', goToNextChapter); bottomPrevBtn.addEventListener('click', goToPrevChapter); bottomNextBtn.addEventListener('click', goToNextChapter); commentsList.addEventListener('click', handleCommentActions);
    closeAlertModalBtn.addEventListener('click', hideAlert); alertModal.addEventListener('click', (e) => { if (e.target === alertModal) { hideAlert(); } });
    async function initializePage() { allUsers = await window.db.getAllUsers(); currentUser = allUsers.find(user => user.username === loggedInUsername); if (!currentUser) { alert("Kullanıcı bilgileri bulunamadı."); return; } seriesList = await window.db.getAllSeries(); updateHeaderProfile(); renderCategorizedHomepage(); }
    function renderCategorizedHomepage() { homepageContent.innerHTML = ''; if (!seriesList || seriesList.length === 0) { homepageContent.innerHTML = `<section class="category-section"><h2 class="category-title">Henüz İçerik Yok</h2><p style="text-align: center;">Yönetici panelinden yeni seriler ekleyin.</p></section>`; return; } const categorizedSeries = {}; seriesList.forEach(series => { const categories = series.categories && series.categories.length > 0 ? series.categories : ['Diğer']; categories.forEach(category => { if (!categorizedSeries[category]) categorizedSeries[category] = []; if (!categorizedSeries[category].some(s => s.id === series.id)) categorizedSeries[category].push(series); }); }); const categoryOrder = Object.keys(categorizedSeries).sort(); for (const category of categoryOrder) { const sectionHTML = `<section class="category-section"><h2 class="category-title">${category}</h2><div class="book-gallery">${categorizedSeries[category].map(createSeriesCardHTML).join('')}</div></section>`; homepageContent.innerHTML += sectionHTML; } }
    function renderSearchResults(filteredList, searchTerm) { homepageContent.innerHTML = ''; const resultsHTML = `<h2 class="search-results-title">'${searchTerm}' için bulunan sonuçlar:</h2><div class="book-gallery">${filteredList.length > 0 ? filteredList.map(createSeriesCardHTML).join('') : '<p>Bu arama için sonuç bulunamadı.</p>'}</div>`; homepageContent.innerHTML = resultsHTML; }
    function createSeriesCardHTML(series) { const isVip = series.isVip || false; const userRole = currentUser.role || 'normal'; const isLocked = isVip && userRole !== 'vip' && userRole !== 'yetkili'; const vipBadgeHTML = isVip ? `<div class="vip-badge"><i class="fas fa-crown"></i>VIP</div>` : ''; const lockedClass = isLocked ? 'locked' : ''; return `<div class="book-card ${lockedClass}" data-id="${series.id}">${vipBadgeHTML}<img class="book-card-cover" src="${series.cover || 'https://via.placeholder.com/220x320.png?text=KapakYok'}" alt="${series.title}"><div class="book-card-info"><h3 class="book-card-title">${series.title}</h3><p class="book-card-author">${series.author}</p></div><button class="read-now-btn">${isLocked ? 'VIP Gerekli' : 'Bölümleri Gör'}</button></div>`; }
    function handleSearch(e) { const term = e.target.value.toLowerCase().trim(); if (term) { const filteredList = seriesList.filter(s => s.title.toLowerCase().includes(term) || s.author.toLowerCase().includes(term)); renderSearchResults(filteredList, term); } else { renderCategorizedHomepage(); } }
    function updateHeaderProfile() { profileNickname.textContent = currentUser.nickname || currentUser.username; profileAvatar.src = currentUser.profilePicture || defaultAvatar; const userRole = currentUser.role || 'normal'; roleBadgeContainer.className = `role-badge-container ${userRole}`; roleBadgeText.textContent = userRole; roleBadgeIcon.className = 'role-badge-icon fas'; switch (userRole) { case 'vip': roleBadgeIcon.classList.add('fa-crown'); break; case 'yetkili': roleBadgeIcon.classList.add('fa-user-shield'); break; case 'cezali': roleBadgeIcon.classList.add('fa-ban'); break; default: roleBadgeIcon.classList.add('fa-user'); break; } }
    function showGalleryView() { chapterView.classList.add('hidden'); homepageContent.parentElement.classList.remove('hidden'); }
    function openProfileModal() { nicknameInput.value = currentUser.nickname || currentUser.username; emailInput.value = currentUser.email; pfpPreviewImg.src = currentUser.profilePicture || defaultAvatar; profileModal.style.display = 'flex'; }
    function handlePfpPreview() { const file = pfpInput.files[0]; if (file) { const reader = new FileReader(); reader.onload = (e) => { pfpPreviewImg.src = e.target.result; }; reader.readAsDataURL(file); } }
    async function handleProfileSave(e) { e.preventDefault(); saveProfileBtn.disabled = true; saveProfileBtn.textContent = "Kaydediliyor..."; try { currentUser.nickname = nicknameInput.value; currentUser.email = emailInput.value; currentUser.profilePicture = pfpPreviewImg.src; await window.db.putUser(currentUser); updateHeaderProfile(); profileModal.style.display = 'none'; } catch (error) { console.error("Profil güncellenirken hata oluştu:", error); alert("Profil güncellenirken bir hata oluştu."); } finally { saveProfileBtn.disabled = false; saveProfileBtn.textContent = "Değişiklikleri Kaydet"; } }
    function handleGalleryClick(e) { const card = e.target.closest('.book-card'); if (!card) return; if (card.classList.contains('locked')) { showAlert('VIP Üyelik Gerekli', 'Bu seriyi görüntülemek için VIP üyeliğe sahip olmanız gerekmektedir.', 'fa-lock'); return; } const seriesId = parseInt(card.dataset.id); showChapterView(seriesId); }
    function handleChapterClick(e) { const target = e.target.closest('li'); if (target && target.dataset.chapterId) { const chapterId = parseInt(target.dataset.chapterId); const chapter = currentChapters.find(ch => ch.id === chapterId); if (chapter) { openReader(chapter); } } }
    function handleThemeChange(e) { const target = e.target.closest(".theme-btn"); if (target) { document.querySelectorAll(".theme-btn").forEach(btn => btn.classList.remove("active")); target.classList.add("active"); readerModal.classList.remove("theme-light", "theme-sepia"); if (target.id === "theme-light") { readerModal.classList.add("theme-light"); } else if (target.id === "theme-sepia") { readerModal.classList.add("theme-sepia"); } } }
    async function openReader(chapter) { currentChapter = chapter; if (!chapter.pdfFile || !(chapter.pdfFile instanceof Blob)) { showAlert("Okuma Hatası", "Bu bölüm için geçerli bir PDF dosyası yok.", "fa-file-excel"); return; } const commentTextarea = document.getElementById('comment-textarea'); const commentSubmitBtn = document.querySelector('#comment-form button[type="submit"]'); if (currentUser.role === 'cezali') { commentTextarea.placeholder = 'Cezalı olduğunuz için yorum yapma yetkiniz askıya alınmıştır.'; commentTextarea.disabled = true; commentSubmitBtn.disabled = true; } else { commentTextarea.placeholder = 'Bu bölüm hakkında bir yorum yaz...'; commentTextarea.disabled = false; commentSubmitBtn.disabled = false; } currentPDFUrl = URL.createObjectURL(chapter.pdfFile); document.getElementById('readerBookTitle').textContent = `Bölüm ${chapter.chapterNumber}: ${chapter.chapterTitle}`; document.getElementById('readerBookAuthor').textContent = seriesList.find(s => s.id === chapter.seriesId)?.title || 'Seri Bilgisi Yok'; loader.style.display = 'flex'; pdfViewerContainer.innerHTML = ''; pdfViewerContainer.appendChild(loader); readerModal.style.display = 'flex'; document.body.style.overflow = 'hidden'; setupChapterNavigation(); loadAndRenderComments(chapter.id); try { const doc = await pdfjsLib.getDocument(currentPDFUrl).promise; pdfDoc = doc; currentScale = 1.2; await renderAllPages(); } catch (err) { showAlert("PDF Yükleme Hatası", "Bölümün PDF dosyası yüklenirken bir hata oluştu: " + err.message, "fa-exclamation-triangle"); closeReader(); } }
    async function renderAllPages() { if (!pdfDoc) return; loader.style.display = 'flex'; pdfViewerContainer.innerHTML = ''; pdfViewerContainer.appendChild(loader); for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) { const canvas = document.createElement('canvas'); canvas.className = 'pdf-page-canvas'; pdfViewerContainer.appendChild(canvas); const page = await pdfDoc.getPage(pageNum); const viewport = page.getViewport({ scale: currentScale }); const context = canvas.getContext('2d'); canvas.height = viewport.height; canvas.width = viewport.width; await page.render({ canvasContext: context, viewport }).promise; } loader.style.display = 'none'; }
    function closeReader() { readerModal.style.display = 'none'; document.body.style.overflow = 'auto'; pdfViewerContainer.innerHTML = ''; if (pdfDoc) { pdfDoc.destroy(); pdfDoc = null; } if (currentPDFUrl) { URL.revokeObjectURL(currentPDFUrl); currentPDFUrl = null; } }
    function onZoomIn() { if (currentScale >= 3.0) return; currentScale += 0.25; renderAllPages(); }
    function onZoomOut() { if (currentScale <= 0.5) return; currentScale -= 0.25; renderAllPages(); }
    function setupChapterNavigation() { const currentIndex = currentChapters.findIndex(ch => ch.id === currentChapter.id); const prevChapter = currentChapters[currentIndex - 1]; const nextChapter = currentChapters[currentIndex + 1]; topPrevBtn.disabled = !prevChapter; topNextBtn.disabled = !nextChapter; bottomPrevBtn.disabled = !prevChapter; bottomNextBtn.disabled = !nextChapter; }
    function goToPrevChapter() { const currentIndex = currentChapters.findIndex(ch => ch.id === currentChapter.id); const prevChapter = currentChapters[currentIndex - 1]; if (prevChapter) { closeReader(); openReader(prevChapter); } }
    function goToNextChapter() { const currentIndex = currentChapters.findIndex(ch => ch.id === currentChapter.id); const nextChapter = currentChapters[currentIndex + 1]; if (nextChapter) { closeReader(); openReader(nextChapter); } }
    async function loadAndRenderComments(chapterId) { commentUserAvatar.src = currentUser.profilePicture || defaultAvatar; commentsList.innerHTML = ''; const comments = await window.db.getCommentsByChapterId(chapterId); const isCurrentUserModerator = currentUser.role === 'yetkili'; if (comments.length === 0) { commentsList.innerHTML = '<p style="text-align:center; color: var(--reader-text-secondary);">Henüz hiç yorum yapılmamış. İlk yorumu sen yap!</p>'; return; } comments.sort((a,b) => b.timestamp - a.timestamp).forEach(comment => { const commenter = allUsers.find(u => u.username === comment.username); const isCommenterModerator = commenter && commenter.role === 'yetkili'; let authorTagHTML = isCommenterModerator ? '<span class="author-tag yetkili">Yetkili</span>' : ''; let deleteButtonHTML = isCurrentUserModerator ? `<button class="delete-comment-btn" data-id="${comment.id}" title="Yorumu Sil"><i class="fas fa-trash-alt"></i></button>` : ''; const spoilerClass = comment.isSpoiler ? 'is-spoiler' : ''; const commentContentHTML = `<p class="comment-text ${spoilerClass}" tabindex="0">${comment.commentText}</p>`; const commentHTML = `<div class="comment"><img src="${comment.avatar || defaultAvatar}" alt="avatar" class="comment-avatar"><div class="comment-body"><div><span class="comment-author">${comment.username}</span> ${authorTagHTML} <span class="comment-date">${new Date(comment.timestamp).toLocaleString('tr-TR')}</span></div> ${commentContentHTML} ${deleteButtonHTML}</div></div>`; commentsList.innerHTML += commentHTML; }); }
    async function handleCommentSubmit(e) { e.preventDefault(); if (currentUser.role === 'cezali') { showAlert('Yorum Yapma Engellendi', 'Cezalı olduğunuz için yorum yapma yetkiniz askıya alınmıştır.', 'fa-ban'); return; } const commentText = commentTextarea.value.trim(); const isSpoiler = document.getElementById('spoiler-checkbox').checked; if (!commentText || !currentChapter) return; const newComment = { chapterId: currentChapter.id, username: currentUser.nickname || currentUser.username, avatar: currentUser.profilePicture, commentText: commentText, timestamp: new Date().getTime(), isSpoiler: isSpoiler }; try { await window.db.putComment(newComment); document.getElementById('comment-form').reset(); await loadAndRenderComments(currentChapter.id); } catch (error) { console.error("Yorum gönderilirken hata:", error); showAlert('Yorum Gönderilemedi', 'Yorumunuzu gönderirken bir hata oluştu.', 'fa-exclamation-circle'); } }
    async function handleCommentActions(e) { const deleteButton = e.target.closest('.delete-comment-btn'); const spoilerBox = e.target.closest('.is-spoiler'); if (deleteButton) { const commentId = parseInt(deleteButton.dataset.id); if (confirm("Bu yorumu kalıcı olarak silmek istediğinizden emin misiniz?")) { try { await window.db.deleteComment(commentId); await loadAndRenderComments(currentChapter.id); } catch (error) { console.error("Yorum silinirken hata:", error); showAlert('Yorum Silinemedi', 'Yorumu silerken bir hata oluştu.', 'fa-exclamation-circle'); } } } else if (spoilerBox) { spoilerBox.classList.toggle('revealed'); } }
    function showAlert(title, message, iconClass = 'fa-info-circle') { alertTitle.textContent = title; alertMessage.textContent = message; alertIcon.className = `fas ${iconClass}`; alertModal.style.display = 'flex'; }
    function hideAlert() { alertModal.style.display = 'none'; }
    
    // Sayfayı Başlat
    initializePage();
});