// 增强版寻宝游戏 - 使用async/await实现
class TreasureHunter {
    constructor() {
        this.inventory = [];
        this.health = 100;
        this.experience = 0;
        this.currentStep = 0;
        this.gameLog = [];
    }

    // 记录游戏日志
    log(message, type = 'info') {
        const logEntry = {
            step: this.currentStep,
            message,
            type,
            timestamp: new Date().toLocaleTimeString()
        };
        this.gameLog.push(logEntry);
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // 如果有UI更新函数，调用它
        if (typeof updateGameUI === 'function') {
            updateGameUI(logEntry);
        }
    }

    // 延迟函数
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 随机事件生成器
    randomEvent(successRate = 0.7) {
        return Math.random() < successRate;
    }

    // 第一步：在图书馆寻找线索
    async getInitialClue() {
        this.currentStep = 1;
        this.log("🏛️ 进入古老的图书馆...", 'adventure');
        await this.delay(1000);
        
        this.log("📚 在尘封的书架间搜寻...", 'search');
        await this.delay(1500);
        
        if (this.randomEvent(0.8)) {
            this.log("✨ 在一本古老的书中发现了神秘的羊皮纸!", 'success');
            this.inventory.push('古老羊皮纸');
            this.experience += 10;
            return "在古老的图书馆里找到了第一个线索...";
        } else {
            throw new Error("📚 图书馆太黑了，什么都看不清楚！需要先找到火把。");
        }
    }

    // 第二步：解码古老文字
    async decodeAncientScript(clue) {
        this.currentStep = 2;
        if (!clue) {
            throw new Error("❌ 没有线索可以解码!");
        }
        
        this.log("🔍 开始解码古老的文字...", 'puzzle');
        await this.delay(1000);
        
        // 解谜挑战
        this.log("🧩 遇到了一个古老的谜题：'当太阳落山时，影子指向何方？'", 'puzzle');
        await this.delay(2000);
        
        if (this.randomEvent(0.6)) {
            this.log("💡 答案是：东方！解码成功！", 'success');
            this.experience += 20;
            return "解码成功!宝藏在东方的一座古老神庙中...";
        } else {
            throw new Error("🤔 谜题太难了！需要更多的智慧...");
        }
    }

    // 第三步：收集必要道具
    async collectTools() {
        this.currentStep = 3;
        this.log("🎒 准备探险道具...", 'preparation');
        await this.delay(1000);
        
        const tools = ['绳索', '火把', '铁锹', '解毒药水'];
        
        for (const tool of tools) {
            this.log(`🔧 寻找${tool}...`, 'search');
            await this.delay(800);
            
            if (this.randomEvent(0.7)) {
                this.log(`✅ 找到了${tool}！`, 'success');
                this.inventory.push(tool);
            } else {
                this.log(`❌ 没有找到${tool}，继续寻找其他道具...`, 'warning');
            }
        }
        
        this.log(`🎒 道具收集完成！当前背包：${this.inventory.join(', ')}`, 'info');
        return this.inventory.length;
    }

    // 第四步：穿越危险森林
    async crossDangerousForest() {
        this.currentStep = 4;
        this.log("🌲 进入神秘的黑暗森林...", 'adventure');
        await this.delay(1500);
        
        // 遇到野兽
        if (this.randomEvent(0.4)) {
            this.log("🐺 遭遇了饥饿的狼群！", 'danger');
            await this.delay(1000);
            
            if (this.inventory.includes('火把')) {
                this.log("🔥 使用火把驱赶了狼群！", 'success');
                this.experience += 15;
            } else {
                this.health -= 30;
                this.log("😰 没有火把，被狼群攻击了！生命值-30", 'damage');
                if (this.health <= 0) {
                    throw new Error("💀 生命值耗尽，探险失败！");
                }
            }
        }
        
        // 发现隐藏路径
        this.log("🛤️ 发现了一条隐藏的小径...", 'discovery');
        await this.delay(1000);
        this.log("🌟 成功穿越了危险森林！", 'success');
        return "安全穿越森林";
    }

    // 第五步：探索神庙
    async searchTemple(location) {
        this.currentStep = 5;
        if (!location) {
            throw new Error("❌ 不知道神庙的位置!");
        }
        
        this.log("🏛️ 到达了古老的神庙...", 'adventure');
        await this.delay(1500);
        
        // 神庙陷阱
        this.log("⚠️ 神庙入口有古老的机关陷阱！", 'danger');
        await this.delay(1000);
        
        if (this.inventory.includes('绳索')) {
            this.log("🪢 使用绳索巧妙地避开了陷阱！", 'success');
            this.experience += 25;
        } else {
            if (this.randomEvent(0.3)) {
                this.log("😅 幸运地避开了陷阱！", 'success');
            } else {
                this.health -= 20;
                this.log("💥 触发了陷阱！生命值-20", 'damage');
                if (this.health <= 0) {
                    throw new Error("💀 被陷阱击败，探险失败！");
                }
            }
        }
        
        // 遇到神庙守卫
        if (this.randomEvent(0.5)) {
            this.log("👹 遇到了神庙守卫！", 'danger');
            await this.delay(1000);
            
            if (this.experience >= 50) {
                this.log("⚔️ 凭借丰富的经验击败了守卫！", 'success');
            } else {
                throw new Error("👹 守卫太强大了！需要更多经验才能对抗！");
            }
        }
        
        this.log("🎁 在神庙深处发现了一个神秘的宝箱...", 'discovery');
        return "找到了传说中的宝箱";
    }

    // 第六步：解开宝箱谜题
    async solveTreasureBoxPuzzle() {
        this.currentStep = 6;
        this.log("🔐 宝箱上有复杂的密码锁...", 'puzzle');
        await this.delay(1000);
        
        this.log("🔢 密码提示：'生命之数，黄金比例，圆周率的前三位'", 'puzzle');
        await this.delay(2000);
        
        // 模拟解谜过程
        const puzzles = [
            "🧮 计算生命之数 (42)...",
            "📐 寻找黄金比例 (1.618)...",
            "🔵 确定圆周率前三位 (3.14)..."
        ];
        
        for (const puzzle of puzzles) {
            this.log(puzzle, 'puzzle');
            await this.delay(1500);
            
            if (this.randomEvent(0.8)) {
                this.log("✅ 解答正确！", 'success');
            } else {
                throw new Error("❌ 密码错误！宝箱发出了警报声...");
            }
        }
        
        this.log("🎉 所有谜题解开！宝箱缓缓打开...", 'success');
        return "谜题解开";
    }

    // 第七步：获得最终宝藏
    async openTreasureBox() {
        this.currentStep = 7;
        this.log("✨ 宝箱发出耀眼的光芒...", 'treasure');
        await this.delay(2000);
        
        const treasures = [
            "💎 传说中的钻石",
            "👑 古老的王冠",
            "📜 智慧之书",
            "🗡️ 神器长剑",
            "💰 无尽的金币"
        ];
        
        this.log("🎊 恭喜！你找到了传说中的宝藏！", 'treasure');
        await this.delay(1000);
        
        for (const treasure of treasures) {
            this.log(`🎁 获得：${treasure}`, 'treasure');
            this.inventory.push(treasure);
            await this.delay(500);
        }
        
        this.experience += 100;
        this.log(`🏆 探险完成！总经验值：${this.experience}`, 'victory');
        this.log(`🎒 最终背包：${this.inventory.join(', ')}`, 'victory');
        
        return "恭喜！你成功完成了史诗级的寻宝冒险！";
    }

    // 主要的寻宝流程 - 使用async/await
    async startTreasureHunt() {
        try {
            this.log("🚀 开始史诗级寻宝冒险！", 'start');
            this.log(`💪 初始状态 - 生命值：${this.health}，经验值：${this.experience}`, 'info');
            
            // 第一步：获取初始线索
            const clue = await this.getInitialClue();
            
            // 第二步：解码古老文字
            const location = await this.decodeAncientScript(clue);
            
            // 第三步：收集道具
            await this.collectTools();
            
            // 第四步：穿越森林
            await this.crossDangerousForest();
            
            // 第五步：探索神庙
            const box = await this.searchTemple(location);
            
            // 第六步：解开谜题
            await this.solveTreasureBoxPuzzle();
            
            // 第七步：获得宝藏
            const treasure = await this.openTreasureBox();
            
            return {
                success: true,
                message: treasure,
                finalStats: {
                    health: this.health,
                    experience: this.experience,
                    inventory: this.inventory,
                    gameLog: this.gameLog
                }
            };
            
        } catch (error) {
            this.log(`💀 冒险失败：${error.message}`, 'error');
            return {
                success: false,
                message: error.message,
                finalStats: {
                    health: this.health,
                    experience: this.experience,
                    inventory: this.inventory,
                    gameLog: this.gameLog
                }
            };
        }
    }
}

// 启动游戏
async function startGame() {
    const hunter = new TreasureHunter();
    const result = await hunter.startTreasureHunt();
    
    if (result.success) {
        console.log("\n🎉 游戏胜利！");
    } else {
        console.log("\n💀 游戏失败！");
    }
    
    console.log("📊 最终统计：", result.finalStats);
    return result;
}

// 如果在浏览器环境中运行，导出函数供HTML使用
if (typeof window !== 'undefined') {
    window.TreasureHunter = TreasureHunter;
    window.startGame = startGame;
}

// 如果在Node.js环境中运行，直接启动游戏
if (typeof module !== 'undefined' && module.exports) {
    startGame();
} else if (typeof window === 'undefined') {
    startGame();
}