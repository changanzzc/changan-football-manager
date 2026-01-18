/**
 * 长安众志诚足球队管理系统 - API调用模块
 * 将LocalStorage替换为服务器API调用
 */

const API_BASE = '/api';

// 通用API请求函数
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: '请求失败' }));
            throw new Error(error.error || '请求失败');
        }
        
        return await response.json();
    } catch (err) {
        console.error('API请求失败:', err);
        throw err;
    }
}

// ============ 球员管理 ============
const PlayersAPI = {
    getAll() {
        return apiRequest('/players');
    },
    
    get(id) {
        return apiRequest(`/players/${id}`);
    },
    
    create(data) {
        return apiRequest('/players', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    update(id, data) {
        return apiRequest(`/players/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(id) {
        return apiRequest(`/players/${id}`, {
            method: 'DELETE'
        });
    }
};

// ============ 比赛管理 ============
const MatchesAPI = {
    getAll() {
        return apiRequest('/matches');
    },
    
    create(data) {
        return apiRequest('/matches', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    update(id, data) {
        return apiRequest(`/matches/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(id) {
        return apiRequest(`/matches/${id}`, {
            method: 'DELETE'
        });
    }
};

// ============ 财务管理 ============
const FinanceAPI = {
    getAll() {
        return apiRequest('/finance');
    },
    
    create(data) {
        return apiRequest('/finance', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    update(id, data) {
        return apiRequest(`/finance/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(id) {
        return apiRequest(`/finance/${id}`, {
            method: 'DELETE'
        });
    }
};

// ============ 考勤管理 ============
const AttendanceAPI = {
    getAll() {
        return apiRequest('/attendance');
    },
    
    create(data) {
        return apiRequest('/attendance', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

// ============ 数据管理 ============
const DataAPI = {
    export() {
        return apiRequest('/export');
    },
    
    import(data) {
        return apiRequest('/import', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    reset() {
        return apiRequest('/reset', {
            method: 'POST'
        });
    },
    
    getStats() {
        return apiRequest('/stats');
    }
};

// ============ 通知显示 ============
function showNotification(message) {
    // 移除已存在的通知
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #1a1a2e, #16213e);
        color: #ffffff;
        padding: 15px 25px;
        border-radius: 12px;
        font-weight: 600;
        z-index: 2000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        border: 1px solid rgba(255,255,255,0.1);
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// 导出所有API
window.PlayersAPI = PlayersAPI;
window.MatchesAPI = MatchesAPI;
window.FinanceAPI = FinanceAPI;
window.AttendanceAPI = AttendanceAPI;
window.DataAPI = DataAPI;
window.showNotification = showNotification;
