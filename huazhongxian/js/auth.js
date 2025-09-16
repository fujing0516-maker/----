// 真实的认证功能 - 对接后端API
class AuthManager {
    constructor() {
        this.baseURL = 'http://localhost:8080/api';
        this.init();
    }

    init() {
        // 检查是否已登录
        this.checkLoginStatus();
        
        // 绑定表单提交事件
        this.bindFormEvents();
    }

    checkLoginStatus() {
        const token = localStorage.getItem('token');
        const currentUser = localStorage.getItem('currentUser');
        
        if (token && currentUser) {
            this.updateUIForLoggedInUser(JSON.parse(currentUser));
        }
    }

    bindFormEvents() {
        // 登录表单
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin(e.target);
            });
        }

        // 注册表单
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister(e.target);
            });
        }
    }

    async handleLogin(form) {
        const username = form.usernameOrEmail.value;
        const password = form.password.value;
        const remember = form.remember.checked;

        // 验证
        if (!username || !password) {
            this.showMessage('请填写用户名和密码', 'error');
            return;
        }

        try {
            this.setLoading(true, '登录中...');

            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    usernameOrEmail: username,
                    password: password
                })
            });

            const data = await response.json();

            if (data && data.success) {
                const authData = data.data || {};
                localStorage.setItem('token', authData.token || '');
                const userPayload = {
                    username: authData.username || form.usernameOrEmail.value,
                    email: authData.email || ''
                };
                localStorage.setItem('currentUser', JSON.stringify(userPayload));

                this.showMessage(data.message || '登录成功！正在跳转...', 'success');

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                this.showMessage((data && data.message) || '登录失败，请检查用户名和密码', 'error');
            }
        } catch (error) {
            console.error('登录错误:', error);
            this.showMessage('网络错误，请稍后重试', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    async handleRegister(form) {
        const username = form.username?.value;
        const email = form.email?.value;
        const password = form.password.value;
        const confirmPassword = form.confirmPassword.value;
        const phone = form.phone?.value;
        const nickname = form.nickname?.value;

        // 验证
        if (!username || !email || !password || !confirmPassword) {
            this.showMessage('请填写所有必填项', 'error');
            return;
        }

        if (!this.validateEmail(email)) {
            this.showMessage('请输入正确的邮箱地址', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showMessage('两次输入的密码不一致', 'error');
            return;
        }

        if (password.length < 8) {
            this.showMessage('密码长度至少8位', 'error');
            return;
        }

        if (phone && !this.validatePhone(phone)) {
            this.showMessage('请输入正确的手机号码', 'error');
            return;
        }

        try {
            this.setLoading(true, '注册中...');

            const response = await fetch(`${this.baseURL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password,
                    nickname: nickname || username,
                    phone: phone || null
                })
            });

            const data = await response.json();

            if (data && data.success) {
                this.showMessage(data.message || '注册成功！正在跳转到登录页面...', 'success');

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                this.showMessage((data && data.message) || '注册失败，请稍后重试', 'error');
            }
        } catch (error) {
            console.error('注册错误:', error);
            this.showMessage('网络错误，请稍后重试', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    validatePhone(phone) {
        return /^1[3-9]\d{9}$/.test(phone);
    }

    showMessage(message, type) {
        const messageEl = document.getElementById(type === 'error' ? 'errorMessage' : 'successMessage');
        if (messageEl) {
            messageEl.textContent = message;
            messageEl.style.display = 'block';
            
            setTimeout(() => {
                messageEl.style.display = 'none';
            }, 5000);
        }
    }

    setLoading(isLoading, text = '处理中...') {
        const btn = document.querySelector('.login-btn') || document.querySelector('.register-btn');
        if (btn) {
            const btnText = document.getElementById('btnText');
            if (isLoading) {
                btn.disabled = true;
                btnText.innerHTML = `<span class="loading"></span>${text}`;
            } else {
                btn.disabled = false;
                btnText.textContent = btn.classList.contains('login-btn') ? '登录' : '注册';
            }
        }
    }

    updateUIForLoggedInUser(user) {
        // 更新首页导航栏显示
        const authButtons = document.querySelector('.auth-buttons');
        if (authButtons && !document.querySelector('.user-info')) {
            authButtons.innerHTML = `
                <div class="user-info" style="display: flex; align-items: center; gap: 10px;">
                    <span style="color: #8e2c24; font-size: 14px;">欢迎，${user.nickname || user.username}</span>
                    <button onclick="authManager.logout()" class="logout-btn" style="
                        padding: 6px 12px;
                        background: transparent;
                        border: 1px solid #8e2c24;
                        border-radius: 15px;
                        color: #8e2c24;
                        font-size: 12px;
                        cursor: pointer;
                    ">退出</button>
                </div>
            `;
        }
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        window.location.reload();
    }

    // 获取当前用户的token
    getToken() {
        return localStorage.getItem('token');
    }

    // 检查是否已登录
    isLoggedIn() {
        return !!this.getToken();
    }

    // 获取当前用户信息
    getCurrentUser() {
        const userStr = localStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    }
}

// 全局实例
const authManager = new AuthManager();

// 密码强度检查
function checkPasswordStrength(password) {
    const strengthEl = document.getElementById('passwordStrength');
    if (!strengthEl) return;

    let strength = 'weak';
    let text = '弱';

    if (password.length >= 8) {
        const hasLetter = /[a-zA-Z]/.test(password);
        const hasNumber = /\d/.test(password);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        if (hasLetter && hasNumber && hasSpecial) {
            strength = 'strong';
            text = '强';
        } else if ((hasLetter && hasNumber) || (hasLetter && hasSpecial) || (hasNumber && hasSpecial)) {
            strength = 'medium';
            text = '中';
        }
    }

    strengthEl.textContent = `密码强度：${text}`;
    strengthEl.className = `password-strength ${strength}`;
}

// 绑定密码输入事件
const passwordInput = document.getElementById('password');
if (passwordInput) {
    passwordInput.addEventListener('input', (e) => {
        checkPasswordStrength(e.target.value);
    });
}

// 页面加载完成后的初始化
document.addEventListener('DOMContentLoaded', () => {
    // 确保authManager已初始化
    if (typeof authManager !== 'undefined') {
        authManager.checkLoginStatus();
    }
});