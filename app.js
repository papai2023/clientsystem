/**
 * NICMS Mock Backend & Application Logic
 * Handles authentication, data persistence (localStorage), and business logic.
 */

// --- Constants & Config ---
const ROLES = {
    CORE_TEAM: 'core_team',
    SUPERVISOR: 'supervisor',
    ASSESSOR: 'assessment_officer',
    INTERVENOR: 'intervention_officer',
    WELFARE: 'welfare_officer',
    FOLLOWUP: 'followup_officer'
};

const COUNTIES = [
    "Nairobi",
    "Nakuru",
    "Kiambu",
    "Bomet",
    "Kisii",
    "Migori",
    "Kakamega",
    "Busia",
    "Bungoma",
    "Transnzoia",
    "Nandi",
    "Kericho",
    "Muranga",
    "Machakos",
    "Kajiado",
    "Taita Taveta",
    "Kitui",
    "Makueni",
    "Kilifi",
    "Kwale"
];

// Mock Users
const USERS = [
    { id: 1, username: 'admin', password: 'password', role: ROLES.CORE_TEAM, name: 'Dr. Admin', county: 'All' },
    { id: 2, username: 'supervisor', password: 'password', role: ROLES.SUPERVISOR, name: 'Sup. Jane', counties: ["Nairobi"] },
    { id: 3, username: 'assessor', password: 'password', role: ROLES.ASSESSOR, name: 'Off. John', counties: ["Nairobi"] },
    { id: 4, username: 'intervenor', password: 'password', role: ROLES.INTERVENOR, name: 'Therapist Mary', counties: ["Nairobi"] },
    { id: 5, username: 'welfare', password: 'password', role: ROLES.WELFARE, name: 'Grace (Welfare)', counties: ["Nairobi"] },
    { id: 6, username: 'followup', password: 'password', role: ROLES.FOLLOWUP, name: 'Fred (Follow-up)', counties: ["Nairobi"] },
    { id: 7, username: 'assessor_ref', password: 'password', role: ROLES.ASSESSOR, name: 'Ref Assessor', counties: ["Nairobi"], limitedReferralView: true },
    { id: 8, username: 'followup_ref', password: 'password', role: ROLES.FOLLOWUP, name: 'Ref Follow-up', counties: ["Nairobi"], limitedReferralView: true },

    // Cluster supervisors
    { id: 9, username: 'lilian', password: 'password', role: ROLES.SUPERVISOR, name: 'Lilian Iseren', counties: ["Bungoma", "Transnzoia"] },
    { id: 10, username: 'nalwa', password: 'password', role: ROLES.SUPERVISOR, name: 'Wilson Nalwa', counties: ["Busia", "Kakamega"] },
    { id: 11, username: 'hudson', password: 'password', role: ROLES.SUPERVISOR, name: 'Hudson Obembi', counties: ["Kisii", "Migori"] },
    { id: 12, username: 'yvonne', password: 'password', role: ROLES.ASSESSOR, name: 'Yvonne Shira', counties: ["Taita Taveta", "Kajiado", "Nairobi"], limitedReferralView: true },
    { id: 13, username: 'dominic', password: 'password', role: ROLES.FOLLOWUP, name: 'Dominic Koech', counties: ["Machakos", "Makueni", "Nairobi"], limitedReferralView: true },
    { id: 14, username: 'mariam', password: 'password', role: ROLES.SUPERVISOR, name: 'Mariam Maulid', counties: ["Kwale", "Kilifi"] },
    { id: 15, username: 'winnie', password: 'password', role: ROLES.SUPERVISOR, name: 'Winnie Adeke', counties: ["Nandi", "Kericho"] },
    { id: 16, username: 'steve', password: 'password', role: ROLES.SUPERVISOR, name: 'Steve Njoroge', counties: ["Muranga", "Kitui"] },
    { id: 17, username: 'vincent', password: 'password', role: ROLES.SUPERVISOR, name: 'Vinicent Maniagi', counties: ["Nakuru", "Bomet"] },
    { id: 18, username: 'rosemary', password: 'password', role: ROLES.SUPERVISOR, name: 'Rosemary Omunyu', county: 'All' },

    // Staff with access to all counties
    { id: 19, username: 'silas', password: 'password', role: ROLES.SUPERVISOR, name: 'Silas Osheyo', county: 'All' },
    { id: 20, username: 'elizabeth', password: 'password', role: ROLES.SUPERVISOR, name: 'Elizabeth Amoit', county: 'All' },
    { id: 21, username: 'scovia', password: 'password', role: ROLES.SUPERVISOR, name: 'Scovia Ngecho', county: 'All' },

    // Senior core team
    { id: 22, username: 'susannah', password: 'password', role: ROLES.CORE_TEAM, name: 'Prof. Susannah Leppanen', county: 'All', seniorCore: true, certApprover: true },
    { id: 23, username: 'maxwel', password: 'password', role: ROLES.CORE_TEAM, name: 'Maxwel Papai', county: 'All', seniorCore: true, certApprover: true, auditCore: true, trainingUploader: true },

    // Additional all-county supervisors
    { id: 24, username: 'simon', password: 'password', role: ROLES.SUPERVISOR, name: 'Simon Kamar', county: 'All' },
    { id: 25, username: 'chaleane', password: 'password', role: ROLES.SUPERVISOR, name: 'Chaleane Isabella', county: 'All' },

    // Referral-focused supervisors
    { id: 26, username: 'musa', password: 'password', role: ROLES.SUPERVISOR, name: 'Musa Lepose', county: 'All', referralOfficer: true },
    { id: 27, username: 'caleb', password: 'password', role: ROLES.SUPERVISOR, name: 'Dr. Caleb Barasa', county: 'All', referralOfficer: true },

    // Senior core team (audit and training) without certificate approvals
    { id: 28, username: 'stevew', password: 'password', role: ROLES.CORE_TEAM, name: 'Steve Wafula', county: 'All', seniorCore: true, auditCore: true, trainingUploader: true },

    // Additional all-county supervisor
    { id: 29, username: 'levi', password: 'password', role: ROLES.SUPERVISOR, name: 'Levi Ipalla', county: 'All' }
];

// --- State Management (LocalStorage Wrapper) ---
const DB = {
    init: () => {
        if (!localStorage.getItem('nicms_cases')) localStorage.setItem('nicms_cases', JSON.stringify([]));
        if (!localStorage.getItem('nicms_logs')) localStorage.setItem('nicms_logs', JSON.stringify([]));
    },
    getCases: () => JSON.parse(localStorage.getItem('nicms_cases')),
    saveCase: (newCase) => {
        const cases = DB.getCases();
        const existingIndex = cases.findIndex(c => c.id === newCase.id);
        if (existingIndex >= 0) {
            cases[existingIndex] = newCase;
        } else {
            cases.push(newCase);
        }
        localStorage.setItem('nicms_cases', JSON.stringify(cases));
    },
    getLogs: () => JSON.parse(localStorage.getItem('nicms_logs')),
    addLog: (action, details) => {
        const logs = DB.getLogs();
        const user = Auth.getUser();
        const entry = {
            timestamp: new Date().toISOString(),
            user: user ? user.username : 'system',
            role: user ? user.role : 'system',
            action,
            details
        };
        logs.unshift(entry);
        localStorage.setItem('nicms_logs', JSON.stringify(logs));
        if (window.CLOUD && CLOUD.enabled && CLOUD.saveLog) {
            CLOUD.saveLog(entry).catch(() => {});
        }
    }
};

// --- Authentication ---
const Auth = {
    login: (username, password) => {
        const user = USERS.find(u => u.username === username && u.password === password);
        if (user) {
            localStorage.setItem('nicms_user', JSON.stringify(user));
            DB.addLog('Login', 'User logged in');
            return true;
        }
        return false;
    },
    logout: () => {
        const user = Auth.getUser();
        if (user) {
            DB.addLog('Logout', 'User logged out');
        }
        localStorage.removeItem('nicms_user');
        window.location.href = 'index.html';
    },
    getUser: () => JSON.parse(localStorage.getItem('nicms_user')),
    checkAuth: () => {
        const user = Auth.getUser();
        if (!user) {
            window.location.href = 'index.html';
            return null;
        }
        return user;
    },
    
    // Strict Access Control
    enforceRole: (allowedRoles) => {
        const user = Auth.checkAuth();
        if (!user) return;

        if (!allowedRoles.includes(user.role)) {
            alert("Access Denied: You do not have permission to view this page.");
            Auth.redirectBasedOnRole(); // Send them back to their safe zone
        }
    },

    redirectBasedOnRole: () => {
        const user = Auth.getUser();
        if (!user) return;

        if (user.role === ROLES.ASSESSOR) {
            window.location.href = 'assessment.html';
        } else if (user.role === ROLES.INTERVENOR) {
            window.location.href = 'intervention.html';
        } else if (user.role === ROLES.WELFARE) {
            window.location.href = 'welfare.html';
        } else if (user.role === ROLES.FOLLOWUP) {
            window.location.href = 'followup.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    },

    canAccessCounty: (caseCounty) => {
        const user = Auth.getUser();
        if (!user) return false;
        if (user.role === ROLES.CORE_TEAM) return true;
        if (user.county === 'All') return true;
        if (Array.isArray(user.counties)) {
            return user.counties.includes(caseCounty);
        }
        return user.county === caseCounty;
    }
};

// --- Business Logic ---
const Logic = {
    generateId: () => 'NICMS-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
    
    calculateSeverity: (scores) => {
        // Simple logic: Sum of scores. 
        // 0-5: Mild, 6-10: Moderate, 11+: Severe
        const total = Object.values(scores).reduce((a, b) => a + b, 0);
        if (total >= 11) return 'Severe';
        if (total >= 6) return 'Moderate';
        return 'Mild';
    },

    getRecommendations: (severity) => {
        if (severity === 'Severe') return ["Recommend medical evaluation", "Specialist Referral", "Immediate Intervention"];
        if (severity === 'Moderate') return ["Structured Intervention", "Regular Therapy Sessions"];
        return ["Community-based support", "Parental guidance", "Monitoring"];
    }
};

// --- UI Helpers ---
const UI = {
    renderNav: () => {
        const user = Auth.getUser();
        if (!user) return;
        
        // Determine "Dashboard" link based on role
        let dashLink = '<li><a href="dashboard.html" id="nav-dash">Dashboard</a></li>';
        if (user.role === ROLES.ASSESSOR || user.role === ROLES.INTERVENOR || user.role === ROLES.WELFARE || user.role === ROLES.FOLLOWUP) {
            dashLink = ''; // No general dashboard for them
        }

        const canSeeWelfare = (user.role === ROLES.CORE_TEAM) || user.username === 'rosemary' || user.username === 'scovia';

        const navHTML = `
            <div class="brand">NICMS</div>
            <div class="user-info" style="margin-bottom: 20px; text-align:center;">
                <small>${user.name}</small><br>
                <span class="badge badge-new">${user.role.replace('_', ' ')}</span>
            </div>
            <ul class="nav-links">
                ${dashLink}
                ${[ROLES.CORE_TEAM, ROLES.SUPERVISOR].includes(user.role) ? '<li><a href="onboarding.html" id="nav-onboard">Client Onboarding</a></li>' : ''}
                ${[ROLES.CORE_TEAM, ROLES.SUPERVISOR, ROLES.ASSESSOR].includes(user.role) ? '<li><a href="assessment.html" id="nav-assess">Assessments</a></li>' : ''}
                ${[ROLES.CORE_TEAM, ROLES.SUPERVISOR, ROLES.INTERVENOR].includes(user.role) ? '<li><a href="intervention.html" id="nav-intervene">Interventions</a></li>' : ''}
                ${canSeeWelfare ? '<li><a href="welfare.html" id="nav-welfare">Welfare Support</a></li>' : ''}
                ${[ROLES.CORE_TEAM, ROLES.SUPERVISOR, ROLES.FOLLOWUP].includes(user.role) ? '<li><a href="followup.html" id="nav-followup">Follow-up Tracking</a></li>' : ''}
                ${([ROLES.CORE_TEAM].includes(user.role) || user.referralOfficer) ? '<li><a href="referrals.html" id="nav-referrals" style="color: var(--warning-color);">External Referrals</a></li>' : ''}
                ${[ROLES.CORE_TEAM, ROLES.SUPERVISOR].includes(user.role) ? '<li><a href="reports.html" id="nav-reports">Reports & Analytics</a></li>' : ''}
                <li><a href="training.html" id="nav-train">Staff Training</a></li>
                ${(user.role === ROLES.ASSESSOR || user.role === ROLES.INTERVENOR || user.role === ROLES.WELFARE || user.role === ROLES.FOLLOWUP) ? '<li><small style="color:#aaa;">My Dashboard is my module.</small></li>' : ''}
            </ul>
            <div class="user-info">
                Logged in as: <b>${user.username}</b>
                <button class="logout-btn" onclick="Auth.logout()">Logout</button>
            </div>
        `;
        document.getElementById('sidebar').innerHTML = navHTML;
        
        // Highlight active page
        const path = window.location.pathname;
        const page = path.split("/").pop();
        if(page.includes("dashboard")) document.getElementById('nav-dash')?.classList.add('active');
        if(page.includes("onboarding")) document.getElementById('nav-onboard')?.classList.add('active');
        if(page.includes("assessment")) document.getElementById('nav-assess')?.classList.add('active');
        if(page.includes("intervention")) document.getElementById('nav-intervene')?.classList.add('active');
        if(page.includes("welfare")) document.getElementById('nav-welfare')?.classList.add('active');
        if(page.includes("followup")) document.getElementById('nav-followup')?.classList.add('active');
        if(page.includes("referrals")) document.getElementById('nav-referrals')?.classList.add('active');
        if(page.includes("reports")) document.getElementById('nav-reports')?.classList.add('active');
        if(page.includes("training")) document.getElementById('nav-train')?.classList.add('active');
    },

    showAlert: (message, type = 'success') => {
        const alertBox = document.getElementById('alert-box');
        if (alertBox) {
            alertBox.textContent = message;
            alertBox.className = `alert alert-${type}`; // Simplified for demo
            alertBox.style.display = 'block';
            alertBox.style.backgroundColor = type === 'success' ? '#d4edda' : '#f8d7da';
            alertBox.style.color = type === 'success' ? '#155724' : '#721c24';
            setTimeout(() => { alertBox.style.display = 'none'; }, 3000);
        } else {
            alert(message);
        }
    }
};

// --- Cloud Sync (Client-Side) ---
function _getFirebaseConfig() {
    if (window.NEPAS_FIREBASE_CONFIG) return window.NEPAS_FIREBASE_CONFIG;
    try {
        const params = new URLSearchParams(window.location.search || '');
        const fb = params.get('fb');
        if (fb) {
            try {
                const json = JSON.parse(atob(fb));
                localStorage.setItem('nicms_firebase_config', JSON.stringify(json));
                return json;
            } catch (e) {}
        }
    } catch (e) {}
    try {
        const raw = localStorage.getItem('nicms_firebase_config');
        if (raw) return JSON.parse(raw);
    } catch(e) {}
    const defaultCfg = {
        apiKey: 'AIzaSyCzn_3mBjTE53z4tlO9ARrwReRN1nOg7Gk',
        authDomain: 'nepas-system.firebaseapp.com',
        projectId: 'nepas-system',
        storageBucket: 'nepas-system.firebasestorage.app',
        appId: '1:84550741793:web:3877cec58aa0f0a0a61860'
    };
    try {
        localStorage.setItem('nicms_firebase_config', JSON.stringify(defaultCfg));
    } catch (e) {}
    return defaultCfg;
}
window.NEPAS_SET_FIREBASE_CONFIG = (cfg) => {
    localStorage.setItem('nicms_firebase_config', JSON.stringify(cfg));
    location.reload();
};
const CLOUD = {
    enabled: false,
    app: null,
    fs: null,
    storage: null,
    _loaded: false,
    _loadScript: (src) => new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    }),
    init: async () => {
        const FIREBASE_CONFIG = _getFirebaseConfig();
        if (!FIREBASE_CONFIG || CLOUD._loaded) return CLOUD.enabled;
        await CLOUD._loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
        await CLOUD._loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js');
        await CLOUD._loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore-compat.js');
        await CLOUD._loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-storage-compat.js');
        const cfg = { ...FIREBASE_CONFIG };
        try {
            if (cfg.storageBucket && /firebasestorage\.app$/i.test(cfg.storageBucket) && cfg.projectId) {
                cfg.storageBucket = `${cfg.projectId}.appspot.com`;
            }
        } catch(e){}
        CLOUD.app = firebase.initializeApp(cfg);
        CLOUD.auth = firebase.auth();
        CLOUD.fs = firebase.firestore();
        CLOUD.storage = firebase.storage();
        try {
            await CLOUD.auth.signInAnonymously();
        } catch (e) {
            // proceed without auth; Firestore rules must allow public for demo
        }
        CLOUD.enabled = true;
        CLOUD._loaded = true;
        return true;
    },
    pushCase: async (c) => {
        if (!CLOUD.enabled) return;
        await CLOUD.fs.collection('cases').doc(c.id).set(c, { merge: true });
    },
    fetchAllCases: async () => {
        if (!CLOUD.enabled) return [];
        const snap = await CLOUD.fs.collection('cases').get();
        return snap.docs.map(d => d.data());
    },
    syncDownCases: async () => {
        if (!CLOUD.enabled) return;
        const remote = await CLOUD.fetchAllCases();
        const local = JSON.parse(localStorage.getItem('nicms_cases') || '[]');
        const byId = {};
        local.forEach(x => byId[x.id] = x);
        remote.forEach(x => byId[x.id] = x);
        const merged = Object.values(byId);
        localStorage.setItem('nicms_cases', JSON.stringify(merged));
    },
    uploadFile: async (file, path) => {
        if (!CLOUD.enabled) throw new Error('cloud_disabled');
        const ref = CLOUD.storage.ref().child(path);
        await ref.put(file);
        return await ref.getDownloadURL();
    },
    saveCertificateMeta: async (meta) => {
        if (!CLOUD.enabled) return;
        const id = meta.id || (Date.now().toString(36) + Math.random().toString(36).slice(2,8));
        const base = { status: 'pending' };
        await CLOUD.fs.collection('certificates').doc(id).set({ ...base, ...meta, id }, { merge: true });
        return id;
    },
    fetchAllCertificates: async () => {
        if (!CLOUD.enabled) return [];
        const snap = await CLOUD.fs.collection('certificates').orderBy('uploadedAt', 'desc').get();
        return snap.docs.map(d => d.data());
    },
    updateCertificateStatus: async (id, status, approver) => {
        if (!CLOUD.enabled) return;
        await CLOUD.fs.collection('certificates').doc(id).set({
            status,
            approvedBy: approver,
            approvedAt: new Date().toISOString()
        }, { merge: true });
    },
    fetchCertificatesForUser: async (username) => {
        if (!CLOUD.enabled) return [];
        const snap = await CLOUD.fs.collection('certificates').where('username','==',username).orderBy('uploadedAt','desc').get();
        return snap.docs.map(d => d.data());
    },
    saveLog: async (entry) => {
        if (!CLOUD.enabled) return;
        const id = entry.id || (Date.now().toString(36) + Math.random().toString(36).slice(2,8));
        await CLOUD.fs.collection('logs').doc(id).set({ ...entry, id }, { merge: true });
        return id;
    },
    fetchLogs: async () => {
        if (!CLOUD.enabled) return [];
        const snap = await CLOUD.fs.collection('logs').orderBy('timestamp', 'desc').limit(200).get();
        return snap.docs.map(d => d.data());
    },
    saveTrainingMaterial: async (meta) => {
        if (!CLOUD.enabled) {
            // local fallback cache
            try {
                const raw = localStorage.getItem('nicms_materials_cache') || '[]';
                const arr = JSON.parse(raw);
                const id = meta.id || (Date.now().toString(36) + Math.random().toString(36).slice(2,8));
                const rec = { ...meta, id };
                arr.unshift(rec);
                localStorage.setItem('nicms_materials_cache', JSON.stringify(arr));
                CLOUD._lastMaterialsSource = 'local-cache';
                CLOUD._lastMaterialsFetchedAt = new Date().toISOString();
                return id;
            } catch(e) { return null; }
        }
        const id = meta.id || (Date.now().toString(36) + Math.random().toString(36).slice(2,8));
        await CLOUD.fs.collection('materials').doc(id).set({ ...meta, id }, { merge: true });
        // also mirror to local cache for immediate availability
        try {
            const raw = localStorage.getItem('nicms_materials_cache') || '[]';
            const arr = JSON.parse(raw);
            const existingIdx = arr.findIndex(x => x.id === id);
            if (existingIdx >= 0) arr[existingIdx] = { ...arr[existingIdx], ...meta, id };
            else arr.unshift({ ...meta, id });
            localStorage.setItem('nicms_materials_cache', JSON.stringify(arr));
        } catch(e){}
        CLOUD._lastMaterialsSource = 'cloud';
        CLOUD._lastMaterialsFetchedAt = new Date().toISOString();
        return id;
    },
    fetchTrainingMaterials: async () => {
        if (!CLOUD.enabled) {
            try {
                const data = JSON.parse(localStorage.getItem('nicms_materials_cache') || '[]');
                CLOUD._lastMaterialsSource = 'local-cache';
                CLOUD._lastMaterialsFetchedAt = new Date().toISOString();
                return data;
            } catch(e){ return []; }
        }
        try {
            const snap = await CLOUD.fs.collection('materials').orderBy('uploadedAt','desc').get();
            const data = snap.docs.map(d => {
                const data = d.data();
                if (!data.id) data.id = d.id;
                return data;
            });
            CLOUD._lastMaterialsSource = 'cloud';
            CLOUD._lastMaterialsFetchedAt = new Date().toISOString();
            return data;
        } catch (e) {
            try {
                const data = JSON.parse(localStorage.getItem('nicms_materials_cache') || '[]');
                CLOUD._lastMaterialsSource = 'local-cache';
                CLOUD._lastMaterialsFetchedAt = new Date().toISOString();
                return data;
            } catch(_){ return []; }
        }
    },
    deleteTrainingMaterial: async (id, path) => {
        if (!CLOUD.enabled) return;
        try {
            await CLOUD.fs.collection('materials').doc(id).delete();
        } catch (e) {}
        if (path) {
            try {
                const ref = CLOUD.storage.ref().child(path);
                await ref.delete();
            } catch (e) {}
        }
    },
    saveTrainingProgress: async (username, progress) => {
        if (!CLOUD.enabled) {
            try {
                const raw = localStorage.getItem('nicms_progress_cache') || '{}';
                const obj = JSON.parse(raw);
                obj[username] = { username, ...progress, updatedAt: new Date().toISOString() };
                localStorage.setItem('nicms_progress_cache', JSON.stringify(obj));
                return true;
            } catch(e) { return false; }
        }
        await CLOUD.fs.collection('training_progress').doc(username).set({ username, ...progress, updatedAt: new Date().toISOString() }, { merge: true });
        try {
            const raw = localStorage.getItem('nicms_progress_cache') || '{}';
            const obj = JSON.parse(raw);
            obj[username] = { username, ...progress, updatedAt: new Date().toISOString() };
            localStorage.setItem('nicms_progress_cache', JSON.stringify(obj));
        } catch(e){}
        return true;
    },
    fetchTrainingProgress: async (username) => {
        if (!CLOUD.enabled) {
            try {
                const obj = JSON.parse(localStorage.getItem('nicms_progress_cache') || '{}');
                return obj[username] || null;
            } catch(e){ return null; }
        }
        try {
            const snap = await CLOUD.fs.collection('training_progress').doc(username).get();
            return snap.exists ? snap.data() : null;
        } catch (e) {
            try {
                const obj = JSON.parse(localStorage.getItem('nicms_progress_cache') || '{}');
                return obj[username] || null;
            } catch(_){ return null; }
        }
    }
};
// expose to global so other pages can detect it
try { window.CLOUD = CLOUD; } catch (e) {}
try { window.NICMS_USERS = USERS; } catch (e) {}

// Initialize DB on load with cloud sync
DB.init();
(async () => {
    try {
        const ok = await CLOUD.init();
        if (ok) {
            const before = JSON.parse(localStorage.getItem('nicms_cases') || '[]');
            await CLOUD.syncDownCases();
            const after = JSON.parse(localStorage.getItem('nicms_cases') || '[]');
            if (before.length === 0 && after.length > 0 && sessionStorage.getItem('nicms_synced') !== '1') {
                sessionStorage.setItem('nicms_synced', '1');
                location.reload();
            }
        }
    } catch (e) {}
})();

// Augment persistence with cloud
(() => {
    const origSave = DB.saveCase;
    DB.saveCase = (c) => {
        origSave(c);
        if (CLOUD.enabled) CLOUD.pushCase(c).catch(() => {});
    };
})();
