/**
 * 长安众志诚足球队管理系统 - Node.js服务器
 * 支持100人并发访问，数据存储在服务器JSON文件中
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// 数据存储目录
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 数据文件路径
const DATA_FILES = {
    players: path.join(DATA_DIR, 'players.json'),
    matches: path.join(DATA_DIR, 'matches.json'),
    finance: path.join(DATA_DIR, 'finance.json'),
    attendance: path.join(DATA_DIR, 'attendance.json')
};

// 初始化数据文件
function initDataFile(filePath, defaultData = []) {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
    }
}

Object.values(DATA_FILES).forEach(file => initDataFile(file));

// 读写锁，防止并发写入导致数据损坏
let isWriting = false;
const writeQueue = [];

async function writeData(filePath, data) {
    return new Promise((resolve) => {
        writeQueue.push({ filePath, data, resolve });
        processQueue();
    });
}

function processQueue() {
    if (isWriting || writeQueue.length === 0) return;
    
    isWriting = true;
    const { filePath, data, resolve } = writeQueue.shift();
    
    fs.writeFile(filePath, JSON.stringify(data, null, 2), (err) => {
        isWriting = false;
        if (err) {
            console.error('写入数据失败:', err);
        }
        resolve(!err);
        processQueue();
    });
}

function readData(filePath) {
    try {
        if (!fs.existsSync(filePath)) {
            return [];
        }
        const content = fs.readFileSync(filePath, 'utf8');
        return content ? JSON.parse(content) : [];
    } catch (err) {
        console.error('读取数据失败:', err);
        return [];
    }
}

// ============ API路由 ============

// 球员管理
app.get('/api/players', (req, res) => {
    const players = readData(DATA_FILES.players);
    res.json(players);
});

app.post('/api/players', (req, res) => {
    const players = readData(DATA_FILES.players);
    const newPlayer = {
        id: uuidv4(),
        ...req.body,
        createdAt: new Date().toISOString()
    };
    players.push(newPlayer);
    writeData(DATA_FILES.players, players);
    res.json(newPlayer);
});

app.put('/api/players/:id', (req, res) => {
    const players = readData(DATA_FILES.players);
    const index = players.findIndex(p => p.id === req.params.id);
    if (index !== -1) {
        players[index] = { ...players[index], ...req.body };
        writeData(DATA_FILES.players, players);
        res.json(players[index]);
    } else {
        res.status(404).json({ error: '球员不存在' });
    }
});

app.delete('/api/players/:id', (req, res) => {
    const players = readData(DATA_FILES.players);
    const filtered = players.filter(p => p.id !== req.params.id);
    writeData(DATA_FILES.players, filtered);
    res.json({ success: true });
});

// 比赛管理
app.get('/api/matches', (req, res) => {
    const matches = readData(DATA_FILES.matches);
    // 按日期排序（从新到旧）
    matches.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(matches);
});

app.post('/api/matches', (req, res) => {
    const matches = readData(DATA_FILES.matches);
    const newMatch = {
        id: uuidv4(),
        ...req.body,
        createdAt: new Date().toISOString()
    };
    matches.push(newMatch);
    writeData(DATA_FILES.matches, matches);
    res.json(newMatch);
});

app.put('/api/matches/:id', (req, res) => {
    const matches = readData(DATA_FILES.matches);
    const index = matches.findIndex(m => m.id === req.params.id);
    if (index !== -1) {
        matches[index] = { ...matches[index], ...req.body };
        writeData(DATA_FILES.matches, matches);
        res.json(matches[index]);
    } else {
        res.status(404).json({ error: '比赛不存在' });
    }
});

app.delete('/api/matches/:id', (req, res) => {
    const matches = readData(DATA_FILES.matches);
    const filtered = matches.filter(m => m.id !== req.params.id);
    writeData(DATA_FILES.matches, filtered);
    res.json({ success: true });
});

// 财务管理
app.get('/api/finance', (req, res) => {
    const finance = readData(DATA_FILES.finance);
    // 按日期排序（从旧到新）
    finance.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(finance);
});

app.post('/api/finance', (req, res) => {
    const finance = readData(DATA_FILES.finance);
    const newRecord = {
        id: uuidv4(),
        ...req.body,
        createdAt: new Date().toISOString()
    };
    finance.push(newRecord);
    writeData(DATA_FILES.finance, finance);
    res.json(newRecord);
});

app.put('/api/finance/:id', (req, res) => {
    const finance = readData(DATA_FILES.finance);
    const index = finance.findIndex(f => f.id === req.params.id);
    if (index !== -1) {
        finance[index] = { ...finance[index], ...req.body };
        writeData(DATA_FILES.finance, finance);
        res.json(finance[index]);
    } else {
        res.status(404).json({ error: '记录不存在' });
    }
});

app.delete('/api/finance/:id', (req, res) => {
    const finance = readData(DATA_FILES.finance);
    const filtered = finance.filter(f => f.id !== req.params.id);
    writeData(DATA_FILES.finance, filtered);
    res.json({ success: true });
});

// 考勤管理
app.get('/api/attendance', (req, res) => {
    const attendance = readData(DATA_FILES.attendance);
    res.json(attendance);
});

app.post('/api/attendance', (req, res) => {
    const attendance = readData(DATA_FILES.attendance);
    const newRecord = {
        id: uuidv4(),
        ...req.body,
        createdAt: new Date().toISOString()
    };
    attendance.push(newRecord);
    writeData(DATA_FILES.attendance, attendance);
    res.json(newRecord);
});

// 数据导出
app.get('/api/export', (req, res) => {
    const data = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        players: readData(DATA_FILES.players),
        matches: readData(DATA_FILES.matches),
        finance: readData(DATA_FILES.finance),
        attendance: readData(DATA_FILES.attendance)
    };
    res.json(data);
});

// 数据导入
app.post('/api/import', (req, res) => {
    try {
        const data = req.body;
        
        if (data.players) {
            writeData(DATA_FILES.players, data.players);
        }
        if (data.matches) {
            writeData(DATA_FILES.matches, data.matches);
        }
        if (data.finance) {
            writeData(DATA_FILES.finance, data.finance);
        }
        if (data.attendance) {
            writeData(DATA_FILES.attendance, data.attendance);
        }
        
        res.json({ success: true, message: '数据导入成功' });
    } catch (err) {
        res.status(500).json({ error: '导入失败: ' + err.message });
    }
});

// 数据重置
app.post('/api/reset', (req, res) => {
    writeData(DATA_FILES.players, []);
    writeData(DATA_FILES.matches, []);
    writeData(DATA_FILES.finance, []);
    writeData(DATA_FILES.attendance, []);
    res.json({ success: true, message: '数据已重置' });
});

// 统计汇总
app.get('/api/stats', (req, res) => {
    const players = readData(DATA_FILES.players);
    const matches = readData(DATA_FILES.matches);
    const finance = readData(DATA_FILES.finance);
    
    const totalGoals = matches.reduce((sum, m) => sum + (m.ourGoals || 0), 0);
    const wins = matches.filter(m => m.ourGoals > m.theirGoals).length;
    const draws = matches.filter(m => m.ourGoals === m.theirGoals).length;
    const losses = matches.filter(m => m.ourGoals < m.theirGoals).length;
    
    const totalIncome = finance.reduce((sum, f) => sum + (f.income || 0), 0);
    const totalExpense = finance.reduce((sum, f) => sum + (f.expense || 0) + (f.venueFee || 0), 0);
    const balance = totalIncome - totalExpense;
    
    res.json({
        playerCount: players.length,
        matchCount: matches.length,
        totalGoals,
        record: `${wins}胜${draws}平${losses}负`,
        balance,
        totalIncome,
        totalExpense
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║     长安众志诚足球队管理系统 - Node.js服务器               ║
╠═══════════════════════════════════════════════════════════╣
║  服务器已启动！                                           ║
║                                                           ║
║  访问地址: http://localhost:${PORT}                        ║
║                                                           ║
║  数据存储位置: ${DATA_DIR}                               ║
║                                                           ║
║  按 Ctrl+C 停止服务器                                     ║
╚═══════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
