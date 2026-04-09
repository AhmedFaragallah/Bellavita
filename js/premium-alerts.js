/**
 * Premium Alerts System - Bella Vita
 * Tier-Aware Version (Silver, Gold, Diamond)
 */

window.getTierTheme = function() {
    if (document.body.classList.contains('tier-diamond')) {
        return {
            name: 'diamond',
            color: '#B9F2FF',
            icon: 'fa-gem',
            glow: 'rgba(185, 242, 255, 0.4)',
            bg: 'rgba(10, 20, 30, 0.95)'
        };
    } else if (document.body.classList.contains('tier-silver')) {
        return {
            name: 'silver',
            color: '#C0C0C0',
            icon: 'fa-award',
            glow: 'rgba(192, 192, 192, 0.3)',
            bg: 'rgba(20, 20, 20, 0.95)'
        };
    } else {
        // Default Gold
        return {
            name: 'gold',
            color: '#D4AF37',
            icon: 'fa-crown',
            glow: 'rgba(212, 175, 55, 0.3)',
            bg: 'rgba(10, 10, 10, 0.95)'
        };
    }
};

window.showPremiumAlert = function(title, message, type = 'info') {
    return new Promise((resolve) => {
        const theme = window.getTierTheme();
        const existing = document.getElementById('premium-alert-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'premium-alert-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(8px);
            z-index: 9999; display: flex; align-items: center; justify-content: center;
            opacity: 0; transition: opacity 0.3s ease; direction: rtl;
        `;

        let icon = theme.icon;
        let color = theme.color;
        
        if (type === 'success') { icon = 'fa-check-circle'; color = '#2ecc71'; }
        else if (type === 'error') { icon = 'fa-exclamation-circle'; color = '#e74c3c'; }
        else if (type === 'warning') { icon = 'fa-exclamation-triangle'; color = '#f39c12'; }

        const modal = document.createElement('div');
        modal.style.cssText = `
            background: ${theme.bg}; border: 1px solid ${color}33;
            border-radius: 20px; padding: 40px; max-width: 420px; width: 90%;
            text-align: center; transform: scale(0.9); transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            box-shadow: 0 15px 50px rgba(0,0,0,0.8), 0 0 20px ${theme.glow}11;
            font-family: 'Outfit', 'El Messiri', sans-serif;
            position: relative; overflow: hidden;
        `;

        // Add tier-specific shimmer for Diamond
        if (theme.name === 'diamond') {
            const shimmer = document.createElement('div');
            shimmer.style.cssText = `
                position: absolute; inset: 0; pointer-events: none;
                background: linear-gradient(110deg, transparent 40%, rgba(185, 242, 255, 0.05) 50%, transparent 60%);
                background-size: 200% 100%; animation: diamond-shimmer 3s infinite linear;
            `;
            modal.appendChild(shimmer);
        }

        modal.innerHTML += `
            <div style="width: 80px; height: 80px; background: ${color}11; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 25px; border: 1px solid ${color}22;">
                <i class="fas ${icon}" style="font-size: 2.5rem; color: ${color}; filter: drop-shadow(0 0 10px ${color}44);"></i>
            </div>
            <h3 style="margin: 0 0 15px 0; color: #fff; font-size: 1.6rem; font-weight: 700;">${title}</h3>
            <p style="color: #bbb; line-height: 1.7; margin-bottom: 30px; font-size: 1.05rem;">${message}</p>
            <button id="premium-alert-ok" style="
                background: ${color}; color: ${color === '#B9F2FF' || color === '#C0C0C0' ? '#000' : '#000'}; 
                border: none; padding: 14px 35px;
                border-radius: 12px; font-weight: 700; font-size: 1.1rem; cursor: pointer;
                transition: all 0.3s ease; width: 100%;
                box-shadow: 0 5px 15px ${color}33;
            ">حسناً</button>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            modal.style.transform = 'scale(1)';
        });

        const closeAlert = () => {
            overlay.style.opacity = '0';
            modal.style.transform = 'scale(0.9)';
            setTimeout(() => { overlay.remove(); resolve(); }, 300);
        };

        const btn = document.getElementById('premium-alert-ok');
        btn.addEventListener('click', closeAlert);
        btn.addEventListener('mouseover', () => {
            btn.style.transform = 'translateY(-3px)';
            btn.style.boxShadow = `0 8px 20px ${color}55`;
        });
        btn.addEventListener('mouseout', () => {
            btn.style.transform = 'translateY(0)';
            btn.style.boxShadow = `0 5px 15px ${color}33`;
        });
    });
};

window.showPremiumConfirm = function(title, message, confirmText = 'تأكيد', cancelText = 'إلغاء') {
    return new Promise((resolve) => {
        const theme = window.getTierTheme();
        const existing = document.getElementById('premium-alert-overlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'premium-alert-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(15px);
            z-index: 9999; display: flex; align-items: center; justify-content: center;
            opacity: 0; transition: opacity 0.4s ease; direction: rtl;
        `;

        const color = theme.color;
        const modal = document.createElement('div');
        modal.style.cssText = `
            background: ${theme.bg}; border: 1px solid ${color}22;
            border-radius: 24px; padding: 45px; max-width: 460px; width: 90%;
            text-align: center; transform: scale(0.8) translateY(20px); 
            transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            box-shadow: 0 20px 60px rgba(0,0,0,0.9), 0 0 30px ${theme.glow}08;
            font-family: 'Outfit', 'El Messiri', sans-serif;
            position: relative; overflow: hidden;
        `;

        if (theme.name === 'diamond') {
            const shimmer = document.createElement('div');
            shimmer.style.cssText = `
                position: absolute; inset: 0; pointer-events: none;
                background: linear-gradient(110deg, transparent 40%, rgba(185, 242, 255, 0.05) 50%, transparent 60%);
                background-size: 200% 100%; animation: diamond-shimmer 3s infinite linear;
            `;
            modal.appendChild(shimmer);
        }

        // Tier Icon or Question
        const isWelcome = title.includes('مرحباً');
        const iconClass = isWelcome ? theme.icon : 'fa-question-circle';

        modal.innerHTML += `
            <div style="width: 90px; height: 90px; background: ${color}08; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 30px; border: 1px solid ${color}15; box-shadow: 0 0 20px ${color}05;">
                <i class="fas ${iconClass}" style="font-size: 3rem; color: ${color}; filter: drop-shadow(0 0 15px ${color}66);"></i>
            </div>
            <h3 style="margin: 0 0 15px 0; color: #fff; font-size: 1.8rem; font-weight: 700; background: linear-gradient(to bottom, #fff, #bbb); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${title}</h3>
            <p style="color: rgba(255,255,255,0.7); line-height: 1.8; margin-bottom: 35px; font-size: 1.1rem;">${message}</p>
            <div style="display: flex; gap: 15px;">
                <button id="premium-confirm-btn" style="
                    background: ${color}; color: #000; border: none; padding: 15px 30px;
                    border-radius: 14px; font-weight: 700; font-size: 1.1rem; cursor: pointer;
                    flex: 1.4; transition: all 0.3s ease; box-shadow: 0 5px 15px ${color}33;
                ">${confirmText}</button>
                <button id="premium-cancel-btn" style="
                    background: rgba(255,255,255,0.05); color: #fff; border: 1px solid rgba(255,255,255,0.1);
                    padding: 15px 25px; border-radius: 14px; font-weight: 500; font-size: 1rem; cursor: pointer;
                    flex: 1; transition: all 0.3s ease;
                ">${cancelText}</button>
            </div>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            modal.style.transform = 'scale(1) translateY(0)';
        });

        const handleClose = (result) => {
            overlay.style.opacity = '0';
            modal.style.transform = 'scale(0.8) translateY(20px)';
            setTimeout(() => { overlay.remove(); resolve(result); }, 400);
        };

        document.getElementById('premium-confirm-btn').addEventListener('click', () => handleClose(true));
        document.getElementById('premium-cancel-btn').addEventListener('click', () => handleClose(false));

        const cBtn = document.getElementById('premium-confirm-btn');
        cBtn.addEventListener('mouseover', () => {
            cBtn.style.transform = 'translateY(-3px)';
            cBtn.style.boxShadow = `0 8px 25px ${color}55`;
        });
        cBtn.addEventListener('mouseout', () => {
            cBtn.style.transform = 'translateY(0)';
            cBtn.style.boxShadow = `0 5px 15px ${color}33`;
        });
    });
};

// Add diamond-shimmer keyframes if not present
if (!document.getElementById('premium-alerts-styles')) {
    const style = document.createElement('style');
    style.id = 'premium-alerts-styles';
    style.textContent = `
        @keyframes diamond-shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }
    `;
    document.head.appendChild(style);
}
