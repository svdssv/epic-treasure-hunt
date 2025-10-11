// 游戏UI控制器
class GameUI {
    constructor() {
        this.currentGame = null;
        this.isGameRunning = false;
        this.isPaused = false;
        this.pageManager = null;
        this.audioManager = null;
        this.storageManager = null;
        this.initializeElements();
        this.bindEvents();
        this.createParticles();
        this.initializeManagers();
    }

    // 初始化DOM元素
    initializeElements() {
        this.elements = {
            startBtn: document.getElementById('startBtn'),
            resetBtn: document.getElementById('resetBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            healthBar: document.getElementById('healthBar'),
            healthValue: document.getElementById('healthValue'),
            experienceValue: document.getElementById('experienceValue'),
            inventoryCount: document.getElementById('inventoryCount'),
            progressBar: document.getElementById('progressBar'),
            logContainer: document.getElementById('logContainer'),
            inventoryGrid: document.getElementById('inventoryGrid'),
            sceneBackground: document.getElementById('sceneBackground'),
            character: document.getElementById('character'),
            sceneElements: document.getElementById('sceneElements'),
            resultModal: document.getElementById('resultModal'),
            resultTitle: document.getElementById('resultTitle'),
            resultMessage: document.getElementById('resultMessage'),
            finalStats: document.getElementById('finalStats'),
            playAgainBtn: document.getElementById('playAgainBtn'),
            closeModalBtn: document.getElementById('closeModalBtn'),
            particles: document.getElementById('particles')
        };

        // 初始化步骤元素
        this.stepElements = [];
        for (let i = 1; i <= 7; i++) {
            this.stepElements.push(document.getElementById(`step${i}`));
        }
    }

    // 绑定事件
    bindEvents() {
        this.elements.startBtn.addEventListener('click', () => this.startGame());
        this.elements.resetBtn.addEventListener('click', () => this.resetGame());
        this.elements.pauseBtn.addEventListener('click', () => this.togglePause());
        this.elements.playAgainBtn.addEventListener('click', () => this.playAgain());
        this.elements.closeModalBtn.addEventListener('click', () => this.closeModal());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case ' ':
                    e.preventDefault();
                    if (!this.isGameRunning) {
                        this.startGame();
                    } else {
                        this.togglePause();
                    }
                    break;
                case 'r':
                case 'R':
                    this.resetGame();
                    break;
                case 'Escape':
                    this.closeModal();
                    break;
            }
        });
    }

    // 创建粒子效果
    createParticles() {
        const particleCount = 50;
        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                this.createParticle();
            }, i * 100);
        }
        
        // 持续创建粒子
        setInterval(() => {
            if (Math.random() < 0.3) {
                this.createParticle();
            }
        }, 2000);
    }

    createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
        particle.style.animationDelay = Math.random() * 2 + 's';
        
        this.elements.particles.appendChild(particle);
        
        // 清理粒子
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, 8000);
    }

    // 开始游戏
    async startGame() {
        if (this.isGameRunning) return;
        
        this.isGameRunning = true;
        this.elements.startBtn.disabled = true;
        this.elements.pauseBtn.disabled = false;
        this.elements.startBtn.textContent = '🎮 游戏进行中...';
        
        // 清空日志
        this.clearLog();
        this.addLogEntry('🚀 冒险即将开始！', 'start');
        
        // 重置UI状态
        this.resetUIState();
        
        try {
            this.currentGame = new TreasureHunter();
            const result = await this.currentGame.startTreasureHunt();
            this.showGameResult(result);
        } catch (error) {
            this.addLogEntry(`❌ 游戏错误: ${error.message}`, 'error');
        } finally {
            this.isGameRunning = false;
            this.elements.startBtn.disabled = false;
            this.elements.pauseBtn.disabled = true;
            this.elements.startBtn.textContent = '🚀 开始冒险';
        }
    }

    // 重置游戏
    resetGame() {
        this.isGameRunning = false;
        this.isPaused = false;
        this.currentGame = null;
        
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.elements.startBtn.textContent = '🚀 开始冒险';
        this.elements.pauseBtn.textContent = '⏸️ 暂停';
        
        this.resetUIState();
        this.clearLog();
        this.addLogEntry('🔄 游戏已重置，准备开始新的冒险！', 'info');
        this.closeModal();
    }

    // 暂停/继续游戏
    togglePause() {
        if (!this.isGameRunning) return;
        
        this.isPaused = !this.isPaused;
        this.elements.pauseBtn.textContent = this.isPaused ? '▶️ 继续' : '⏸️ 暂停';
        
        if (this.isPaused) {
            this.addLogEntry('⏸️ 游戏已暂停', 'warning');
        } else {
            this.addLogEntry('▶️ 游戏继续', 'info');
        }
    }

    // 重置UI状态
    resetUIState() {
        this.updateHealthBar(100);
        this.updateExperience(0);
        this.updateInventoryCount(0);
        this.updateProgress(0);
        this.resetSteps();
        this.resetScene();
        this.clearInventory();
    }

    // 更新生命值
    updateHealthBar(health) {
        this.elements.healthBar.style.width = health + '%';
        this.elements.healthValue.textContent = health;
        
        if (health <= 30) {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #ff6b6b, #ff4757)';
        } else if (health <= 60) {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #feca57, #ff9ff3)';
        } else {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #48cae4, #06ffa5)';
        }
    }

    // 更新经验值
    updateExperience(exp) {
        this.elements.experienceValue.textContent = exp;
        
        // 经验值动画
        this.elements.experienceValue.style.animation = 'glow 0.5s ease-out';
        setTimeout(() => {
            this.elements.experienceValue.style.animation = '';
        }, 500);
    }

    // 更新背包数量
    updateInventoryCount(count) {
        this.elements.inventoryCount.textContent = count;
    }

    // 更新进度条
    updateProgress(step) {
        const progress = (step / 7) * 100;
        this.elements.progressBar.style.width = progress + '%';
        
        // 更新步骤状态
        this.stepElements.forEach((element, index) => {
            element.classList.remove('active', 'completed');
            if (index < step) {
                element.classList.add('completed');
            } else if (index === step) {
                element.classList.add('active');
            }
        });
    }

    // 重置步骤
    resetSteps() {
        this.stepElements.forEach(element => {
            element.classList.remove('active', 'completed');
        });
    }

    // 更新场景
    updateScene(step) {
        const scenes = ['', 'library', 'library', 'forest', 'forest', 'temple', 'temple', 'treasure'];
        const sceneClass = scenes[step] || '';
        
        this.elements.sceneBackground.className = `scene-background ${sceneClass}`;
        
        // 移动角色
        const positions = [50, 100, 150, 200, 250, 300, 350, 400];
        this.elements.character.style.left = positions[step] + 'px';
        
        // 添加场景元素
        this.addSceneElements(step);
    }

    // 添加场景元素
    addSceneElements(step) {
        this.elements.sceneElements.innerHTML = '';
        
        const elements = {
            1: '📚📖📜', // 图书馆
            2: '🔍🧩💭', // 解码
            3: '🎒🔧⚒️', // 收集道具
            4: '🌲🐺🛤️', // 森林
            5: '🏛️⚠️👹', // 神庙
            6: '🔐🔢💡', // 谜题
            7: '💎👑💰'  // 宝藏
        };
        
        const sceneElements = elements[step] || '';
        if (sceneElements) {
            sceneElements.split('').forEach((emoji, index) => {
                const element = document.createElement('div');
                element.textContent = emoji;
                element.style.position = 'absolute';
                element.style.fontSize = '2rem';
                element.style.left = (20 + index * 80) + 'px';
                element.style.top = (20 + Math.random() * 100) + 'px';
                element.style.animation = `bounce ${1 + Math.random()}s infinite`;
                this.elements.sceneElements.appendChild(element);
            });
        }
    }

    // 重置场景
    resetScene() {
        this.elements.sceneBackground.className = 'scene-background';
        this.elements.character.style.left = '50px';
        this.elements.sceneElements.innerHTML = '';
    }

    // 添加日志条目
    addLogEntry(message, type = 'info', timestamp = null) {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        
        const time = document.createElement('span');
        time.className = 'log-time';
        time.textContent = timestamp || new Date().toLocaleTimeString();
        
        const msg = document.createElement('span');
        msg.className = 'log-message';
        msg.textContent = message;
        
        entry.appendChild(time);
        entry.appendChild(msg);
        
        this.elements.logContainer.appendChild(entry);
        this.elements.logContainer.scrollTop = this.elements.logContainer.scrollHeight;
        
        // 特殊效果
        if (type === 'treasure') {
            this.createTreasureEffect();
        }
    }

    // 清空日志
    clearLog() {
        this.elements.logContainer.innerHTML = '';
    }

    // 更新背包
    updateInventory(items) {
        this.clearInventory();
        
        items.forEach((item, index) => {
            if (index < 6) { // 最多显示6个物品
                const slot = this.elements.inventoryGrid.children[index];
                slot.textContent = this.getItemEmoji(item);
                slot.classList.remove('empty');
                slot.classList.add('filled');
                slot.title = item;
            }
        });
        
        this.updateInventoryCount(items.length);
    }

    // 清空背包
    clearInventory() {
        Array.from(this.elements.inventoryGrid.children).forEach(slot => {
            slot.textContent = '空';
            slot.classList.remove('filled');
            slot.classList.add('empty');
            slot.title = '';
        });
    }

    // 获取物品表情符号
    getItemEmoji(item) {
        const emojiMap = {
            '古老羊皮纸': '📜',
            '绳索': '🪢',
            '火把': '🔥',
            '铁锹': '⛏️',
            '解毒药水': '🧪',
            '传说中的钻石': '💎',
            '古老的王冠': '👑',
            '智慧之书': '📚',
            '神器长剑': '⚔️',
            '无尽的金币': '💰'
        };
        return emojiMap[item] || '📦';
    }

    // 创建宝藏效果
    createTreasureEffect() {
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.textContent = '✨';
                sparkle.style.position = 'fixed';
                sparkle.style.left = Math.random() * window.innerWidth + 'px';
                sparkle.style.top = Math.random() * window.innerHeight + 'px';
                sparkle.style.fontSize = '2rem';
                sparkle.style.pointerEvents = 'none';
                sparkle.style.zIndex = '1000';
                sparkle.style.animation = 'glow 1s ease-out forwards';
                
                document.body.appendChild(sparkle);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 1000);
            }, i * 100);
        }
    }

    // 显示游戏结果
    showGameResult(result) {
        this.elements.resultTitle.textContent = result.success ? '🎉 冒险成功！' : '💀 冒险失败！';
        this.elements.resultMessage.textContent = result.message;
        
        const stats = result.finalStats;
        this.elements.finalStats.innerHTML = `
            <div style="margin: 20px 0;">
                <h3>📊 最终统计</h3>
                <p>❤️ 生命值: ${stats.health}</p>
                <p>⭐ 经验值: ${stats.experience}</p>
                <p>🎒 背包物品: ${stats.inventory.length} 件</p>
                <p>📝 冒险步数: ${stats.gameLog.length} 步</p>
            </div>
        `;
        
        this.elements.resultModal.classList.add('show');
        
        if (result.success) {
            this.createTreasureEffect();
        }
    }

    // 再玩一次
    playAgain() {
        this.closeModal();
        this.resetGame();
        setTimeout(() => {
            this.startGame();
        }, 500);
    }

    // 关闭模态框
    closeModal() {
        this.elements.resultModal.classList.remove('show');
    }

    // 初始化管理器
    initializeManagers() {
        // 等待其他管理器加载完成
        setTimeout(() => {
            if (window.pageManager) {
                this.pageManager = window.pageManager;
                console.log('页面管理器已连接');
            }
            
            if (window.audioManager) {
                this.audioManager = window.audioManager;
                console.log('音频管理器已连接');
            }
            
            if (window.storageManager) {
                this.storageManager = window.storageManager;
                console.log('存储管理器已连接');
                
                // 尝试加载保存的游戏状态
                this.loadGameState();
            }
        }, 100);
    }

    // 加载游戏状态
    loadGameState() {
        if (!this.storageManager) return;
        
        const savedData = this.storageManager.loadGameData();
        if (savedData && this.pageManager) {
            console.log('加载保存的游戏状态:', savedData);
            
            // 恢复页面状态
            if (savedData.currentPage) {
                this.pageManager.showPage(savedData.currentPage);
            }
            
            // 恢复位置状态
            if (savedData.currentLocation) {
                this.pageManager.selectLocation(savedData.currentLocation);
            }
            
            // 恢复游戏状态
            if (savedData.gameState) {
                this.pageManager.updateGameState(savedData.gameState);
            }
        }
    }

    // 保存游戏状态
    saveGameState() {
        if (!this.storageManager || !this.pageManager) return;
        
        const gameData = {
            currentPage: this.pageManager.currentPage,
            currentLocation: this.pageManager.currentLocation,
            gameState: this.pageManager.gameState,
            timestamp: new Date().toISOString()
        };
        
        this.storageManager.saveGameData(gameData);
        console.log('游戏状态已保存');
    }

    // 重置游戏状态
    resetGameState() {
        if (this.storageManager) {
            this.storageManager.clearGameData();
        }
        
        if (this.pageManager) {
            this.pageManager.resetGame();
        }
        
        console.log('游戏状态已重置');
    }
}

// 全局UI更新函数，供treasure.js调用
function updateGameUI(logEntry) {
    if (window.gameUI) {
        window.gameUI.addLogEntry(logEntry.message, logEntry.type, logEntry.timestamp);
        
        // 更新游戏状态
        if (window.gameUI.currentGame) {
            const game = window.gameUI.currentGame;
            window.gameUI.updateHealthBar(game.health);
            window.gameUI.updateExperience(game.experience);
            window.gameUI.updateInventory(game.inventory);
            window.gameUI.updateProgress(game.currentStep);
            window.gameUI.updateScene(game.currentStep);
        }
    }
}

// 页面加载完成后初始化UI
document.addEventListener('DOMContentLoaded', () => {
    window.gameUI = new GameUI();
    console.log('🎮 游戏UI已初始化！');
    console.log('💡 提示：按空格键开始游戏，按R键重置游戏');
});