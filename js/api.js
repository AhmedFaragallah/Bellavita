if (typeof API_URL === 'undefined') {
    var API_URL = '/api';
}
window.API_URL = API_URL;

if (typeof window.api === 'undefined') {
    window.api = {
        async get(endpoint) {
            if (window.location.protocol === 'file:') {
                console.error('Cannot fetch from file:// protocol');
                return null;
            }
            try {
                const response = await fetch(`${API_URL}${endpoint}`);
                if (!response.ok) throw new Error('Network response was not ok');
                return await response.json();
            } catch (error) {
                console.error('Fetch error:', error);
                return null;
            }
        },

        async post(endpoint, data) {
            if (window.location.protocol === 'file:') {
                alert('خطأ: يرجى تشغيل السيرفر أولاً وفتح الموقع من خلال المتصفح عبر http://localhost:3000\nلا يمكن تشغيل الموقع بفتحه كملف مباشر.');
                return { error: 'يرجى استخدام السيرفر' };
            }
            try {
                const response = await fetch(`${API_URL}${endpoint}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });
                if (!response.ok) {
                    const err = await response.json();
                    return { error: err.error || 'خطأ في الاتصال' };
                }
                return await response.json();
            } catch (error) {
                console.error('Post error:', error);
                return { error: 'فشل الاتصال بالسيرفر. تأكد من تشغيل node server.js' };
            }
        },

        async put(endpoint, data) {
            if (window.location.protocol === 'file:') return { error: 'Protocol error' };
            try {
                const response = await fetch(`${API_URL}${endpoint}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if (response.ok) return await response.json();
                
                // If server returns error (e.g. 405 Method Not Allowed), try POST fallback
                console.warn("PUT failed or not allowed, trying POST fallback...");
            } catch (error) {
                console.error('PUT error, trying POST fallback:', error);
            }

            // POST Fallback for shared hosting
            return this.post(`${endpoint}/update`, data);
        },

        async upload(endpoint, formData, method = 'POST') {
            if (window.location.protocol === 'file:') return { error: 'Protocol error' };
            try {
                // If method is PUT, we might need a fallback for uploads too
                let targetEndpoint = endpoint;
                let targetMethod = method;
                
                if (method === 'PUT') {
                    // Try PUT first
                    const response = await fetch(`${API_URL}${endpoint}`, {
                        method: 'PUT',
                        body: formData
                    });
                    if (response.ok) return await response.json();
                    
                    // Fallback
                    targetEndpoint = `${endpoint}/update`;
                    targetMethod = 'POST';
                }

                const response = await fetch(`${API_URL}${targetEndpoint}`, {
                    method: targetMethod,
                    body: formData
                });
                const result = await response.json();
                if (!response.ok) return { error: result.error || 'فشل العملية' };
                return result;
            } catch (error) {
                console.error('Upload error:', error);
                return { error: 'عطل في الاتصال بالسيرفر' };
            }
        },

        async delete(endpoint) {
            if (window.location.protocol === 'file:') return { error: 'Protocol error' };
            try {
                const response = await fetch(`${API_URL}${endpoint}`, {
                    method: 'DELETE'
                });
                if (response.ok) return await response.json();
                console.warn("DELETE failed, trying POST fallback...");
            } catch (error) {
                console.error('DELETE error, trying POST fallback:', error);
            }

            // POST Fallback for shared hosting
            return this.post(`${endpoint}/delete`, {});
        },

        // Session Helpers
        getUser() {
            try {
                const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
                if (!userStr || userStr === 'undefined' || userStr === 'null' || userStr === '[object Object]') return null;
                return JSON.parse(userStr);
            } catch (e) {
                console.error('[Auth] Storage parse error:', e);
                return null;
            }
        },

        setUser(user, remember = false) {
            if (!user) return;
            const userStr = JSON.stringify(user);
            if (remember) {
                localStorage.setItem('user', userStr);
                sessionStorage.removeItem('user'); // Ensure consistency
            } else {
                sessionStorage.setItem('user', userStr);
                localStorage.removeItem('user'); // Ensure consistency
            }
        },

        isAdmin() {
            const user = this.getUser();
            if (!user) return false;
            
            const role = (user.role || '').toLowerCase().trim();
            const isAdminFlag = user.isAdmin === true || user.isAdmin === 1 || user.isAdmin === '1' || user.isAdmin === 'true';
            
            // Comprehensive permission check
            let perms = user.permissions;
            if (typeof perms === 'string') {
                try {
                    if (perms.startsWith('[') || perms.startsWith('{')) {
                        perms = JSON.parse(perms);
                    }
                } catch(e) { 
                    console.error('[Auth] Permissions parse error:', e);
                }
            }
            
            // Admin if has "all" perm, "admin" role, "isAdmin" flag, OR ANY individual perm_...
            const hasAllPerm = Array.isArray(perms) && (perms.includes('all') || perms.includes('*'));
            const hasAnyPerm = (typeof perms === 'object' && perms !== null && !Array.isArray(perms) && Object.entries(perms).some(([k, v]) => k.startsWith('perm_') && v === true));
            const hasAdminRole = role === 'admin' || role === 'manager' || role === 'owner';
            
            const result = !!(isAdminFlag || hasAdminRole || hasAllPerm || hasAnyPerm);
            
            console.log('[Auth Check] isAdmin:', { email: user.email, role, isAdminFlag, hasAnyPerm, result });
            return result;
        },

        isDoctor() {
            const user = this.getUser();
            if (!user) return false;
            
            const role = (user.role || '').toLowerCase().trim();
            const isDoctorFlag = user.isDoctor === true || user.isDoctor === 1 || user.isDoctor === '1' || user.isDoctor === 'true';
            const hasDoctorRole = ['doctor', 'ophthalmologist', 'specialist', 'surgeon', 'physician'].includes(role);
            
            const result = !!(isDoctorFlag || hasDoctorRole);
            console.log('[Auth Check] isDoctor:', { email: user.email, role, isDoctorFlag, result });
            return result;
        },

        // Immediate Auth & RBAC Check
        // Immediate Auth & RBAC Check
        checkAccess(type = 'admin') {
            const user = this.getUser();
            
            // Allow Admins to access both Admin and Doctor areas
            const isAuthorized = (type === 'admin') 
                ? this.isAdmin() 
                : (this.isDoctor() || this.isAdmin());
            
            if (!user) {
                console.warn(`[Auth] No user found in storage. Redirecting to login... (Target: ${type})`);
                const currentFile = window.location.pathname.split('/').pop() || 'index.html';
                window.location.href = `login.html?redirect=${currentFile}`;
                // Halt execution immediately
                throw new Error('Unauthorized');
            }

            if (!isAuthorized) {
                console.warn(`[Auth] Access Denied for ${user.email} (Role: ${user.role}) trying to access ${type} area.`);
                window.location.href = 'access-denied.html';
                // Halt execution immediately
                throw new Error('Forbidden');
            }

            console.log(`[Auth] Access Granted to ${type} area for ${user.email}`);
            window.user = user;
            return true;
        },

        checkAdmin() { return this.checkAccess('admin'); },
        checkDoctor() { return this.checkAccess('doctor'); },

        clearUser() {
            localStorage.removeItem('user');
            sessionStorage.removeItem('user');
        },

        logout() {
            this.clearUser();
            window.location.href = 'login.html';
        },

        // Redirect Helpers
        saveReturnUrl() {
            const current = window.location.href;
            if (!current.includes('login.html') && !current.includes('register')) {
                localStorage.setItem('returnUrl', current);
                console.log('Return URL saved:', current);
            }
        },

        getReturnUrl() {
            const url = localStorage.getItem('returnUrl');
            localStorage.removeItem('returnUrl'); // Clear it so it doesn't persist forever
            return url;
        }
    };
}

// Global error handling for debugging
window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error('Global Error Catch:', msg, 'at', url, 'line:', lineNo);
    // Auto-hide loader on error to prevent being stuck
    const loader = document.getElementById('premium-loader');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 100);
    }
    return false;
};

// Global error handling for fetch failures
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled Promise Rejection:', event.reason);
    if (event.reason && event.reason.name === 'TypeError' && event.reason.message === 'Failed to fetch') {
        alert('خطأ في الاتصال بالسيرفر!\n\nيرجى التأكد من:\n1. تشغيل ملف run_server.bat\n2. فتح الموقع عبر الرابط http://localhost:3000 وليس بفتح الملف مباشرة.');
    }
});
