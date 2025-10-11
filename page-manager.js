// 页面管理器 - 处理页面切换和路由
class PageManager {
    constructor() {
        this.currentPage = 'panorama';
        this.currentLocation = null;
        this.gameState = {
            unlockedLocations: ['library', 'forest', 'temple', 'treasure'], // 临时解锁所有地点以便测试
            completedLocations: [],
            currentStep: 0
        };
        this.initializePages();
        this.bindEvents();
        this.loadGameState();
    }

    // 初始化页面
    initializePages() {
        this.pages = {
            panorama: document.getElementById('panoramaPage'),
            game: document.getElementById('gamePage'),
            library: document.getElementById('libraryPage'),
            forest: document.getElementById('forestPage'),
            temple: document.getElementById('templePage'),
            treasure: document.getElementById('treasurePage')
        };

        this.elements = {
            locationPoints: document.querySelectorAll('.location-point'),
            backBtn: document.getElementById('backBtn'),
            currentLocationDisplay: document.getElementById('currentLocation'),
            saveBtn: document.getElementById('saveBtn'),
            loadBtn: document.getElementById('loadBtn'),
            resetBtn: document.getElementById('resetBtn'),
            // 为每个地点页面添加返回按钮
            libraryBackBtn: document.getElementById('libraryBackBtn'),
            forestBackBtn: document.getElementById('forestBackBtn'),
            templeBackBtn: document.getElementById('templeBackBtn'),
            treasureBackBtn: document.getElementById('treasureBackBtn')
        };
    }

    // 绑定事件
    bindEvents() {
        // 地点点击事件
        this.elements.locationPoints.forEach(point => {
            point.addEventListener('click', (e) => {
                const location = e.currentTarget.dataset.location;
                this.selectLocation(location);
            });
        });

        // 返回按钮
        this.elements.backBtn.addEventListener('click', () => {
            this.showPanorama();
        });

        // 各地点页面的返回按钮
        if (this.elements.libraryBackBtn) {
            this.elements.libraryBackBtn.addEventListener('click', () => {
                this.showPanorama();
            });
        }
        
        if (this.elements.forestBackBtn) {
            this.elements.forestBackBtn.addEventListener('click', () => {
                this.showPanorama();
            });
        }
        
        if (this.elements.templeBackBtn) {
            this.elements.templeBackBtn.addEventListener('click', () => {
                this.showPanorama();
            });
        }
        
        if (this.elements.treasureBackBtn) {
            this.elements.treasureBackBtn.addEventListener('click', () => {
                this.showPanorama();
            });
        }

        // 保存/加载/重置按钮
        this.elements.saveBtn.addEventListener('click', () => {
            this.saveGameState();
        });

        this.elements.loadBtn.addEventListener('click', () => {
            this.loadGameState();
        });

        this.elements.resetBtn.addEventListener('click', () => {
            this.resetGame();
        });
    }

    // 选择地点
    selectLocation(location) {
        // 检查地点是否解锁
        if (!this.gameState.unlockedLocations.includes(location)) {
            this.showMessage('该地点尚未解锁！', 'warning');
            return;
        }

        this.currentLocation = location;
        this.showGamePage(location);
        
        // 播放对应的背景音乐
        if (window.audioManager) {
            window.audioManager.playLocationMusic(location);
        }

        // 更新当前位置显示
        this.updateCurrentLocationDisplay(location);
    }

    // 显示全景页面
    showPanorama() {
        this.switchPage('panorama');
        this.currentLocation = null;
        
        // 播放全景音乐
        if (window.audioManager) {
            window.audioManager.playLocationMusic('panorama');
        }

        // 更新地点状态
        this.updateLocationStates();
    }

    // 显示游戏页面
    showGamePage(location) {
        // 直接切换到对应的地点页面
        if (this.pages[location]) {
            this.switchPage(location);
        } else {
            // 如果没有对应的地点页面，使用通用游戏页面
            this.switchPage('game');
            this.updateGameScene(location);
        }
    }

    // 切换页面
    switchPage(pageName) {
        // 隐藏所有页面
        Object.values(this.pages).forEach(page => {
            page.classList.remove('active');
        });

        // 显示目标页面
        if (this.pages[pageName]) {
            this.pages[pageName].classList.add('active');
            this.currentPage = pageName;
        }
    }

    // 更新当前位置显示
    updateCurrentLocationDisplay(location) {
        const locationNames = {
            library: '📚 古老图书馆',
            forest: '🌲 神秘森林',
            temple: '🏛️ 远古神庙',
            treasure: '💎 宝藏洞穴'
        };

        if (this.elements.currentLocationDisplay) {
            this.elements.currentLocationDisplay.textContent = locationNames[location] || '未知地点';
        }
    }

    // 更新游戏场景
    updateGameScene(location) {
        const sceneBackground = document.getElementById('sceneBackground');
        if (!sceneBackground) return;

        // 移除之前的场景类
        sceneBackground.className = 'scene-background';
        
        // 添加新的场景类
        sceneBackground.classList.add(`scene-${location}`);

        // 更新场景元素
        this.updateSceneElements(location);
    }

    // 更新场景元素
    updateSceneElements(location) {
        const sceneElements = document.getElementById('sceneElements');
        if (!sceneElements) return;

        sceneElements.innerHTML = '';

        const sceneConfigs = {
            library: {
                elements: ['📚', '🕯️', '📜', '🔍'],
                description: '古老的图书馆充满了神秘的气息...'
            },
            forest: {
                elements: ['🌲', '🍄', '🦋', '🌿'],
                description: '茂密的森林中隐藏着未知的危险...'
            },
            temple: {
                elements: ['🏛️', '⚱️', '💎', '🔱'],
                description: '远古神庙散发着神圣的光芒...'
            },
            treasure: {
                elements: ['💎', '👑', '💰', '🗝️'],
                description: '宝藏洞穴闪烁着金光...'
            }
        };

        const config = sceneConfigs[location];
        if (config) {
            // 添加场景描述
            const description = document.createElement('div');
            description.className = 'scene-description';
            description.textContent = config.description;
            sceneElements.appendChild(description);

            // 添加场景元素
            config.elements.forEach((element, index) => {
                const sceneElement = document.createElement('div');
                sceneElement.className = 'scene-element';
                sceneElement.textContent = element;
                sceneElement.style.left = `${20 + index * 15}%`;
                sceneElement.style.top = `${30 + (index % 2) * 20}%`;
                sceneElement.style.animationDelay = `${index * 0.5}s`;
                sceneElements.appendChild(sceneElement);
            });
        }
    }

    // 更新地点状态
    updateLocationStates() {
        this.elements.locationPoints.forEach(point => {
            const location = point.dataset.location;
            
            // 移除所有状态类
            point.classList.remove('locked', 'completed', 'available');
            
            if (this.gameState.completedLocations.includes(location)) {
                point.classList.add('completed');
            } else if (this.gameState.unlockedLocations.includes(location)) {
                point.classList.add('available');
            } else {
                point.classList.add('locked');
            }
        });
    }

    // 解锁新地点
    unlockLocation(location) {
        if (!this.gameState.unlockedLocations.includes(location)) {
            this.gameState.unlockedLocations.push(location);
            this.updateLocationStates();
            this.showMessage(`新地点已解锁：${this.getLocationName(location)}！`, 'success');
        }
    }

    // 完成地点
    completeLocation(location) {
        if (!this.gameState.completedLocations.includes(location)) {
            this.gameState.completedLocations.push(location);
            this.updateLocationStates();
            
            // 根据完成的地点解锁下一个
            this.checkAndUnlockNextLocation(location);
        }
    }

    // 检查并解锁下一个地点
    checkAndUnlockNextLocation(completedLocation) {
        const unlockSequence = {
            library: 'forest',
            forest: 'temple',
            temple: 'treasure'
        };

        const nextLocation = unlockSequence[completedLocation];
        if (nextLocation) {
            this.unlockLocation(nextLocation);
        }
    }

    // 获取地点名称
    getLocationName(location) {
        const names = {
            library: '古老图书馆',
            forest: '神秘森林',
            temple: '远古神庙',
            treasure: '宝藏洞穴'
        };
        return names[location] || '未知地点';
    }

    // 显示消息
    showMessage(message, type = 'info') {
        // 创建消息元素
        const messageEl = document.createElement('div');
        messageEl.className = `game-message ${type}`;
        messageEl.textContent = message;
        
        // 添加到页面
        document.body.appendChild(messageEl);
        
        // 动画显示
        setTimeout(() => {
            messageEl.classList.add('show');
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            messageEl.classList.remove('show');
            setTimeout(() => {
                if (messageEl.parentNode) {
                    messageEl.parentNode.removeChild(messageEl);
                }
            }, 300);
        }, 3000);
    }

    // 保存游戏状态
    saveGameState() {
        try {
            const gameData = {
                gameState: this.gameState,
                currentLocation: this.currentLocation,
                currentPage: this.currentPage,
                timestamp: new Date().toISOString()
            };

            if (window.storageManager) {
                window.storageManager.saveGameData(gameData);
                this.showMessage('游戏进度已保存！', 'success');
            }
        } catch (error) {
            console.error('保存游戏状态失败:', error);
            this.showMessage('保存失败，请重试！', 'error');
        }
    }

    // 加载游戏状态
    loadGameState() {
        try {
            if (window.storageManager) {
                const gameData = window.storageManager.loadGameData();
                if (gameData) {
                    this.gameState = gameData.gameState || this.gameState;
                    this.currentLocation = gameData.currentLocation;
                    this.currentPage = gameData.currentPage || 'panorama';
                    
                    // 更新UI
                    this.updateLocationStates();
                    if (this.currentPage === 'game' && this.currentLocation) {
                        this.showGamePage(this.currentLocation);
                    } else {
                        this.showPanorama();
                    }
                    
                    this.showMessage('游戏进度已加载！', 'success');
                    return true;
                }
            }
        } catch (error) {
            console.error('加载游戏状态失败:', error);
            this.showMessage('加载失败，请重试！', 'error');
        }
        return false;
    }

    // 重置游戏
    resetGame() {
        if (confirm('确定要重置游戏吗？这将清除所有进度！')) {
            this.gameState = {
                unlockedLocations: ['library'],
                completedLocations: [],
                currentStep: 0
            };
            this.currentLocation = null;
            this.currentPage = 'panorama';
            
            // 清除存储
            if (window.storageManager) {
                window.storageManager.clearGameData();
            }
            
            // 重置UI
            this.updateLocationStates();
            this.showPanorama();
            
            // 重置游戏逻辑
            if (window.gameUI) {
                window.gameUI.resetGame();
            }
            
            this.showMessage('游戏已重置！', 'info');
        }
    }

    // 获取当前游戏状态
    getGameState() {
        return {
            ...this.gameState,
            currentLocation: this.currentLocation,
            currentPage: this.currentPage
        };
    }
}

// 初始化页面管理器
document.addEventListener('DOMContentLoaded', () => {
    window.pageManager = new PageManager();
});