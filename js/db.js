// js/db.js
const DB_NAME = 'BiblioTechDB_Manga_Final';
const DB_VERSION = 2; // YENİ TABLO EKLEDİĞİMİZ İÇİN VERSİYONU ARTIRIYORUZ
const STORES = {
    series: 'series',
    chapters: 'chapters',
    users: 'users',
    comments: 'comments' // YENİ: Yorumlar için tablo
};

let db;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = (event) => reject(`Veritabanı hatası: ${event.target.error.message}`);
        request.onsuccess = (event) => { db = event.target.result; resolve(db); };
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORES.series)) db.createObjectStore(STORES.series, { keyPath: 'id' });
            if (!db.objectStoreNames.contains(STORES.users)) db.createObjectStore(STORES.users, { keyPath: 'id' });
            if (!db.objectStoreNames.contains(STORES.chapters)) {
                const chapterStore = db.createObjectStore(STORES.chapters, { keyPath: 'id', autoIncrement: true });
                chapterStore.createIndex('seriesId_idx', 'seriesId', { unique: false });
            }
            // YENİ: Yorumlar tablosunu ve index'ini oluştur
            if (!db.objectStoreNames.contains(STORES.comments)) {
                const commentStore = db.createObjectStore(STORES.comments, { keyPath: 'id', autoIncrement: true });
                commentStore.createIndex('chapterId_idx', 'chapterId', { unique: false });
            }
        };
    });
}

function putData(storeName, data) { /* ... Değişiklik yok ... */ }
function getAllData(storeName) { /* ... Değişiklik yok ... */ }
function deleteData(storeName, key) { /* ... Değişiklik yok ... */ }
function getChaptersBySeriesId(seriesId) { /* ... Değişiklik yok ... */ }

// YENİ: Yorumları bölüme göre getiren fonksiyon
function getCommentsByChapterId(chapterId) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORES.comments], 'readonly');
        const store = transaction.objectStore(STORES.comments);
        const index = store.index('chapterId_idx');
        const request = index.getAll(chapterId);
        request.onsuccess = () => resolve(request.result);
        request.onerror = (event) => reject(`Yorumlar alınamadı: ${event.target.error}`);
    });
}

window.db = {
    initDB,
    // ... Diğer tüm fonksiyonlar aynı ...
    putSeries: (data) => putData(STORES.series, data),
    getAllSeries: () => getAllData(STORES.series),
    deleteSeries: (key) => deleteData(STORES.series, key),
    putChapter: (data) => putData(STORES.chapters, data),
    getChaptersBySeriesId: getChaptersBySeriesId,
    deleteChapter: (key) => deleteData(STORES.chapters, key),
    putUser: (data) => putData(STORES.users, data),
    getAllUsers: () => getAllData(STORES.users),
    deleteUser: (key) => deleteData(STORES.users, key),
    putComment: (data) => putData(STORES.comments, data),
    getCommentsByChapterId: getCommentsByChapterId,

    // YENİ: Yorum silme fonksiyonu
    deleteComment: (key) => deleteData(STORES.comments, key)
};

// Değişmeyen fonksiyonların tam hali
function putData(storeName, data) { return new Promise((resolve, reject) => { const transaction = db.transaction([storeName], 'readwrite'); transaction.oncomplete = () => resolve(); transaction.onerror = (event) => reject(`İşlem hatası: ${event.target.error}`); const store = transaction.objectStore(storeName); store.put(data); }); }
function getAllData(storeName) { return new Promise((resolve, reject) => { const request = db.transaction([storeName], 'readonly').objectStore(storeName).getAll(); request.onsuccess = () => resolve(request.result); request.onerror = (event) => reject(`Veri alınamadı: ${event.target.error}`); }); }
function deleteData(storeName, key) { return new Promise((resolve, reject) => { const request = db.transaction([storeName], 'readwrite').objectStore(storeName).delete(key); request.onsuccess = () => resolve(); request.onerror = (event) => reject(`Veri silinemedi: ${event.target.error}`); }); }
function getChaptersBySeriesId(seriesId) { return new Promise((resolve, reject) => { const request = db.transaction([STORES.chapters], 'readonly').objectStore(STORES.chapters).index('seriesId_idx').getAll(seriesId); request.onsuccess = () => resolve(request.result); request.onerror = (event) => reject(`Bölümler alınamadı: ${event.target.error}`); }); }