// 地点管理器 - 处理各个地点的独立探索逻辑
class LocationManager {
    constructor() {
        this.gameState = {
            library: {
                booksRead: [],
                puzzleSolved: false,
                itemsFound: []
            },
            forest: {
                pathsExplored: [],
                animalsEncountered: [],
                puzzleSolved: false,
                itemsFound: []
            },
            temple: {
                statuesActivated: [],
                altarActivated: false,
                puzzleSolved: false,
                itemsFound: []
            },
            treasure: {
                crystalsActivated: [],
                locksOpened: [],
                finalPuzzleSolved: false,
                itemsFound: []
            }
        };
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // 图书馆事件
        this.initializeLibraryEvents();
        // 森林事件
        this.initializeForestEvents();
        // 神庙事件
        this.initializeTempleEvents();
        // 宝藏洞穴事件
        this.initializeTreasureEvents();
    }

    // 图书馆逻辑
    initializeLibraryEvents() {
        // 书籍点击事件
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('book')) {
                this.readBook(e.target.dataset.book);
            }
        });

        // 符号谜题
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('symbol')) {
                this.handleSymbolClick(e.target);
            }
        });
    }

    readBook(bookType) {
        const bookContent = document.getElementById('currentBook');
        const books = {
            'ancient-map': {
                title: '📜 古老地图',
                content: '这张古老的地图显示了一个神秘的符号序列：🌙 → ⭐ → ☀️ → 🗝️。传说按照这个顺序排列符号，就能解开图书馆的秘密。',
                item: '🗺️ 古老地图'
            },
            'treasure-guide': {
                title: '📖 寻宝指南',
                content: '寻宝者须知：森林中的智慧猫头鹰知晓通往神庙的路径。神庙的数字组合是 3-7-1。记住这些数字，它们将在最终的宝藏洞穴中发挥作用。',
                item: '📚 寻宝知识'
            },
            'riddle-book': {
                title: '🔮 谜语之书',
                content: '古老的谜语：当月亮升起，星星闪烁，太阳照耀，钥匙便会出现。解开这个谜语，获得图书馆的祝福。',
                item: '🧩 谜语线索'
            }
        };

        const book = books[bookType];
        if (book) {
            const isFirstRead = !this.gameState.library.booksRead.includes(bookType);
            
            bookContent.innerHTML = `
                <h4>${book.title}</h4>
                <p>${book.content}</p>
                ${!isFirstRead ? '<p class="reread-notice">📖 重新阅读</p>' : ''}
            `;
            
            // 只在第一次阅读时添加到已读列表和获得物品
            if (isFirstRead) {
                this.gameState.library.booksRead.push(bookType);
                this.addItemToInventory('library', book.item);
                
                // 保存游戏状态
                if (window.storageManager) {
                    window.storageManager.saveGameData('locationProgress', this.gameState);
                }
            }
        }
    }

    handleSymbolClick(symbolElement) {
        const symbols = document.querySelectorAll('.symbol');
        const solution = document.getElementById('puzzleSolution');
        
        // 切换选中状态
        symbolElement.classList.toggle('selected');
        
        // 检查是否按正确顺序选择
        const selectedSymbols = Array.from(document.querySelectorAll('.symbol.selected'))
            .map(el => el.dataset.symbol);
        
        const correctOrder = ['moon', 'star', 'sun', 'key'];
        
        if (selectedSymbols.length === correctOrder.length) {
            if (JSON.stringify(selectedSymbols) === JSON.stringify(correctOrder)) {
                solution.innerHTML = '<p style="color: #90EE90;">✅ 谜题解开！你获得了图书馆的祝福！</p>';
                this.gameState.library.puzzleSolved = true;
                this.addItemToInventory('library', '🔑 图书馆钥匙');
                
                // 解锁宝藏洞穴的一个锁
                this.unlockTreasureLock(1);
            } else {
                solution.innerHTML = '<p style="color: #FF6B6B;">❌ 顺序不对，请重新尝试。</p>';
                // 重置选择
                symbols.forEach(s => s.classList.remove('selected'));
            }
        }
    }

    // 森林逻辑
    initializeForestEvents() {
        // 路径选择
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('path-btn')) {
                this.explorePath(e.target.dataset.path);
            }
        });

        // 动物互动
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('animal')) {
                this.encounterAnimal(e.target.dataset.animal);
            }
        });

        // 植物谜题
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('plant')) {
                this.handlePlantClick(e.target);
            }
        });
    }

    explorePath(pathType) {
        const discovery = document.getElementById('forestDiscovery');
        const paths = {
            'left': {
                description: '你沿着左侧小径前进，发现了一片蘑菇圈。这些神奇的蘑菇散发着微弱的光芒。',
                item: '🍄 发光蘑菇'
            },
            'center': {
                description: '中央大道通向森林深处，你发现了一棵古老的橡树，树上刻着神秘的符号。',
                item: '🌳 古树符号'
            },
            'right': {
                description: '右侧密径隐藏着一个小瀑布，清澈的水中闪烁着奇异的光芒。',
                item: '💧 圣水'
            }
        };

        const path = paths[pathType];
        if (path) {
            const isFirstExplore = !this.gameState.forest.pathsExplored.includes(pathType);
            
            discovery.innerHTML = `
                <p>${path.description}</p>
                ${!isFirstExplore ? '<p class="reread-notice">🔍 重新探索</p>' : ''}
            `;
            
            // 只在第一次探索时添加到已探索列表和获得物品
            if (isFirstExplore) {
                this.gameState.forest.pathsExplored.push(pathType);
                this.addItemToInventory('forest', path.item);
            }
        }
    }

    encounterAnimal(animalType) {
        const message = document.getElementById('animalMessage');
        const animals = {
            'deer': {
                message: '温顺的鹿向你点头致意，它的眼中闪烁着智慧的光芒。鹿告诉你：花朵是森林的心脏。',
                clue: 'flower'
            },
            'owl': {
                message: '智慧的猫头鹰开口说话："年轻的冒险者，记住这个组合：叶子、花朵、蘑菇、树木。这是自然的秘密。"',
                clue: 'nature-secret'
            },
            'rabbit': {
                message: '机灵的兔子蹦蹦跳跳，它指向一朵美丽的花，似乎在暗示什么重要的信息。',
                clue: 'flower-hint'
            }
        };

        const animal = animals[animalType];
        if (animal) {
            const isFirstEncounter = !this.gameState.forest.animalsEncountered.includes(animalType);
            
            message.innerHTML = `
                <p>${animal.message}</p>
                ${!isFirstEncounter ? '<p class="reread-notice">🐾 重新遇见</p>' : ''}
            `;
            
            // 只在第一次遇见时添加到已遇见列表和获得物品
            if (isFirstEncounter) {
                this.gameState.forest.animalsEncountered.push(animalType);
                
                if (animalType === 'owl') {
                    this.addItemToInventory('forest', '🦉 智慧指引');
                }
            }
        }
    }

    handlePlantClick(plantElement) {
        const plants = document.querySelectorAll('.plant');
        
        // 切换选中状态
        plantElement.classList.toggle('selected');
        
        // 检查是否按正确顺序选择（根据猫头鹰的提示）
        const selectedPlants = Array.from(document.querySelectorAll('.plant.selected'))
            .map(el => el.dataset.plant);
        
        const correctOrder = ['leaf', 'flower', 'mushroom', 'tree'];
        
        if (selectedPlants.length === correctOrder.length) {
            if (JSON.stringify(selectedPlants) === JSON.stringify(correctOrder)) {
                this.gameState.forest.puzzleSolved = true;
                this.addItemToInventory('forest', '🌿 自然之力');
                this.unlockTreasureLock(2);
                
                // 显示成功消息
                const forestDiscovery = document.getElementById('forestDiscovery');
                forestDiscovery.innerHTML = '<p style="color: #90EE90;">✅ 你解开了自然的秘密！森林的力量与你同在！</p>';
            } else {
                // 重置选择
                plants.forEach(p => p.classList.remove('selected'));
            }
        }
    }

    // 神庙逻辑
    initializeTempleEvents() {
        // 雕像互动
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('statue')) {
                this.activateStatue(e.target.dataset.statue);
            }
        });

        // 数字谜题
        document.addEventListener('click', (e) => {
            if (e.target.id === 'checkNumbers') {
                this.checkNumberPuzzle();
            }
        });

        // 激活祭坛
        document.addEventListener('click', (e) => {
            if (e.target.id === 'activateAltar') {
                this.activateAltar();
            }
        });
    }

    activateStatue(statueType) {
        const message = document.getElementById('statueMessage');
        const statues = {
            'wisdom': {
                message: '智慧之神的雕像开始发光，你感受到了知识的力量。神像低语："数字的秘密在于 3-7-1。"',
                blessing: '🧠 智慧祝福'
            },
            'strength': {
                message: '力量之神赐予你强大的体魄，你感到前所未有的力量涌入身体。',
                blessing: '💪 力量祝福'
            },
            'fortune': {
                message: '财富之神的眼中闪烁着金光，你感受到了好运的眷顾。',
                blessing: '💰 财富祝福'
            }
        };

        const statue = statues[statueType];
        if (statue) {
            const isFirstActivation = !this.gameState.temple.statuesActivated.includes(statueType);
            
            message.innerHTML = `
                <p>${statue.message}</p>
                ${!isFirstActivation ? '<p class="reread-notice">✨ 重新激活</p>' : ''}
            `;
            
            // 只在第一次激活时添加到已激活列表和获得物品
            if (isFirstActivation) {
                this.gameState.temple.statuesActivated.push(statueType);
                this.addItemToInventory('temple', statue.blessing);
                
                // 检查是否所有雕像都被激活
                if (this.gameState.temple.statuesActivated.length === 3) {
                    document.getElementById('activateAltar').disabled = false;
                }
            }
        }
    }

    checkNumberPuzzle() {
        const inputs = document.querySelectorAll('.number-input');
        const result = document.getElementById('numberResult');
        const numbers = Array.from(inputs).map(input => parseInt(input.value) || 0);
        
        const correctNumbers = [3, 7, 1];
        
        if (JSON.stringify(numbers) === JSON.stringify(correctNumbers)) {
            result.innerHTML = '<p style="color: #90EE90;">✅ 正确！神圣的数字组合解开了神庙的秘密！</p>';
            this.gameState.temple.puzzleSolved = true;
            this.addItemToInventory('temple', '🔢 神圣数字');
            this.unlockTreasureLock(3);
        } else {
            result.innerHTML = '<p style="color: #FF6B6B;">❌ 数字组合不正确，请重新尝试。</p>';
        }
    }

    activateAltar() {
        if (this.gameState.temple.statuesActivated.length === 3) {
            this.gameState.temple.altarActivated = true;
            this.addItemToInventory('temple', '⛩️ 神庙祝福');
            
            const altarSlots = document.querySelectorAll('.altar-slot');
            altarSlots.forEach((slot, index) => {
                slot.textContent = ['🧠', '💪', '💰'][index];
                slot.style.background = 'rgba(255, 215, 0, 0.3)';
            });
            
            document.getElementById('activateAltar').textContent = '✅ 祭坛已激活';
            document.getElementById('activateAltar').disabled = true;
        }
    }

    // 宝藏洞穴逻辑
    initializeTreasureEvents() {
        // 水晶互动
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('crystal')) {
                this.activateCrystal(e.target.dataset.crystal);
            }
        });

        // 最终谜题
        document.addEventListener('click', (e) => {
            if (e.target.id === 'solveFinalPuzzle') {
                this.solveFinalPuzzle();
            }
        });

        // 开启宝箱
        document.addEventListener('click', (e) => {
            if (e.target.id === 'openChest') {
                this.openTreasureChest();
            }
        });
    }

    activateCrystal(crystalType) {
        const crystal = document.querySelector(`[data-crystal="${crystalType}"]`);
        const message = document.getElementById('crystalPower');
        
        const crystalPowers = {
            'red': '火焰的力量在你体内燃烧',
            'blue': '冰霜的智慧冷静你的心灵',
            'green': '自然的生命力治愈你的伤痛',
            'purple': '神秘的魔法增强你的能力'
        };
        
        const isFirstActivation = !crystal.classList.contains('activated');
        
        message.innerHTML = `
            <p>${crystalPowers[crystalType]}</p>
            ${!isFirstActivation ? '<p class="reread-notice">💎 重新激活</p>' : ''}
        `;
        
        // 只在第一次激活时添加CSS类、状态记录和获得物品
        if (isFirstActivation) {
            crystal.classList.add('activated');
            this.gameState.treasure.crystalsActivated.push(crystalType);
            this.addItemToInventory('treasure', `💎 ${crystalType}水晶之力`);
        }
    }

    solveFinalPuzzle() {
        const selects = document.querySelectorAll('.clue-select');
        const result = document.getElementById('finalResult');
        
        const answers = {
            library: 'key',
            forest: 'flower', 
            temple: '7'
        };
        
        let correct = true;
        selects.forEach(select => {
            const clue = select.dataset.clue;
            if (select.value !== answers[clue]) {
                correct = false;
            }
        });
        
        if (correct) {
            result.innerHTML = '<p style="color: #90EE90;">🎉 恭喜！你解开了最终谜题！宝箱现在可以打开了！</p>';
            this.gameState.treasure.finalPuzzleSolved = true;
            document.getElementById('openChest').disabled = false;
        } else {
            result.innerHTML = '<p style="color: #FF6B6B;">❌ 线索组合不正确，回顾你在各个地点的发现。</p>';
        }
    }

    openTreasureChest() {
        if (this.gameState.treasure.finalPuzzleSolved) {
            this.addItemToInventory('treasure', '👑 传说宝藏');
            this.addItemToInventory('treasure', '💎 无价珠宝');
            this.addItemToInventory('treasure', '🏆 冒险者荣誉');
            
            document.getElementById('openChest').innerHTML = '🎉 宝箱已开启！';
            document.getElementById('openChest').disabled = true;
            
            // 显示胜利消息
            setTimeout(() => {
                alert('🎉 恭喜！你成功完成了史诗级寻宝冒险！你是真正的宝藏猎人！');
            }, 1000);
        }
    }

    // 辅助方法
    unlockTreasureLock(lockNumber) {
        const lock = document.querySelector(`[data-lock="${lockNumber}"]`);
        if (lock) {
            lock.textContent = '🔓';
            lock.classList.add('unlocked');
            this.gameState.treasure.locksOpened.push(lockNumber);
            
            // 检查是否所有锁都已打开
            if (this.gameState.treasure.locksOpened.length === 3) {
                const finalPuzzle = document.querySelector('.final-puzzle');
                finalPuzzle.style.display = 'block';
            }
        }
    }

    addItemToInventory(location, item) {
        const inventory = document.getElementById(`${location}Items`);
        if (inventory) {
            const itemElement = document.createElement('div');
            itemElement.className = 'found-item';
            itemElement.textContent = item;
            inventory.appendChild(itemElement);
            
            this.gameState[location].itemsFound.push(item);
        }
    }

    // 加载游戏状态
    loadGameState() {
        if (window.storageManager) {
            const savedState = window.storageManager.loadGameData('locationProgress');
            if (savedState) {
                this.gameState = { ...this.gameState, ...savedState };
                this.restoreGameState();
            }
        }
    }

    restoreGameState() {
        // 恢复各个地点的状态
        Object.keys(this.gameState).forEach(location => {
            const state = this.gameState[location];
            const inventory = document.getElementById(`${location}Items`);
            
            if (inventory && state.itemsFound) {
                inventory.innerHTML = '';
                state.itemsFound.forEach(item => {
                    const itemElement = document.createElement('div');
                    itemElement.className = 'found-item';
                    itemElement.textContent = item;
                    inventory.appendChild(itemElement);
                });
            }
        });
        
        // 恢复宝藏洞穴的锁状态
        this.gameState.treasure.locksOpened.forEach(lockNumber => {
            this.unlockTreasureLock(lockNumber);
        });
    }
}

// 初始化地点管理器
document.addEventListener('DOMContentLoaded', () => {
    window.locationManager = new LocationManager();
    
    // 延迟加载游戏状态，确保其他管理器已初始化
    setTimeout(() => {
        window.locationManager.loadGameState();
    }, 100);
});