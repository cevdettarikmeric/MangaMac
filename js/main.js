document.addEventListener('DOMContentLoaded', async () => {

    try {
        await window.db.initDB();
    } catch (error) {
        console.error("Veritabanı başlatılırken kritik bir hata oluştu:", error);
        document.querySelectorAll('form').forEach(form => form.style.display = 'none');
        document.querySelectorAll('.form-wrapper').forEach(wrapper => {
            wrapper.innerHTML = "<h2>Hata</h2><p>Veritabanı yüklenemedi. Lütfen tarayıcı ayarlarınızı kontrol edin ve sayfayı yenileyin.</p>";
        });
        return;
    }

    const loginWrapper = document.getElementById('login-form-wrapper');
    if (loginWrapper) {
        const showLogin = document.getElementById('show-login');
        const showRegister = document.getElementById('show-register');
        const registerWrapper = document.getElementById('register-form-wrapper');
        showLogin.addEventListener('click', (e) => { e.preventDefault(); loginWrapper.classList.remove('hidden'); registerWrapper.classList.add('hidden'); });
        showRegister.addEventListener('click', (e) => { e.preventDefault(); registerWrapper.classList.remove('hidden'); loginWrapper.classList.add('hidden'); });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('regUsername').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const registerError = document.getElementById('registerError');
            const registerSuccess = document.getElementById('registerSuccess');

            try {
                const allUsers = await window.db.getAllUsers();
                const userExists = allUsers.some(user => user.username === username);

                if (userExists) {
                    registerError.textContent = 'Bu kullanıcı adı zaten alınmış!';
                    registerSuccess.textContent = '';
                } else {
                    const newUser = { 
                    id: Date.now(), 
                    username, 
                    email, 
                    password, 
                    nickname: username, 
                    profilePicture: null,
                    role: 'normal'
                    };
                    await window.db.putUser(newUser);
                    
                    registerSuccess.textContent = 'Başarıyla kayıt oldunuz! Giriş yapabilirsiniz.';
                    registerError.textContent = '';
                    registerForm.reset();
                    setTimeout(() => document.getElementById('show-login').click(), 1500);
                }
            } catch (error) {
                registerError.textContent = 'Kayıt sırasında bir hata oluştu.';
                console.error("Kayıt hatası:", error);
            }
        });
    }

    const userLoginForm = document.getElementById('userLoginForm');
    if (userLoginForm) {
        userLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('userUsername').value;
            const pass = document.getElementById('userPassword').value;
            const userError = document.getElementById('userError');

            try {
                const allUsers = await window.db.getAllUsers();
                const foundUser = allUsers.find(user => user.username === username && user.password === pass);

                if (foundUser) {
                    sessionStorage.setItem('loggedInUser', username);
                    window.location.href = 'user.html';
                } else {
                    userError.textContent = 'Kullanıcı adı veya şifre hatalı!';
                }
            } catch (error) {
                userError.textContent = 'Giriş sırasında bir hata oluştu.';
                console.error("Giriş hatası:", error);
            }
        });
    }

    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('adminUsername').value;
            const pass = document.getElementById('adminPassword').value;
            if (username === 'admin' && pass === 'admin123') {
                sessionStorage.setItem('loggedInUser', 'admin');
                window.location.href = 'admin.html';
            } else {
                document.getElementById('adminError').textContent = 'Admin bilgileri hatalı!';
            }
        });
    }
});